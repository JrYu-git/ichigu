/* 一隅 · 围棋 — 会从对局里学习的小隅
 * 纯前端、无依赖。先带一点气/做眼/两只眼/先救被打吃的生存本能，其余权重从 0 开始，靠复盘和玩家画像慢慢形成偏好。
 */
(function (global) {
  'use strict';

  const Go = global.Go;
  if (!Go) throw new Error('learner.js 需要先加载 engine.js');

  const VERSION = 1;
  const FEATURES = [
    'capture',
    'atari',
    'save',
    'connect',
    'contact',
    'center',
    'edge',
    'extension',
    'liberty',
    'pressure',
    'risk',
    'eye',
    'life',
    'fill',
  ];
  const FEATURE_LABELS = {
    capture: '提子',
    atari: '打吃',
    save: '救棋',
    connect: '连接',
    contact: '贴身',
    center: '中腹',
    edge: '边角',
    extension: '展开',
    liberty: '气',
    pressure: '压迫',
    risk: '冒险',
    eye: '做眼',
    life: '活棋',
    fill: '自填',
  };
  const BLACK = Go.BLACK;
  const WHITE = Go.WHITE;
  const EMPTY = Go.EMPTY;

  // 生存本能：做眼和活棋不靠别人教，先给一点底子。
  // 其余权重仍然从 0 开始，由对局和老师调整。
  const INNATE_WEIGHTS = {
    save: 0.28,
    connect: 0.16,
    liberty: 0.32,
    capture: 0.12,
    atari: 0.1,
    eye: 0.34,
    life: 1.05,
    fill: -0.9,
    risk: 1.0,
  };

  // 这些权重是生存底线，不能被“连输”训练成负数。
  const WEIGHT_FLOORS = {
    save: 0.2,
    connect: 0.06,
    liberty: 0.12,
    eye: 0.2,
    life: 0.75,
    risk: 0.8,
  };
  const WEIGHT_CEILINGS = {
    fill: -0.2,
  };

  function boundedWeight(key, value) {
    let w = clamp(value, -2.5, 2.5);
    if (WEIGHT_FLOORS[key] != null) w = Math.max(WEIGHT_FLOORS[key], w);
    if (WEIGHT_CEILINGS[key] != null) w = Math.min(WEIGHT_CEILINGS[key], w);
    return w;
  }

  const groupMark = new Uint32Array(19 * 19);
  const libMark = new Uint32Array(19 * 19);
  let stamp = 0;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function mean(values) {
    if (!values.length) return 0;
    let total = 0;
    for (let i = 0; i < values.length; i++) total += values[i];
    return total / values.length;
  }

  function groupInfo(board, start, geo) {
    const color = board[start];
    const stones = [];
    const liberties = [];
    if (color === EMPTY) return { stones: stones, liberties: liberties };
    stamp++;
    const current = stamp;
    const stack = [start];
    groupMark[start] = current;
    while (stack.length) {
      const i = stack.pop();
      stones.push(i);
      const ns = geo.neighbors[i];
      for (let k = 0; k < ns.length; k++) {
        const n = ns[k];
        const v = board[n];
        if (v === EMPTY) {
          if (libMark[n] !== current) {
            libMark[n] = current;
            liberties.push(n);
          }
        } else if (v === color && groupMark[n] !== current) {
          groupMark[n] = current;
          stack.push(n);
        }
      }
    }
    return { stones: stones, liberties: liberties };
  }

  function trueEyeCount(board, group, color, geo) {
    if (!group || !group.stones || !group.stones.length) return 0;
    const stoneSet = new Set(group.stones);
    const opp = Go.other(color);
    const checked = new Set();
    let eyes = 0;

    // 一只眼不一定是一个空点：两格、三格的完整眼位也算一只。
    // 只统计被这一整块棋完全围住、且不超过 6 点的小区域；
    // 大块模样不算眼，避免把整片围空误判成活棋。
    for (let s = 0; s < group.stones.length; s++) {
      const stone = group.stones[s];
      const ns = geo.neighbors[stone];
      for (let k = 0; k < ns.length; k++) {
        const startPoint = ns[k];
        if (board[startPoint] !== EMPTY || checked.has(startPoint)) continue;
        const region = [];
        const boundary = new Set();
        const stack = [startPoint];
        checked.add(startPoint);
        while (stack.length) {
          const point = stack.pop();
          region.push(point);
          const pn = geo.neighbors[point];
          for (let j = 0; j < pn.length; j++) {
            const n = pn[j];
            if (board[n] === EMPTY) {
              if (!checked.has(n)) {
                checked.add(n);
                stack.push(n);
              }
            } else {
              boundary.add(n);
            }
          }
        }
        if (region.length > 6) continue;
        let ok = boundary.size > 0;
        boundary.forEach(function (b) {
          if (board[b] !== color || !stoneSet.has(b)) ok = false;
        });
        if (!ok) continue;
        if (region.length === 1) {
          let falseEye = false;
          const diagonals = geo.diagonals[region[0]];
          for (let d = 0; d < diagonals.length; d++) {
            if (board[diagonals[d]] === opp) {
              falseEye = true;
              break;
            }
          }
          if (falseEye) continue;
        }
        eyes++;
      }
    }
    return eyes;
  }

  function lineDistance(index, geo) {
    const x = geo.xs[index];
    const y = geo.ys[index];
    return Math.min(x, y, geo.size - 1 - x, geo.size - 1 - y);
  }

  function chebyshev(a, b, geo) {
    return Math.max(Math.abs(geo.xs[a] - geo.xs[b]), Math.abs(geo.ys[a] - geo.ys[b]));
  }

  function emptyFeatures() {
    const out = {};
    for (let i = 0; i < FEATURES.length; i++) out[FEATURES[i]] = 0;
    return out;
  }

  function analyzeCandidate(board, index, turn, ko, lastMove, geo) {
    if (board[index] !== EMPTY || index === ko) return null;
    if (Go.isEye(board, index, turn, geo)) return null;
    const opp = Go.other(turn);
    const ownBefore = {};
    for (let i = 0; i < geo.neighbors[index].length; i++) {
      const n = geo.neighbors[index][i];
      if (board[n] === turn) {
        const g = groupInfo(board, n, geo);
        if (g.liberties.length === 1) ownBefore[n] = g;
      }
    }
    let ownInAtari = 0;
    const seenOwn = new Set();
    for (const key in ownBefore) {
      const g = ownBefore[key];
      if (seenOwn.has(g.stones[0])) continue;
      seenOwn.add(g.stones[0]);
      ownInAtari++;
    }

    const test = board.slice();
    test[index] = turn;
    let captured = 0;
    const removed = [];
    for (let k = 0; k < geo.neighbors[index].length; k++) {
      const n = geo.neighbors[index][k];
      if (test[n] !== opp) continue;
      const g = groupInfo(test, n, geo);
      if (g.liberties.length === 0) {
        for (let j = 0; j < g.stones.length; j++) {
          const stone = g.stones[j];
          test[stone] = EMPTY;
          removed.push(stone);
          captured++;
        }
      }
    }
    const own = groupInfo(test, index, geo);
    if (own.liberties.length === 0) return null;
    const eyesAfter = trueEyeCount(test, own, turn, geo);

    let atari = 0;
    const seenOpp = new Set();
    for (let k = 0; k < geo.neighbors[index].length; k++) {
      const n = geo.neighbors[index][k];
      if (test[n] !== opp) continue;
      const g = groupInfo(test, n, geo);
      if (g.liberties.length === 1 && !seenOpp.has(g.stones[0])) {
        seenOpp.add(g.stones[0]);
        atari++;
      }
    }

    let friendly = 0;
    let contact = 0;
    for (let k = 0; k < geo.neighbors[index].length; k++) {
      const n = geo.neighbors[index][k];
      if (board[n] === turn) friendly++;
      else if (board[n] === opp) contact++;
    }

    const center = (geo.size - 1) / 2;
    const centerDist = Math.max(Math.abs(geo.xs[index] - center), Math.abs(geo.ys[index] - center));
    const maxCenter = Math.max(1, center);
    const line = lineDistance(index, geo);
    let extension = 0;
    if (lastMove >= 0) {
      const d = chebyshev(index, lastMove, geo);
      if (d === 1) extension = 0.18;
      else if (d <= 4) extension = 1;
      else if (d <= 6) extension = 0.55;
      else extension = 0.12;
    }
    let pressure = 0;
    if (lastMove >= 0 && board[lastMove] === opp) {
      pressure = 1 - clamp(chebyshev(index, lastMove, geo) / 6, 0, 1);
    }

    const selfAtari = own.liberties.length === 1 && captured === 0;
    const features = {
      capture: clamp(captured / 4, 0, 1),
      atari: clamp(atari / 2, 0, 1),
      save: clamp(ownInAtari, 0, 1),
      connect: clamp(friendly / 4, 0, 1),
      contact: clamp(contact / 4, 0, 1),
      center: 1 - clamp(centerDist / maxCenter, 0, 1),
      edge: 1 - clamp(line / Math.max(1, geo.size / 2), 0, 1),
      extension: extension,
      liberty: clamp(own.liberties.length / 5, 0, 1),
      pressure: pressure,
      risk: selfAtari ? 1 : 0,
      eye: clamp(eyesAfter / 2, 0, 1),
      life: eyesAfter >= 2 ? 1 : 0,
      fill: friendly >= 3 && contact === 0 ? 1 : 0,
    };

    return {
      move: index,
      features: features,
      captured: captured,
      selfAtari: selfAtari,
      ownLiberties: own.liberties.length,
      tactical:
        Math.min(1, captured / 3) * 0.5 +
        Math.min(1, atari / 2) * 0.2 +
        Math.min(1, ownInAtari) * 0.2 -
        (selfAtari ? 0.3 : 0),
    };
  }

  function createProfile() {
    const weights = {};
    for (let i = 0; i < FEATURES.length; i++) {
      weights[FEATURES[i]] = INNATE_WEIGHTS[FEATURES[i]] || 0;
    }
    return {
      version: VERSION,
      games: 0,
      wins: 0,
      losses: 0,
      streak: 0,
      rating: 1000,
      qualityEMA: 0.25,
      moves: 0,
      weights: weights,
      searchRank: 25,
      estimatedRank: 25,
      opponent: {
        games: 0,
        contactRate: 0.25,
        edgeRate: 0.3,
        quadrants: [0.25, 0.25, 0.25, 0.25],
        style: '还没看透你',
      },
      rankHistory: [],
      lastReview: null,
      lastMove: null,
      teacher: {
        games: 0,
        examples: 0,
        lastAt: 0,
      },
      teaching: {
        handicap: { 9: 4, 13: 4, 19: 4 },
        lastDirection: { 9: 0, 13: 0, 19: 0 },
        visits: { 9: 100, 13: 140, 19: 180 },
      },
      replay: [],
      recent: [],
      version: 0,
      pool: [],
      sparring: { games: 0, wins: 0, losses: 0, sinceGames: 0, sinceWins: 0, sinceLosses: 0 },
      benchmark: {
        baseline: null,
        games: 0,
        wins: 0,
        losses: 0,
        best: null,
        rollbacks: 0,
        lastRollbackAt: 0,
      },
    };
  }

  function normalizeProfile(raw) {
    const base = createProfile();
    if (!raw || typeof raw !== 'object') return base;
    const defaults = {
      weights: Object.assign({}, base.weights),
      opponent: Object.assign({}, base.opponent),
      teacher: Object.assign({}, base.teacher),
      teaching: JSON.parse(JSON.stringify(base.teaching)),
    };
    const out = Object.assign(base, raw);
    out.version = VERSION;
    out.weights = Object.assign({}, defaults.weights, raw.weights || {});
    for (let i = 0; i < FEATURES.length; i++) {
      const key = FEATURES[i];
      const value = Number(out.weights[key]);
      out.weights[key] = Number.isFinite(value) ? boundedWeight(key, value) : 0;
    }
    out.opponent = Object.assign({}, defaults.opponent, raw.opponent || {});
    out.teacher = Object.assign({}, defaults.teacher, raw.teacher || {});
    const rawTeaching = raw.teaching || {};
    out.teaching = {
      handicap: Object.assign({}, defaults.teaching.handicap, rawTeaching.handicap || {}),
      lastDirection: Object.assign({}, defaults.teaching.lastDirection, rawTeaching.lastDirection || {}),
      visits: Object.assign({}, defaults.teaching.visits, rawTeaching.visits || {}),
    };
    [9, 13, 19].forEach(function (size) {
      out.teaching.handicap[size] = clamp(
        Math.floor(Number(out.teaching.handicap[size]) || 4), 2, 5
      );
      out.teaching.lastDirection[size] = Math.sign(Number(out.teaching.lastDirection[size]) || 0);
      out.teaching.visits[size] = clamp(
        Math.floor(Number(out.teaching.visits[size]) || (size === 19 ? 180 : size === 13 ? 140 : 100)),
        30,
        size === 19 ? 180 : size === 13 ? 140 : 100
      );
    });
    if (!Array.isArray(out.opponent.quadrants) || out.opponent.quadrants.length !== 4) {
      out.opponent.quadrants = [0.25, 0.25, 0.25, 0.25];
    }
    out.rankHistory = Array.isArray(out.rankHistory) ? out.rankHistory.slice(-14) : [];
    out.replay = Array.isArray(out.replay) ? out.replay.slice(-60) : [];
    out.recent = Array.isArray(out.recent) ? out.recent.slice(-10) : [];
    out.pool = Array.isArray(out.pool) ? out.pool.slice(-5) : [];
    out.version = Math.max(0, Math.floor(Number(out.version) || 0));
    out.sparring = Object.assign({ games: 0, wins: 0, losses: 0, sinceGames: 0, sinceWins: 0, sinceLosses: 0 }, raw.sparring || {});
    out.benchmark = Object.assign({
      baseline: null,
      games: 0,
      wins: 0,
      losses: 0,
      best: null,
      rollbacks: 0,
      lastRollbackAt: 0,
    }, raw.benchmark || {});
    out.rating = clamp(Number(out.rating) || 1000, 900, 2900);
    out.qualityEMA = clamp(Number(out.qualityEMA) || 0.25, 0, 1);
    out.games = Math.max(0, Math.floor(Number(out.games) || 0));
    out.wins = clamp(Math.floor(Number(out.wins) || 0), 0, out.games);
    out.losses = clamp(Math.floor(Number(out.losses) || 0), 0, out.games - out.wins);
    out.streak = Number(out.streak) || 0;
    out.searchRank = clamp(Math.floor(Number(out.searchRank) || 25), 1, 25);
    out.estimatedRank = rankForRating(out.rating);
    return out;
  }

  function loadProfile(raw) {
    if (!raw) return createProfile();
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return normalizeProfile(parsed);
    } catch (error) {
      return createProfile();
    }
  }

  function rankForRating(rating) {
    const t = clamp((Number(rating) - 1000) / 1800, 0, 1);
    return clamp(25 - Math.round(t * 24), 1, 25);
  }

  function minSearchRank(size) {
    if (size === 19) return 13;
    if (size === 13) return 11;
    return 9;
  }

  function computeSearchRank(profile, size) {
    const progress = profile.games * 0.52 + profile.wins * 0.55 - Math.max(0, -profile.streak - 1) * 0.18;
    return clamp(25 - Math.round(progress), minSearchRank(size), 25);
  }

  function effectiveSearchRank(profile, size) {
    const base = profile.searchRank || computeSearchRank(profile, size);
    const wobble = Math.min(2, Math.max(0, -profile.streak));
    return clamp(base + wobble, minSearchRank(size), 25);
  }

  function traitValues(profile) {
    const w = profile.weights;
    return {
      fight: clamp(w.capture * 0.75 + w.atari * 0.55 + w.contact * 0.55, 0, 1),
      steady: clamp(w.save * 0.75 + w.connect * 0.55 + w.liberty * 0.45 + w.life * 0.35 + w.eye * 0.2, 0, 1),
      territory: clamp(w.edge * 0.65 + w.extension * 0.5, 0, 1),
      global: clamp(w.center * 0.7 + w.pressure * 0.35, 0, 1),
    };
  }

  function dot(features, weights) {
    let total = 0;
    for (let i = 0; i < FEATURES.length; i++) {
      const key = FEATURES[i];
      total += (features[key] || 0) * (weights[key] || 0);
    }
    return total;
  }

  function opponentBias(features, profile) {
    if (!profile.games) return 0;
    const opp = profile.opponent;
    const contact = clamp(opp.contactRate, 0, 1);
    return (
      contact * (features.save * 0.22 + features.connect * 0.18 + features.contact * 0.08) +
      (1 - contact) * (features.edge * 0.08 + features.center * 0.06)
    );
  }

  function groupsInAtari(board, turn, geo) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i] !== turn || seen.has(i)) continue;
      const group = groupInfo(board, i, geo);
      for (let j = 0; j < group.stones.length; j++) seen.add(group.stones[j]);
      if (group.liberties.length === 1) out.push(group);
    }
    return out;
  }

  function positionSignals(board, turn, size) {
    const geo = Go.geometry(size);
    const own = [];
    const opp = [];
    const seenOwn = new Set();
    const seenOpp = new Set();
    const other = Go.other(turn);
    for (let i = 0; i < board.length; i++) {
      const color = board[i];
      if (color !== turn && color !== other) continue;
      const seen = color === turn ? seenOwn : seenOpp;
      if (seen.has(i)) continue;
      const group = groupInfo(board, i, geo);
      for (let j = 0; j < group.stones.length; j++) seen.add(group.stones[j]);
      const eyes = trueEyeCount(board, group, color, geo);
      const item = { liberties: group.liberties.length, eyes: eyes, size: group.stones.length };
      (color === turn ? own : opp).push(item);
    }
    const minOwn = own.length ? Math.min.apply(null, own.map(function (g) { return g.liberties; })) : 99;
    return {
      ownGroups: own.length,
      oppGroups: opp.length,
      ownAtari: own.filter(function (g) { return g.liberties === 1; }).length,
      ownLow: own.filter(function (g) { return g.liberties <= 2; }).length,
      ownOneEye: own.filter(function (g) { return g.eyes === 1; }).length,
      ownAlive: own.filter(function (g) { return g.eyes >= 2; }).length,
      minOwnLiberties: minOwn,
      oppAtari: opp.filter(function (g) { return g.liberties === 1; }).length,
      oppOneEye: opp.filter(function (g) { return g.eyes === 1; }).length,
      oppAlive: opp.filter(function (g) { return g.eyes >= 2; }).length,
    };
  }

  function groupSignals(board, index, color, size) {
    const geo = Go.geometry(size);
    if (board[index] !== color) return null;
    const group = groupInfo(board, index, geo);
    const eyes = trueEyeCount(board, group, color, geo);
    const stoneSet = new Set(group.stones);
    let ownNeighbors = 0;
    let oppNeighbors = 0;
    let emptyNeighbors = 0;
    let minOppLiberties = 99;
    const seenOwn = new Set();
    const seenOpp = new Set();
    for (let s = 0; s < group.stones.length; s++) {
      const ns = geo.neighbors[group.stones[s]];
      for (let k = 0; k < ns.length; k++) {
        const n = ns[k];
        const v = board[n];
        if (v === Go.EMPTY) {
          emptyNeighbors++;
        } else if (v === color) {
          if (!stoneSet.has(n) && !seenOwn.has(n)) {
            seenOwn.add(n);
            const g = groupInfo(board, n, geo);
            for (let j = 0; j < g.stones.length; j++) seenOwn.add(g.stones[j]);
            ownNeighbors++;
          }
        } else if (!seenOpp.has(n)) {
          seenOpp.add(n);
          const g = groupInfo(board, n, geo);
          for (let j = 0; j < g.stones.length; j++) seenOpp.add(g.stones[j]);
          oppNeighbors++;
          minOppLiberties = Math.min(minOppLiberties, g.liberties.length);
        }
      }
    }
    let minEdge = 99;
    for (let s = 0; s < group.stones.length; s++) {
      minEdge = Math.min(minEdge, lineDistance(group.stones[s], geo));
    }
    return {
      stones: group.stones.length,
      liberties: group.liberties.length,
      eyes: eyes,
      minEdge: minEdge,
      ownNeighbors: ownNeighbors,
      oppNeighbors: oppNeighbors,
      emptyNeighbors: emptyNeighbors,
      minOppLiberties: minOppLiberties,
      libs: group.liberties,
      stonesList: group.stones,
    };
  }

  function chooseMove(board, turn, ko, passes, lastMove, moveNumber, profile, options) {
    options = options || {};
    const geo = Go.geometry(board);
    let analyses = [];
    for (let i = 0; i < geo.n; i++) {
      if (board[i] !== EMPTY) continue;
      const a = analyzeCandidate(board, i, turn, ko, lastMove, geo);
      if (a) analyses.push(a);
    }
    if (!analyses.length) {
      return {
        move: -1,
        quality: 0.2,
        features: emptyFeatures(),
        featureAdvantage: emptyFeatures(),
        searchRank: 25,
        engineUsed: false,
        playouts: 0,
        elapsed: 0,
        candidateCount: 0,
      };
    }

    // 宁可下得小，也不要把自己送进单气。除非棋盘上只剩这种手。
    const safe = analyses.filter(function (a) { return !a.selfAtari; });
    if (safe.length) analyses = safe;

    // 基础课：自己的棋被叫吃时，先处理最危险的那块。
    // 只在“有安全救手”时强制；如果怎么下都救不了，就把选择交还评分。
    const danger = groupsInAtari(board, turn, geo);
    if (danger.length) {
      const rescue = new Set();
      for (let d = 0; d < danger.length; d++) {
        const libs = danger[d].liberties;
        for (let l = 0; l < libs.length; l++) rescue.add(libs[l]);
      }
      const rescues = analyses.filter(function (a) { return rescue.has(a.move); });
      if (rescues.length) analyses = rescues;
    }

    const featureMean = emptyFeatures();
    for (let i = 0; i < analyses.length; i++) {
      for (let f = 0; f < FEATURES.length; f++) {
        featureMean[FEATURES[f]] += analyses[i].features[FEATURES[f]] / analyses.length;
      }
    }

    const policy = analyses.map(function (a) {
      return dot(a.features, profile.weights) + opponentBias(a.features, profile);
    });
    let policyMin = Math.min.apply(null, policy);
    let policyMax = Math.max.apply(null, policy);

    const searchRank = effectiveSearchRank(profile, geo.size);
    let engine = null;
    if (searchRank < 25) {
      engine = Go.chooseMove(board, turn, ko, passes, lastMove, moveNumber, searchRank, {
        noOpening: true,
      });
    }

    let chosen = null;
    let quality = 0.2;
    let engineRank = -1;

    if (engine && engine.candidates && engine.candidates.length) {
      const byMove = new Map();
      analyses.forEach(function (a) { byMove.set(a.move, a); });
      const pool = [];
      for (let i = 0; i < engine.candidates.length && pool.length < 14; i++) {
        const c = engine.candidates[i];
        const a = byMove.get(c.move);
        if (a) pool.push({ analysis: a, engine: c, rank: pool.length });
      }
      if (pool.length) {
        const poolPolicies = pool.map(function (p) {
          return dot(p.analysis.features, profile.weights) + opponentBias(p.analysis.features, profile);
        });
        const pMin = Math.min.apply(null, poolPolicies);
        const pMax = Math.max.apply(null, poolPolicies);
        const denom = pMax - pMin;
        let best = null;
        let bestScore = -Infinity;
        for (let i = 0; i < pool.length; i++) {
          const p = pool[i];
          const engineScore = pool.length === 1 ? 1 : 1 - p.rank / (pool.length - 1);
          const policyNorm = denom > 1e-9 ? (poolPolicies[i] - pMin) / denom : 0.5;
          const score = engineScore * 0.56 + policyNorm * 0.44 + Math.random() * 0.025;
          if (score > bestScore) {
            bestScore = score;
            best = p;
          }
        }
        if (best) {
          chosen = best.analysis;
          engineRank = best.rank;
          quality = 0.38 + 0.57 * (pool.length === 1 ? 1 : 1 - best.rank / (pool.length - 1));
        }
      }
    }

    if (!chosen) {
      const temperature = Math.max(0.18, 1.25 - profile.games * 0.035);
      let best = 0;
      let bestScore = -Infinity;
      for (let i = 0; i < analyses.length; i++) {
        const score = policy[i] + (Math.random() * 2 - 1) * temperature;
        if (score > bestScore) {
          bestScore = score;
          best = i;
        }
      }
      chosen = analyses[best];
      const norm = policyMax > policyMin ? (policy[best] - policyMin) / (policyMax - policyMin) : 0;
      quality = 0.2 + 0.22 * norm + 0.08 * clamp(chosen.tactical, 0, 1);
    }

    const featureAdvantage = emptyFeatures();
    for (let f = 0; f < FEATURES.length; f++) {
      const key = FEATURES[f];
      featureAdvantage[key] = chosen.features[key] - featureMean[key];
    }
    const policyNormAll =
      policyMax > policyMin
        ? clamp((dot(chosen.features, profile.weights) + opponentBias(chosen.features, profile) - policyMin) / (policyMax - policyMin), 0, 1)
        : 0.5;

    return {
      move: chosen.move,
      quality: clamp(quality, 0, 1),
      features: chosen.features,
      featureAdvantage: featureAdvantage,
      searchRank: searchRank,
      engineUsed: !!engine,
      engineRank: engineRank,
      referenceMove: engine && engine.candidates && engine.candidates.length ? engine.candidates[0].move : -1,
      playouts: engine ? engine.playouts : 0,
      elapsed: engine ? engine.elapsed : 0,
      candidateCount: analyses.length,
      policyConfidence: policyNormAll,
      tactical: chosen.tactical,
    };
  }

  function featuresForMove(board, index, turn, ko, lastMove, size) {
    const geo = Go.geometry(size);
    if (index < 0 || index >= geo.n) return emptyFeatures();
    const analysis = analyzeCandidate(board, index, turn, ko, lastMove, geo);
    return analysis ? analysis.features : emptyFeatures();
  }

  function teacherReview(profile, examples) {
    if (!profile || !Array.isArray(examples) || !examples.length) return profile;
    let changed = 0;
    let same = 0;
    for (let e = 0; e < examples.length; e++) {
      const item = examples[e];
      if (!item || !item.studentFeatures || !item.teacherFeatures) continue;
      if (item.same) {
        same++;
        changed++;
        continue;
      }
      for (let f = 0; f < FEATURES.length; f++) {
        const key = FEATURES[f];
        const delta = (item.teacherFeatures[key] || 0) - (item.studentFeatures[key] || 0);
        let w = profile.weights[key] + delta * 0.055;
        w *= 0.996;
        profile.weights[key] = boundedWeight(key, w);
      }
      changed++;
    }
    if (!changed) return profile;
    profile.teacher = profile.teacher || { games: 0, examples: 0, lastAt: 0 };
    profile.teacher.games += 1;
    profile.teacher.examples += changed;
    profile.teacher.lastAt = Date.now();
    profile.qualityEMA = clamp(profile.qualityEMA + 0.012 * changed, 0, 1);
    // 老师只改权重，不再直接涨评分；等级应由对局结果决定。
    profile.lastTeacher = {
      examples: changed,
      same: same,
      at: Date.now(),
    };
    return profile;
  }

  function applyMoveFeedback(profile, record) {
    const quality = clamp(Number(record.quality) || 0.2, 0, 1);
    profile.moves += 1;
    profile.qualityEMA = profile.qualityEMA * 0.86 + quality * 0.14;
    // 单步只做记录，不马上改评分和权重。
    // 一整盘结束后再复盘，避免“一步好棋涨分、一步坏棋掉分”的噪声。
    profile.lastMove = {
      quality: quality,
      rating: profile.rating,
      rank: profile.estimatedRank,
      searchRank: record.searchRank,
    };
    return profile;
  }

  function analyzePlayerMoves(history, size, playerColor) {
    const geo = Go.geometry(size);
    const color = playerColor == null ? BLACK : playerColor;
    let count = 0;
    let contactCount = 0;
    let edgeSum = 0;
    const quadrants = [0, 0, 0, 0];
    for (let i = 0; i < history.length; i++) {
      const h = history[i];
      if (h.turn !== color || h.move < 0) continue;
      count++;
      const x = geo.xs[h.move];
      const y = geo.ys[h.move];
      const line = Math.min(x, y, geo.size - 1 - x, geo.size - 1 - y);
      edgeSum += 1 - clamp(line / (geo.size / 2), 0, 1);
      let touches = false;
      const ns = geo.neighbors[h.move];
      for (let k = 0; k < ns.length; k++) {
        if (h.board[ns[k]] === Go.other(color)) { touches = true; break; }
      }
      if (touches) contactCount++;
      const q = (y < geo.size / 2 ? 0 : 2) + (x < geo.size / 2 ? 0 : 1);
      quadrants[q]++;
    }
    return {
      moves: count,
      contactRate: count ? contactCount / count : 0.25,
      edgeRate: count ? edgeSum / count : 0.3,
      quadrants: quadrants.map(function (n) { return count ? n / count : 0.25; }),
    };
  }

  function reviewGame(profile, records, result, playerStats, size, options) {
    options = options || {};
    const learnerColor = options.learnerColor === BLACK ? BLACK : WHITE;
    const teaching = options.kind === 'teaching';
    const beforeRank = profile.estimatedRank || rankForRating(profile.rating);
    const aiWon = result.winner === learnerColor;
    const margin = Math.abs((result.blackTotal || 0) - (result.whiteTotal || 0));
    profile.games += 1;
    if (aiWon) {
      profile.wins += 1;
      profile.streak = profile.streak >= 0 ? profile.streak + 1 : 1;
    } else {
      profile.losses += 1;
      profile.streak = profile.streak <= 0 ? profile.streak - 1 : -1;
    }

    let delta;
    if (teaching) {
      const handicap = Number(options.handicap) || 4;
      const baseWin = Math.max(8, 60 - 8 * Math.max(0, handicap - 4));
      const baseLoss = Math.max(12, 40 + 8 * Math.max(0, handicap - 4));
      delta = aiWon
        ? baseWin + Math.min(18, margin * 0.8)
        : -(baseLoss + Math.min(24, margin * 1.2));
      if (profile.streak >= 3) delta += 8;
      if (profile.streak <= -3) delta -= 8;
    } else {
      delta = aiWon ? 72 + Math.min(42, margin * 2.5) : -(52 + Math.min(34, margin * 2));
      if (profile.streak >= 3) delta += 12;
      if (profile.streak <= -3) delta -= 12;
    }
    profile.rating = clamp(profile.rating + delta, 900, 2900);

    const avgAdv = emptyFeatures();
    const avgFeatures = emptyFeatures();
    let avgQuality = 0;
    if (records.length) {
      for (let i = 0; i < records.length; i++) {
        avgQuality += records[i].quality;
        for (let f = 0; f < FEATURES.length; f++) {
          const key = FEATURES[f];
          avgAdv[key] += (records[i].featureAdvantage[key] || 0) / records.length;
          avgFeatures[key] += (records[i].features[key] || 0) / records.length;
        }
      }
      avgQuality /= records.length;
    }

    const replayEntry = {
      at: Date.now(),
      kind: options.kind || (teaching ? 'teaching' : 'training'),
      outcome: aiWon ? 1 : -1,
      margin: margin,
      quality: avgQuality,
      features: avgFeatures,
      advantage: avgAdv,
    };
    const previousReplay = profile.replay.slice(-8);
    profile.replay.push(replayEntry);
    if (profile.replay.length > 60) profile.replay.shift();
    profile.recent.push(aiWon ? 1 : 0);
    if (profile.recent.length > 10) profile.recent.shift();
    profile.version = (Number(profile.version) || 0) + 1;

    const outcome = aiWon ? 1 : -1;
    let strongest = 'risk';
    let strongestDelta = 0;
    for (let f = 0; f < FEATURES.length; f++) {
      const key = FEATURES[f];
      const before = profile.weights[key];
      let w = before;
      w += outcome * 0.16 * avgAdv[key];
      w += 0.035 * (avgQuality - 0.5) * avgFeatures[key];
      w *= 0.988;
      if (!aiWon) w += (Math.random() - 0.5) * 0.012;
      w = boundedWeight(key, w);
      const change = w - before;
      if (Math.abs(change) > Math.abs(strongestDelta)) {
        strongestDelta = change;
        strongest = key;
      }
      profile.weights[key] = w;
    }

    // 经验回放：用最近几盘的经验做一次小步修正，减少单盘噪声。
    if (previousReplay.length) {
      for (let f = 0; f < FEATURES.length; f++) {
        const key = FEATURES[f];
        let bonus = 0;
        for (let r = 0; r < previousReplay.length; r++) {
          const old = previousReplay[r];
          bonus += (old.outcome || 0) * 0.032 * ((old.advantage && old.advantage[key]) || 0);
          bonus += 0.008 * ((old.quality || 0) - 0.5) * ((old.features && old.features[key]) || 0);
        }
        profile.weights[key] = boundedWeight(key, profile.weights[key] + bonus / previousReplay.length);
      }
    }

    const updateOpponent = options.updateOpponent !== false;
    const opp = playerStats || { contactRate: 0.25, edgeRate: 0.3, quadrants: [0.25, 0.25, 0.25, 0.25] };
    if (updateOpponent) {
    profile.opponent.games = (profile.opponent.games || 0) + 1;
    profile.opponent.contactRate =
      profile.opponent.games === 1 ? opp.contactRate : profile.opponent.contactRate * 0.76 + opp.contactRate * 0.24;
    profile.opponent.edgeRate =
      profile.opponent.games === 1 ? opp.edgeRate : profile.opponent.edgeRate * 0.76 + opp.edgeRate * 0.24;
    profile.opponent.quadrants = profile.opponent.quadrants.map(function (v, i) {
      return profile.opponent.games === 1 ? opp.quadrants[i] : v * 0.76 + opp.quadrants[i] * 0.24;
    });
    profile.opponent.style = describeOpponent(profile.opponent);

    profile.weights.save = clamp(profile.weights.save + opp.contactRate * 0.024, -2.5, 2.5);
    profile.weights.connect = clamp(profile.weights.connect + opp.contactRate * 0.016, -2.5, 2.5);
    profile.weights.edge = clamp(profile.weights.edge + (1 - opp.contactRate) * 0.014, -2.5, 2.5);
    }

    profile.qualityEMA = profile.qualityEMA * 0.62 + avgQuality * 0.38;
    profile.searchRank = computeSearchRank(profile, size);
    profile.estimatedRank = rankForRating(profile.rating);
    profile.rankHistory.push(profile.estimatedRank);
    if (profile.rankHistory.length > 14) profile.rankHistory.shift();

    let reason;
    if (!records.length) {
      reason = '这一盘它还没真正走棋，只能先记住你的样子。';
    } else if (aiWon) {
      reason = strongestDelta >= 0
        ? '它把赢棋时更常出现的「' + FEATURE_LABELS[strongest] + '」加重了一点。'
        : '它减少了一点「' + FEATURE_LABELS[strongest] + '」，试着换个下法。';
    } else {
      reason = strongestDelta < 0
        ? '它削弱了「' + FEATURE_LABELS[strongest] + '」，但还没找到更稳的赢法。'
        : '它反而更依赖「' + FEATURE_LABELS[strongest] + '」了，这盘可能学偏了。';
    }
    profile.lastReview = {
      won: aiWon,
      beforeRank: beforeRank,
      afterRank: profile.estimatedRank,
      delta: beforeRank - profile.estimatedRank,
      margin: margin,
      reason: reason,
      strongest: strongest,
      at: Date.now(),
      kind: options.kind || (teaching ? 'teaching' : 'training'),
      handicap: teaching ? (Number(options.handicap) || 4) : 0,
    };
    return {
      profile: profile,
      beforeRank: beforeRank,
      afterRank: profile.estimatedRank,
      won: aiWon,
      reason: reason,
      delta: beforeRank - profile.estimatedRank,
      kind: options.kind || (teaching ? 'teaching' : 'training'),
      handicap: teaching ? (Number(options.handicap) || 4) : 0,
    };
  }

  function describeOpponent(opponent) {
    if (!opponent || !opponent.games) return '还没看透你';
    if (opponent.contactRate > 0.38 && opponent.edgeRate > 0.24) return '喜欢贴身缠斗';
    if (opponent.edgeRate > 0.42) return '偏爱边角实地';
    if (opponent.contactRate < 0.16) return '下得比较疏远';
    if (opponent.contactRate > 0.3) return '愿意主动接触';
    return '比想象中均衡';
  }

  function insight(profile, size) {
    if (!profile.games) return '它还没有任何偏好，落子接近随机。';
    const traits = traitValues(profile);
    const pairs = [
      [traits.fight, '好战'],
      [traits.steady, '稳重'],
      [traits.territory, '取地'],
      [traits.global, '大局'],
    ];
    pairs.sort(function (a, b) { return b[0] - a[0]; });
    if (pairs[0][0] < 0.06) return '它还在乱下，但已经记住了你的一些习惯。';
    const last = profile.lastReview;
    if (last && last.delta > 0) {
      return '复盘之后，它更像一个「' + pairs[0][1] + '」的棋手，预估升到 ' + profile.estimatedRank + ' 级。';
    }
    if (last && last.delta < 0) {
      return '这盘它学偏了一点，预估掉到 ' + profile.estimatedRank + ' 级。下一盘它还会试。';
    }
    return '它正在长成「' + pairs[0][1] + '」的样子，当前约 ' + profile.estimatedRank + ' 级。';
  }

  const Learner = {
    VERSION,
    FEATURES,
    FEATURE_LABELS,
    createProfile,
    normalizeProfile,
    loadProfile,
    rankForRating,
    computeSearchRank,
    effectiveSearchRank,
    traitValues,
    chooseMove,
    featuresForMove,
    positionSignals,
    groupSignals,
    teacherReview,
    applyMoveFeedback,
    analyzePlayerMoves,
    reviewGame,
    describeOpponent,
    insight,
    minSearchRank,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Learner;
  global.GoLearner = Learner;
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
