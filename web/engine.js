/* 一隅 · 围棋 — 规则引擎与本地 AI（9 / 13 / 19 路）
 * 无第三方依赖。浏览器中挂在 window.Go，Node 中通过 module.exports 暴露。
 */
(function (global) {
  'use strict';

  const BOARD_SIZES = [9, 13, 19];
  const LETTER_POOL = 'ABCDEFGHJKLMNOPQRST';
  const DEFAULT_SIZE = 9;
  const EMPTY = 0;
  const BLACK = 1;
  const WHITE = 2;
  const geometryCache = new Map();

  function normalizeSize(size) {
    const n = Number(size);
    if (n === 13 || n === 19) return n;
    return 9;
  }

  function starPoints(size) {
    if (size === 19) {
      const lines = [3, 9, 15];
      const points = [];
      for (let i = 0; i < lines.length; i++) {
        for (let j = 0; j < lines.length; j++) points.push([lines[j], lines[i]]);
      }
      return points;
    }
    if (size === 13) {
      return [[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]];
    }
    return [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]];
  }

  function buildGeometry(size) {
    size = normalizeSize(size);
    const n = size * size;
    const neighbors = new Array(n);
    const diagonals = new Array(n);
    const xs = new Int8Array(n);
    const ys = new Int8Array(n);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        xs[i] = x;
        ys[i] = y;
        const ns = [];
        if (x > 0) ns.push(i - 1);
        if (x < size - 1) ns.push(i + 1);
        if (y > 0) ns.push(i - size);
        if (y < size - 1) ns.push(i + size);
        neighbors[i] = ns;
        const ds = [];
        if (x > 0 && y > 0) ds.push(i - size - 1);
        if (x < size - 1 && y > 0) ds.push(i - size + 1);
        if (x > 0 && y < size - 1) ds.push(i + size - 1);
        if (x < size - 1 && y < size - 1) ds.push(i + size + 1);
        diagonals[i] = ds;
      }
    }
    return {
      size: size,
      n: n,
      neighbors: neighbors,
      diagonals: diagonals,
      xs: xs,
      ys: ys,
      letters: LETTER_POOL.slice(0, size),
      stars: starPoints(size),
      komi: size === 19 ? 7.5 : 6.5,
    };
  }

  function getGeometry(input) {
    let size;
    if (typeof input === 'number') {
      size = normalizeSize(input);
    } else if (input && typeof input.length === 'number') {
      size = Math.round(Math.sqrt(input.length));
      size = normalizeSize(size);
    } else {
      size = DEFAULT_SIZE;
    }
    let geo = geometryCache.get(size);
    if (!geo) {
      geo = buildGeometry(size);
      geometryCache.set(size, geo);
    }
    return geo;
  }

  function komiFor(size) {
    return getGeometry(size).komi;
  }
  function other(color) {
    return color === BLACK ? WHITE : BLACK;
  }

  function coordName(index, sizeOrGeo) {
    const geo = sizeOrGeo && typeof sizeOrGeo === 'object' ? sizeOrGeo : getGeometry(sizeOrGeo);
    if (index == null || index < 0) return '虚手';
    if (index >= geo.n) return '?';
    return geo.letters[index % geo.size] + (geo.size - Math.floor(index / geo.size));
  }

  function indexFromCoord(text, size) {
    const geo = getGeometry(size);
    if (!text) return -1;
    const m = String(text).trim().toUpperCase().match(/^([A-Z])(\d{1,2})$/);
    if (!m) return -1;
    const x = geo.letters.indexOf(m[1]);
    const row = Number(m[2]);
    if (x < 0 || row < 1 || row > geo.size) return -1;
    return (geo.size - row) * geo.size + x;
  }

  function emptyCount(board) {
    let n = 0;
    for (let i = 0; i < board.length; i++) if (board[i] === EMPTY) n++;
    return n;
  }

  function boardKey(board, turn) {
    let s = String(turn);
    for (let i = 0; i < board.length; i++) s += board[i];
    return s;
  }

  /* ---------- 规则引擎 ---------- */

  const groupMark = new Uint32Array(19 * 19);
  const libMark = new Uint32Array(19 * 19);
  let groupStamp = 0;

  function collectGroup(board, start, geo) {
    geo = geo || getGeometry(board);
    const color = board[start];
    const stones = [];
    const liberties = [];
    if (color === EMPTY) return { stones, liberties };
    groupStamp++;
    const stamp = groupStamp;
    const stack = [start];
    groupMark[start] = stamp;
    while (stack.length) {
      const i = stack.pop();
      stones.push(i);
      const ns = geo.neighbors[i];
      for (let k = 0; k < ns.length; k++) {
        const n = ns[k];
        const v = board[n];
        if (v === EMPTY) {
          if (libMark[n] !== stamp) {
            libMark[n] = stamp;
            liberties.push(n);
          }
        } else if (v === color && groupMark[n] !== stamp) {
          groupMark[n] = stamp;
          stack.push(n);
        }
      }
    }
    return { stones, liberties };
  }

  function hasLiberty(board, index, geo) {
    return collectGroup(board, index, geo).liberties.length > 0;
  }

  function placeOnBoard(board, index, color, geo) {
    const capturedStones = [];
    board[index] = color;
    const opp = other(color);
    const ns = geo.neighbors[index];
    for (let k = 0; k < ns.length; k++) {
      const n = ns[k];
      if (board[n] !== opp) continue;
      const g = collectGroup(board, n, geo);
      if (g.liberties.length === 0) {
        for (let j = 0; j < g.stones.length; j++) {
          const stone = g.stones[j];
          board[stone] = EMPTY;
          capturedStones.push(stone);
        }
      }
    }
    const own = collectGroup(board, index, geo);
    if (own.liberties.length === 0) {
      board[index] = EMPTY;
      for (let j = 0; j < capturedStones.length; j++) board[capturedStones[j]] = opp;
      return null;
    }
    let ko = -1;
    if (capturedStones.length === 1 && own.stones.length === 1 && own.liberties.length === 1) {
      ko = capturedStones[0];
    }
    return { captured: capturedStones, ko: ko };
  }

  class Game {
    constructor(size) {
      this.size = normalizeSize(size == null ? DEFAULT_SIZE : size);
      this.geo = getGeometry(this.size);
      this.komi = this.geo.komi;
      this.board = new Uint8Array(this.geo.n);
      this.turn = BLACK;
      this.koPoint = -1;
      this.captures = [0, 0, 0];
      this.passes = 0;
      this.moveNumber = 1;
      this.lastMove = -1;
      this.history = [];
      this.positionKeys = [];
      this.positionSet = new Set();
      this.dead = new Set();
      this.phase = 'playing';
      this.result = null;
      this.handicap = [];
      this.positionKeys.push(boardKey(this.board, this.turn));
      this.positionSet.add(this.positionKeys[0]);
    }

    setupHandicap(points) {
      this.board.fill(EMPTY);
      this.handicap = [];
      for (let i = 0; i < points.length; i++) {
        const index = points[i];
        if (index >= 0 && index < this.geo.n) {
          this.board[index] = BLACK;
          this.handicap.push(index);
        }
      }
      this.turn = WHITE;
      this.koPoint = -1;
      this.captures = [0, 0, 0];
      this.passes = 0;
      this.moveNumber = 1;
      this.lastMove = -1;
      this.history = [];
      this.positionKeys = [];
      this.positionSet = new Set();
      this.dead.clear();
      this.phase = 'playing';
      this.result = null;
      const key = boardKey(this.board, this.turn);
      this.positionKeys.push(key);
      this.positionSet.add(key);
    }

    setupPosition(blackPoints, whitePoints, turn) {
      this.board.fill(EMPTY);
      this.handicap = [];
      for (const index of blackPoints || []) {
        if (index >= 0 && index < this.geo.n) this.board[index] = BLACK;
      }
      for (const index of whitePoints || []) {
        if (index >= 0 && index < this.geo.n) this.board[index] = WHITE;
      }
      this.turn = turn === WHITE ? WHITE : BLACK;
      this.koPoint = -1;
      this.captures = [0, 0, 0];
      this.passes = 0;
      this.moveNumber = 1;
      this.lastMove = -1;
      this.history = [];
      this.positionKeys = [];
      this.positionSet = new Set();
      this.dead.clear();
      this.phase = 'playing';
      this.result = null;
      const key = boardKey(this.board, this.turn);
      this.positionKeys.push(key);
      this.positionSet.add(key);
    }

    clone() {
      const g = new Game(this.size);
      g.board = this.board.slice();
      g.turn = this.turn;
      g.koPoint = this.koPoint;
      g.captures = this.captures.slice();
      g.passes = this.passes;
      g.moveNumber = this.moveNumber;
      g.lastMove = this.lastMove;
      g.komi = this.komi;
      g.handicap = this.handicap.slice();
      g.dead = new Set(this.dead);
      g.phase = this.phase;
      g.result = this.result ? Object.assign({}, this.result) : null;
      g.positionKeys = this.positionKeys.slice();
      g.positionSet = new Set(this.positionSet);
      g.history = this.history.map((h) => ({
        board: h.board.slice(),
        turn: h.turn,
        koPoint: h.koPoint,
        captures: h.captures.slice(),
        passes: h.passes,
        moveNumber: h.moveNumber,
        lastMove: h.lastMove,
        move: h.move,
        captured: h.captured,
        key: h.key,
      }));
      return g;
    }

    exportState() {
      return {
        size: this.size,
        komi: this.komi,
        board: Array.from(this.board),
        turn: this.turn,
        koPoint: this.koPoint,
        captures: this.captures.slice(),
        passes: this.passes,
        moveNumber: this.moveNumber,
        lastMove: this.lastMove,
        handicap: this.handicap.slice(),
      };
    }

    group(index) {
      if (index < 0 || this.board[index] === EMPTY) return { stones: [], liberties: [] };
      return collectGroup(this.board, index, this.geo);
    }

    isEye(index, color) {
      return isEye(this.board, index, color, this.geo);
    }

    _snapshot() {
      return {
        board: this.board.slice(),
        turn: this.turn,
        koPoint: this.koPoint,
        captures: this.captures.slice(),
        passes: this.passes,
        moveNumber: this.moveNumber,
        lastMove: this.lastMove,
        key: this.positionKeys[this.positionKeys.length - 1],
      };
    }

    _restore(snap) {
      this.board = snap.board;
      this.turn = snap.turn;
      this.koPoint = snap.koPoint;
      this.captures = snap.captures;
      this.passes = snap.passes;
      this.moveNumber = snap.moveNumber;
      this.lastMove = snap.lastMove;
    }

    _place(index, color) {
      return placeOnBoard(this.board, index, color, this.geo);
    }

    play(index, color) {
      color = color || this.turn;
      if (this.phase === 'over') return { ok: false, reason: 'over' };
      if (color !== this.turn) return { ok: false, reason: 'turn' };

      if (index === -1 || index === null) {
        const snap = this._snapshot();
        snap.move = -1;
        snap.captured = 0;
        this.history.push(snap);
        this.turn = other(this.turn);
        this.passes += 1;
        this.koPoint = -1;
        this.lastMove = -1;
        this.moveNumber += 1;
        this.dead.clear();
        const key = boardKey(this.board, this.turn);
        this.positionKeys.push(key);
        this.positionSet.add(key);
        if (this.passes >= 2) this.phase = 'scoring';
        return { ok: true, pass: true, captured: 0 };
      }

      if (index < 0 || index >= this.geo.n) return { ok: false, reason: 'bounds' };
      if (this.board[index] !== EMPTY) return { ok: false, reason: 'occupied' };
      if (index === this.koPoint) return { ok: false, reason: 'ko' };

      const snap = this._snapshot();
      const placed = this._place(index, color);
      if (!placed) return { ok: false, reason: 'suicide' };

      const nextKey = boardKey(this.board, other(color));
      if (this.positionSet.has(nextKey)) {
        this._restore(snap);
        return { ok: false, reason: 'superko' };
      }

      snap.move = index;
      snap.captured = placed.captured.length;
      this.history.push(snap);
      this.captures[color] += placed.captured.length;
      this.koPoint = placed.ko;
      this.turn = other(color);
      this.passes = 0;
      this.lastMove = index;
      this.moveNumber += 1;
      this.dead.clear();
      this.positionKeys.push(nextKey);
      this.positionSet.add(nextKey);
      return {
        ok: true,
        captured: placed.captured.length,
        capturedStones: placed.captured,
        ko: placed.ko,
      };
    }

    undo() {
      if (!this.history.length) return null;
      const snap = this.history.pop();
      this.positionSet.delete(this.positionKeys.pop());
      this._restore(snap);
      this.phase = 'playing';
      this.result = null;
      this.dead.clear();
      return snap;
    }

    isLegal(index, color) {
      color = color || this.turn;
      if (index < 0 || index >= this.geo.n) return false;
      if (this.board[index] !== EMPTY || index === this.koPoint) return false;
      const test = this.board.slice();
      const placed = placeOnBoard(test, index, color, this.geo);
      if (!placed) return false;
      if (this.positionSet.has(boardKey(test, other(color)))) return false;
      return true;
    }

    legalMoves(color) {
      color = color || this.turn;
      const out = [];
      for (let i = 0; i < this.geo.n; i++) {
        if (this.board[i] !== EMPTY) continue;
        if (this.isLegal(i, color)) out.push(i);
      }
      return out;
    }

    score(deadSet) {
      const board = this.board.slice();
      const dead = deadSet || this.dead;
      if (dead && dead.size) {
        for (const d of dead) {
          if (board[d] !== EMPTY) board[d] = EMPTY;
        }
      }
      return areaScore(board, this.komi, this.geo);
    }

    toggleDead(index) {
      if (index < 0 || this.board[index] === EMPTY) return false;
      const g = collectGroup(this.board, index, this.geo);
      const already = this.dead.has(index);
      for (const s of g.stones) {
        if (already) this.dead.delete(s);
        else this.dead.add(s);
      }
      return !already;
    }

    finishScoring() {
      const score = this.score();
      let winner = BLACK;
      if (score.whiteTotal > score.blackTotal) winner = WHITE;
      this.result = Object.assign({}, score, { winner: winner });
      this.phase = 'over';
      return this.result;
    }
  }

  function isEye(board, index, color, geo) {
    geo = geo || getGeometry(board);
    if (board[index] !== EMPTY) return false;
    const ns = geo.neighbors[index];
    for (let i = 0; i < ns.length; i++) {
      if (board[ns[i]] !== color) return false;
    }
    const ds = geo.diagonals[index];
    let friendly = 0;
    for (let i = 0; i < ds.length; i++) {
      if (board[ds[i]] === color) friendly++;
    }
    const valid = ds.length;
    const need = valid <= 1 ? valid : valid === 2 ? 2 : 3;
    return friendly >= need;
  }

  function areaScore(board, komi, geo) {
    geo = geo || getGeometry(board);
    const n = geo.n;
    let blackStones = 0;
    let whiteStones = 0;
    for (let i = 0; i < n; i++) {
      if (board[i] === BLACK) blackStones++;
      else if (board[i] === WHITE) whiteStones++;
    }
    const seen = new Uint8Array(n);
    let blackTerritory = 0;
    let whiteTerritory = 0;
    let neutral = 0;
    for (let start = 0; start < n; start++) {
      if (board[start] !== EMPTY || seen[start]) continue;
      const region = [];
      const stack = [start];
      seen[start] = 1;
      let touchBlack = false;
      let touchWhite = false;
      while (stack.length) {
        const i = stack.pop();
        region.push(i);
        const ns = geo.neighbors[i];
        for (let k = 0; k < ns.length; k++) {
          const nb = ns[k];
          if (board[nb] === EMPTY) {
            if (!seen[nb]) {
              seen[nb] = 1;
              stack.push(nb);
            }
          } else if (board[nb] === BLACK) touchBlack = true;
          else touchWhite = true;
        }
      }
      if (touchBlack && !touchWhite) blackTerritory += region.length;
      else if (touchWhite && !touchBlack) whiteTerritory += region.length;
      else neutral += region.length;
    }
    const blackArea = blackStones + blackTerritory;
    const whiteArea = whiteStones + whiteTerritory;
    const blackTotal = blackArea;
    const whiteTotal = whiteArea + komi;
    return {
      blackStones,
      whiteStones,
      blackTerritory,
      whiteTerritory,
      neutral,
      blackArea,
      whiteArea,
      komi,
      blackTotal,
      whiteTotal,
      diff: blackTotal - whiteTotal,
      winner: blackTotal > whiteTotal ? BLACK : WHITE,
    };
  }

  /* ---------- 快速落子（AI 内部） ---------- */

  const removedBuf = [];
  let lastCaptured = 0;
  let lastKo = -1;
  let lastLibs = 0;

  function placeFast(board, index, color, ko, geo) {
    geo = geo || getGeometry(board);
    if (index < 0 || index >= geo.n) return false;
    if (board[index] !== EMPTY || index === ko) return false;
    board[index] = color;
    removedBuf.length = 0;
    const opp = other(color);
    const ns = geo.neighbors[index];
    for (let k = 0; k < ns.length; k++) {
      const n = ns[k];
      if (board[n] !== opp) continue;
      const g = collectGroup(board, n, geo);
      if (g.liberties.length === 0) {
        for (let j = 0; j < g.stones.length; j++) {
          const s = g.stones[j];
          board[s] = EMPTY;
          removedBuf.push(s);
        }
      }
    }
    const own = collectGroup(board, index, geo);
    if (own.liberties.length === 0) {
      board[index] = EMPTY;
      for (let j = 0; j < removedBuf.length; j++) board[removedBuf[j]] = opp;
      removedBuf.length = 0;
      return false;
    }
    lastCaptured = removedBuf.length;
    lastLibs = own.liberties.length;
    lastKo = -1;
    if (removedBuf.length === 1 && own.stones.length === 1 && own.liberties.length === 1) {
      lastKo = removedBuf[0];
    }
    return true;
  }

  function undoFast(board, index, color) {
    const opp = other(color);
    board[index] = EMPTY;
    for (let i = 0; i < removedBuf.length; i++) board[removedBuf[i]] = opp;
    removedBuf.length = 0;
  }

  function copyBoard(board) {
    return board.slice();
  }

  /* ---------- AI：随机与启发式 ---------- */

  function levelBudget(rank, size) {
    if (rank >= 25) return 0;
    const t = (25 - rank) / 24;
    const base = 12 + 7600 * Math.pow(t, 2.65);
    const scale = size === 19 ? 1.15 : size === 13 ? 0.78 : 1;
    return Math.round(base * scale);
  }

  function levelTime(rank, size) {
    let base;
    if (rank >= 21) base = 260 + (25 - rank) * 80;
    else if (rank >= 16) base = 650 + (21 - rank) * 120;
    else if (rank >= 11) base = 1200 + (16 - rank) * 160;
    else if (rank >= 6) base = 2000 + (11 - rank) * 220;
    else base = 3100 + (6 - rank) * 350;
    if (size === 13) base *= 1.15;
    if (size === 19) base *= 1.4;
    return Math.round(Math.min(6500, base));
  }

  function lineDistance(index, geo) {
    const x = geo.xs[index];
    const y = geo.ys[index];
    return Math.min(x, y, geo.size - 1 - x, geo.size - 1 - y);
  }

  function distance(a, b, geo) {
    return Math.max(Math.abs(geo.xs[a] - geo.xs[b]), Math.abs(geo.ys[a] - geo.ys[b]));
  }

  function movePrior(board, index, color, lastMove, moveNumber, geo) {
    const line = lineDistance(index, geo);
    let score = 0;
    if (line === 2) score += 9;
    else if (line === 3) score += 8;
    else if (line === 1) score += 3;
    else if (line === 4) score += 4;
    else score -= 12;

    if (moveNumber <= 6) {
      if (line === 2 || line === 3) score += 8;
      if (index === Math.floor(geo.n / 2)) score += 3;
    } else if (line === 0) {
      score -= 6;
    }

    if (lastMove >= 0) {
      const d = distance(index, lastMove, geo);
      if (d === 1) score += 4;
      else if (d === 2) score += 5;
      else if (d === 3) score += 3;
      else if (d >= 6) score -= 1;
    }

    // 贴着已有棋子的着法通常比远离战场的着法更有意义
    let near = 0;
    const ns = geo.neighbors[index];
    for (let k = 0; k < ns.length; k++) {
      if (board[ns[k]] !== EMPTY) near++;
    }
    score += near * 1.7;
    if (lastMove < 0) score += Math.random() * 2.2;
    else score += Math.random() * 1.1;
    return score;
  }

  function generateCandidates(board, turn, ko, lastMove, moveNumber, limit, rootMode, geo) {
    const empties = emptyCount(board);
    if (empties === 0) return [];
    const localCut = geo.size === 19 ? 170 : geo.size === 13 ? 70 : 28;
    const list = [];
    for (let i = 0; i < geo.n; i++) {
      if (board[i] !== EMPTY) continue;
      if (isEye(board, i, turn, geo)) continue;
      // 布局阶段不往空旷的一、二线上随手落子。贴着自己棋子的低位着法仍然保留。
      if (moveNumber <= 12 && lineDistance(i, geo) <= 1) {
        let touches = false;
        const nbs = geo.neighbors[i];
        for (let k = 0; k < nbs.length; k++) {
          if (board[nbs[k]] !== EMPTY) { touches = true; break; }
        }
        if (!touches) continue;
      }
      if (!rootMode && empties > localCut && lastMove >= 0 && distance(i, lastMove, geo) > 2) {
        // 中盘搜索时优先看局部，避免把模拟浪费在无关的大场
        if (Math.random() > 0.14) continue;
      }
      const prior = rootMode || moveNumber < 8
        ? movePrior(board, i, turn, lastMove, moveNumber, geo)
        : (lastMove >= 0 ? 6 - Math.min(6, distance(i, lastMove, geo)) : 0) + Math.random() * 4;
      if (!placeFast(board, i, turn, ko, geo)) continue;
      undoFast(board, i, turn);
      list.push({ index: i, prior: prior, captures: lastCaptured, libs: lastLibs });
    }
    list.sort((a, b) => b.prior - a.prior);
    const out = [];
    const cap = limit || list.length;
    for (let i = 0; i < list.length && out.length < cap; i++) out.push(list[i]);
    return out;
  }

  function randomReasonableMove(board, turn, ko, lastMove, geo) {
    geo = geo || getGeometry(board);
    const empties = [];
    for (let i = 0; i < geo.n; i++) {
      if (board[i] !== EMPTY) continue;
      if (isEye(board, i, turn, geo)) continue;
      empties.push(i);
    }
    for (let tries = 0; tries < 30 && empties.length; tries++) {
      const k = Math.floor(Math.random() * empties.length);
      const i = empties[k];
      if (placeFast(board, i, turn, ko, geo)) {
        undoFast(board, i, turn);
        return i;
      }
      empties.splice(k, 1);
    }
    return -1;
  }

  function pickPlayoutMove(board, turn, ko, lastMove, geo) {
    const opp = other(turn);
    const captureMoves = [];
    const saveMoves = [];
    const local = [];
    const seen = new Uint8Array(geo.n);

    function consider(i) {
      if (i < 0 || board[i] !== EMPTY || seen[i]) return;
      if (isEye(board, i, turn, geo)) return;
      seen[i] = 1;
      local.push(i);
    }

    if (lastMove >= 0) {
      const around = geo.neighbors[lastMove];
      for (let k = 0; k < around.length; k++) {
        const n = around[k];
        if (board[n] === EMPTY) {
          consider(n);
        } else {
          const g = collectGroup(board, n, geo);
          if (g.liberties.length === 1) {
            if (board[n] === opp) captureMoves.push(g.liberties[0]);
            else saveMoves.push(g.liberties[0]);
          }
        }
      }
      const ds = geo.diagonals[lastMove];
      for (let k = 0; k < ds.length; k++) consider(ds[k]);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const x = geo.xs[lastMove] + dx;
          const y = geo.ys[lastMove] + dy;
          if (x >= 0 && x < geo.size && y >= 0 && y < geo.size && (dx || dy)) {
            if (Math.abs(dx) + Math.abs(dy) <= 3) consider(y * geo.size + x);
          }
        }
      }
    }

    // 偶尔把目光投向棋盘另一边，避免模拟钻在一个角里
    for (let t = 0; t < 3; t++) {
      const i = Math.floor(Math.random() * geo.n);
      if (board[i] === EMPTY) consider(i);
    }

    const capture = shuffle(captureMoves.slice());
    for (let k = 0; k < capture.length; k++) {
      if (Math.random() < 0.9 || k === capture.length - 1) {
        if (placeFast(board, capture[k], turn, ko, geo)) {
          undoFast(board, capture[k], turn);
          return capture[k];
        }
      }
    }
    const save = shuffle(saveMoves.slice());
    if (save.length && Math.random() < 0.72) {
      for (let k = 0; k < save.length; k++) {
        if (placeFast(board, save[k], turn, ko, geo)) {
          undoFast(board, save[k], turn);
          return save[k];
        }
      }
    }

    shuffle(local);
    const start = Math.floor(Math.random() * Math.max(1, local.length));
    for (let k = 0; k < local.length; k++) {
      const i = local[(start + k) % local.length];
      if (board[i] !== EMPTY || isEye(board, i, turn, geo)) continue;
      if (placeFast(board, i, turn, ko, geo)) {
        // 自己送成打吃且没有提子，多数时候换一个点
        const bad = lastLibs === 1 && lastCaptured === 0 && Math.random() < 0.72;
        undoFast(board, i, turn);
        if (!bad) return i;
      }
    }

    const all = [];
    for (let i = 0; i < geo.n; i++) if (board[i] === EMPTY && !isEye(board, i, turn, geo)) all.push(i);
    shuffle(all);
    for (let k = 0; k < all.length; k++) {
      if (placeFast(board, all[k], turn, ko, geo)) {
        undoFast(board, all[k], turn);
        return all[k];
      }
    }
    return -1;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function playout(board, turn, ko, passes, geo) {
    geo = geo || getGeometry(board);
    let toPlay = turn;
    let koPoint = ko;
    let last = -1;
    let consecutive = passes;
    let steps = 0;
    const maxSteps = geo.size === 19 ? 310 : geo.size === 13 ? 225 : 160;
    while (steps < maxSteps) {
      if (consecutive >= 2) break;
      const move = pickPlayoutMove(board, toPlay, koPoint, last, geo);
      if (move < 0) {
        consecutive += 1;
        koPoint = -1;
        last = -1;
        toPlay = other(toPlay);
        steps++;
        continue;
      }
      if (!placeFast(board, move, toPlay, koPoint, geo)) {
        consecutive += 1;
        koPoint = -1;
        last = -1;
        toPlay = other(toPlay);
        steps++;
        continue;
      }
      koPoint = lastKo;
      consecutive = 0;
      last = move;
      toPlay = other(toPlay);
      steps++;
    }
    return areaScore(board, geo.komi, geo);
  }

  /* ---------- MCTS ---------- */

  const UCT_C = 1.08;

  function makeNode(board, turn, ko, passes, lastMove, moveNumber, player, parent, move) {
    return {
      board: board,
      turn: turn,
      ko: ko,
      passes: passes,
      lastMove: lastMove,
      moveNumber: moveNumber,
      player: player,
      parent: parent,
      move: move,
      children: [],
      untried: null,
      visits: 0,
      wins: 0,
    };
  }

  function ensureUntried(node, limit, geo) {
    if (node.untried) return;
    if (node.passes >= 2) {
      node.untried = [];
      return;
    }
    const cands = generateCandidates(
      node.board,
      node.turn,
      node.ko,
      node.lastMove,
      node.moveNumber,
      limit,
      false,
      geo
    );
    node.untried = cands;
    if (!cands.length) node.untried = [{ index: -1, prior: 0 }];
    else if (emptyCount(node.board) <= (geo.size === 19 ? 18 : 8)) node.untried.push({ index: -1, prior: -2 });
  }

  function selectChild(node) {
    let best = null;
    let bestScore = -Infinity;
    const logN = Math.log(node.visits + 1);
    for (let i = 0; i < node.children.length; i++) {
      const c = node.children[i];
      const mean = c.visits ? c.wins / c.visits : 0;
      const score = mean + UCT_C * Math.sqrt(logN / (c.visits + 1)) + Math.random() * 1e-6;
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best;
  }

  function expand(node, geo) {
    ensureUntried(node, geo.size === 19 ? 30 : 24, geo);
    if (!node.untried.length) return null;
    const candidate = node.untried.shift();
    const move = candidate.index;
    if (move < 0) {
      const child = makeNode(
        node.board,
        other(node.turn),
        -1,
        node.passes + 1,
        -1,
        node.moveNumber + 1,
        node.turn,
        node,
        -1
      );
      node.children.push(child);
      return child;
    }
    const b = copyBoard(node.board);
    if (!placeFast(b, move, node.turn, node.ko, geo)) {
      return null;
    }
    const child = makeNode(
      b,
      other(node.turn),
      lastKo,
      0,
      move,
      node.moveNumber + 1,
      node.turn,
      node,
      move
    );
    node.children.push(child);
    return child;
  }

  function runMcts(board, turn, ko, passes, lastMove, moveNumber, budget, timeLimit, rootLimit) {
    const started = Date.now();
    const geo = getGeometry(board);
    const rootCands = generateCandidates(
      board.slice(),
      turn,
      ko,
      lastMove,
      moveNumber,
      rootLimit,
      true,
      geo
    );
    if (!rootCands.length) {
      return {
        root: null,
        playouts: 0,
        elapsed: Date.now() - started,
        best: -1,
        candidates: [],
      };
    }
    if (emptyCount(board) <= (geo.size === 19 ? 20 : 10)) rootCands.push({ index: -1, prior: -1 });
    const root = makeNode(
      board.slice(),
      turn,
      ko,
      passes,
      lastMove,
      moveNumber,
      0,
      null,
      -1
    );
    root.untried = rootCands;
    let playouts = 0;
    const endAt = started + timeLimit;

    while (playouts < budget) {
      if ((playouts & 63) === 0 && Date.now() > endAt) break;
      let node = root;
      // 选择
      while (true) {
        if (node.untried === null) ensureUntried(node, geo.size === 19 ? 30 : 24, geo);
        if (node.untried.length) break;
        if (!node.children.length) break;
        const next = selectChild(node);
        if (!next) break;
        node = next;
      }
      // 扩展
      if (node.untried && node.untried.length) {
        const child = expand(node, geo);
        if (child) node = child;
      }
      // 模拟
      const simBoard = node.board.slice();
      const score = playout(simBoard, node.turn, node.ko, node.passes, geo);
      let winner = score.winner;
      // 回传
      let p = node;
      while (p) {
        p.visits++;
        if (p.player === winner) p.wins += 1;
        else if (p.player === 0) p.wins += 0.5;
        p = p.parent;
      }
      playouts++;
    }

    const children = root.children
      .filter((c) => c.visits > 0)
      .map((c) => ({
        move: c.move,
        visits: c.visits,
        wins: c.wins,
        winRate: c.wins / c.visits,
      }))
      .sort((a, b) => b.visits - a.visits || b.winRate - a.winRate);

    return {
      root: root,
      best: children.length ? children[0].move : rootCands[0].index,
      candidates: children,
      playouts: playouts,
      elapsed: Date.now() - started,
    };
  }


  function openingMove(board, turn, geo) {
    const candidates = [];
    let points = geo.stars.slice();
    if (geo.size === 9 && Math.random() < 0.42) {
      points = points.concat([[3, 3], [5, 3], [3, 5], [5, 5]]);
    }
    for (let i = 0; i < points.length; i++) {
      const index = points[i][1] * geo.size + points[i][0];
      if (board[index] !== EMPTY) continue;
      let near = 99;
      for (let j = 0; j < geo.n; j++) {
        if (board[j] !== EMPTY) near = Math.min(near, distance(index, j, geo));
      }
      if (near < 2) continue;
      if (!placeFast(board, index, turn, -1, geo)) continue;
      undoFast(board, index, turn);
      candidates.push({ index: index, near: near });
    }
    if (!candidates.length) return -1;
    candidates.sort((a, b) => b.near - a.near);
    return candidates[Math.floor(Math.random() * Math.min(3, candidates.length))].index;
  }

  function chooseMove(board, turn, ko, passes, lastMove, moveNumber, rank, options) {
    options = options || {};
    const geo = getGeometry(board);
    const budget = options.budget || levelBudget(rank, geo.size);
    const timeLimit = options.timeLimit || levelTime(rank, geo.size);
    if (rank >= 25 || budget === 0) {
      const move = randomReasonableMove(board.slice(), turn, ko, lastMove, geo);
      return {
        move: move,
        playouts: 0,
        elapsed: 0,
        winRate: 0.5,
        candidates: move >= 0 ? [{ move, visits: 1, winRate: 0.5 }] : [],
      };
    }

    if (!options.noOpening && rank <= 15 && emptyCount(board) >= geo.n - 1) {
      const opening = openingMove(board, turn, geo);
      if (opening >= 0) {
        return {
          move: opening,
          playouts: 0,
          elapsed: 0,
          winRate: 0.5,
          opening: true,
          candidates: [{ move: opening, visits: 1, winRate: 0.5 }],
        };
      }
    }

    const run = runMcts(
      board,
      turn,
      ko,
      passes,
      lastMove,
      moveNumber,
      budget,
      timeLimit,
      geo.size === 19 ? (rank >= 18 ? 96 : 72) : rank >= 18 ? 54 : 42
    );
    if (!run.candidates.length) {
      return { move: -1, playouts: run.playouts, elapsed: run.elapsed, winRate: 0.5, candidates: [] };
    }

    let pool = run.candidates;
    let pick = pool[0];
    const t = (25 - rank) / 24;
    const blunder = rank >= 21 ? 0.46 : rank >= 16 ? 0.3 * t + 0.08 : rank >= 11 ? 0.13 * t + 0.03 : 0.04;
    if (Math.random() < blunder) {
      const spread = rank >= 21 ? 8 : rank >= 16 ? 6 : rank >= 11 ? 4 : 3;
      const subset = pool.slice(0, Math.min(spread, pool.length));
      pick = subset[Math.floor(Math.random() * subset.length)];
    } else if (rank >= 12 && Math.random() < 0.12) {
      const subset = pool.slice(0, Math.min(3, pool.length));
      pick = subset[Math.floor(Math.random() * subset.length)];
    }

    return {
      move: pick.move,
      playouts: run.playouts,
      elapsed: run.elapsed,
      winRate: pick.winRate,
      visits: pick.visits,
      candidates: run.candidates,
    };
  }

  function recommend(board, turn, ko, passes, lastMove, moveNumber, options) {
    options = options || {};
    const geo = getGeometry(board);
    const budget = options.budget || (geo.size === 19 ? 8500 : geo.size === 13 ? 6000 : 6800);
    const timeLimit = options.timeLimit || (geo.size === 19 ? 6500 : geo.size === 13 ? 5000 : 4200);
    const run = runMcts(
      board,
      turn,
      ko,
      passes,
      lastMove,
      moveNumber,
      budget,
      timeLimit,
      geo.size === 19 ? 96 : 62
    );
    if (!run.candidates.length) return { candidates: [], playouts: run.playouts, elapsed: run.elapsed };
    const top = run.candidates.filter((c) => c.move >= 0).slice(0, 3);
    const bestVisits = Math.max(1, top[0].visits);
    const rates = top.map((c) => c.winRate);
    const minRate = Math.min.apply(null, rates);
    const maxRate = Math.max.apply(null, rates);
    const out = top.map((c, i) => {
      const vq = c.visits / bestVisits;
      const rq = maxRate === minRate ? 1 : (c.winRate - minRate) / (maxRate - minRate);
      const quality = Math.round(72 + 28 * (vq * 0.62 + rq * 0.38));
      return {
        move: c.move,
        coord: coordName(c.move, geo),
        visits: c.visits,
        winRate: c.winRate,
        quality: i === 0 ? 100 : Math.min(99, quality),
        tone: i,
      };
    });
    for (let i = 1; i < out.length; i++) {
      out[i].quality = Math.max(1, Math.min(out[i].quality, out[i - 1].quality - 1));
    }
    return {
      candidates: out,
      playouts: run.playouts,
      elapsed: run.elapsed,
      all: run.candidates.slice(0, 8),
    };
  }

  const defaultGeo = getGeometry(DEFAULT_SIZE);
  const Go = {
    SIZE: DEFAULT_SIZE,
    N: defaultGeo.n,
    EMPTY,
    BLACK,
    WHITE,
    KOMI: defaultGeo.komi,
    LETTERS: defaultGeo.letters,
    NEIGHBORS: defaultGeo.neighbors,
    DIAGONALS: defaultGeo.diagonals,
    XS: defaultGeo.xs,
    YS: defaultGeo.ys,
    BOARD_SIZES,
    geometry: getGeometry,
    komiFor,
    starPoints,
    Game,
    other,
    coordName,
    indexFromCoord,
    emptyCount,
    areaScore,
    isEye,
    chooseMove,
    recommend,
    levelBudget,
    levelTime,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Go;
  global.Go = Go;
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
