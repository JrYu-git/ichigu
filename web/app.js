/* 一隅 · 围棋 — 页面逻辑（9 / 13 / 19 路） */
(function () {
  'use strict';

  const Go = window.Go;
  const Learner = window.GoLearner;
  if (!Go || !Learner) {
    document.body.innerHTML = '<p style="padding:40px;color:#eee">引擎加载失败。</p>';
    return;
  }

  const HUMAN = Go.BLACK;
  const AI = Go.WHITE;
  const $ = (id) => document.getElementById(id);
  const REC_COLORS = ['#2f8f72', '#c08a2e', '#b95f3f'];
  const REC_LABELS = ['首选', '次选', '备选'];
  const numberFormat = new Intl.NumberFormat('zh-CN');

  const els = {
    board: $('board'),
    canvas: $('boardCanvas'),
    intersections: $('intersections'),
    boardThinking: $('boardThinking'),
    thinkingText: $('thinkingText'),
    statusDot: $('statusDot'),
    statusEyebrow: $('statusEyebrow'),
    statusTitle: $('statusTitle'),
    statusSub: $('statusSub'),
    statusCard: $('statusCard'),
    difficultyCard: $('difficultyCard'),
    difficultyEyebrow: $('difficultyEyebrow'),
    difficultyHeading: $('difficultyHeading'),
    aiName: $('aiName'),
    aiAvatarGlyph: $('aiAvatarGlyph'),
    turnStone: $('turnStone'),
    capturesText: $('capturesText'),
    moveNumberText: $('moveNumberText'),
    scoreHint: $('scoreHint'),
    liveScore: $('liveScore'),
    liveBlack: $('liveBlack'),
    liveWhite: $('liveWhite'),
    liveLead: $('liveLead'),
    territoryToggle: $('territoryToggle'),
    selfPlayQuickBtn: $('selfPlayQuickBtn'),
    winrateNow: $('winrateNow'),
    winrateSvg: $('winrateSvg'),
    winrateLine: $('winrateLine'),
    winrateArea: $('winrateArea'),
    winratePoint: $('winratePoint'),
    winrateHoverLine: $('winrateHoverLine'),
    winrateHoverPoint: $('winrateHoverPoint'),
    winrateTooltip: $('winrateTooltip'),
    chartMidMove: $('chartMidMove'),
    chartMaxMove: $('chartMaxMove'),
    chartNote: $('chartNote'),
    humanMeta: $('humanMeta'),
    aiMeta: $('aiMeta'),
    humanCaptureCount: $('humanCaptureCount'),
    aiCaptureCount: $('aiCaptureCount'),
    humanPlayerCard: $('humanPlayerCard'),
    aiPlayerCard: $('aiPlayerCard'),
    sizeSwitch: $('sizeSwitch'),
    trainingToggle: $('trainingToggle'),
    trainingMark: $('trainingMark'),
    trainingToggleMeta: $('trainingToggleMeta'),
    trainingCta: $('trainingCta'),
    trainingCard: $('trainingCard'),
    trainingTitle: $('trainingTitle'),
    trainingLive: $('trainingLive'),
    learnerRank: $('learnerRank'),
    learnerRecord: $('learnerRecord'),
    learnerGames: $('learnerGames'),
    learnerRating: $('learnerRating'),
    learnerSpark: $('learnerSpark'),
    learnerProgress: $('learnerProgress'),
    learnerInsight: $('learnerInsight'),
    traitFight: $('traitFight'),
    traitSteady: $('traitSteady'),
    traitTerritory: $('traitTerritory'),
    traitGlobal: $('traitGlobal'),
    learnerRead: $('learnerRead'),
    learnerSearch: $('learnerSearch'),
    learnerReset: $('learnerReset'),
    selfPlayBtn: $('selfPlayBtn'),
    teacherBtn: $('teacherBtn'),
    teachingBtn: $('teachingBtn'),
    sparringBtn: $('sparringBtn'),
    weightsToggle: $('weightsToggle'),
    weightsPanel: $('weightsPanel'),
    weightsList: $('weightsList'),
    weightsMeta: $('weightsMeta'),
    lifeNetCard: $('lifeNetCard'),
    lifeNetToggle: $('lifeNetToggle'),
    lifeNetQuickBtn: $('lifeNetQuickBtn'),
    lifeNetSummary: $('lifeNetSummary'),
    lifeNetGroups: $('lifeNetGroups'),
    lifeNetMeta: $('lifeNetMeta'),
    tsumegoQuickBtn: $('tsumegoQuickBtn'),
    tsumegoCard: $('tsumegoCard'),
    tsumegoTitle: $('tsumegoTitle'),
    tsumegoGoal: $('tsumegoGoal'),
    tsumegoStatus: $('tsumegoStatus'),
    tsumegoHintBtn: $('tsumegoHint'),
    tsumegoUndoBtn: $('tsumegoUndo'),
    tsumegoAnswerBtn: $('tsumegoAnswer'),
    tsumegoResetBtn: $('tsumegoReset'),
    tsumegoNextBtn: $('tsumegoNext'),
    tsumegoExitBtn: $('tsumegoExit'),
    tsumegoLibBtn: $('tsumegoLibBtn'),
    tsumegoDialog: $('tsumegoDialog'),
    tsumegoLibraryClose: $('tsumegoLibraryClose'),
    tsumegoSearch: $('tsumegoSearch'),
    tsumegoPackFilter: $('tsumegoPackFilter'),
    tsumegoThemeFilter: $('tsumegoThemeFilter'),
    tsumegoStatusFilter: $('tsumegoStatusFilter'),
    tsumegoLibrarySummary: $('tsumegoLibrarySummary'),
    tsumegoLibraryList: $('tsumegoLibraryList'),
    tsumegoLibraryEmpty: $('tsumegoLibraryEmpty'),
    teacherNote: $('teacherNote'),
    sizeNote: $('sizeNote'),
    matchSize: $('matchSize'),
    matchKomi: $('matchKomi'),
    boardRuleNote: $('boardRuleNote'),
    scoringKomiNote: $('scoringKomiNote'),
    panelRuleNote: $('panelRuleNote'),
    sideStart: $('sideStart'),
    sideEnd: $('sideEnd'),
    rankNumber: $('rankNumber'),
    rankUnit: $('rankUnit'),
    rankTier: $('rankTier'),
    katagoStatus: $('katagoStatus'),
    rankBadge: $('rankBadge'),
    difficultyToggle: $('difficultyToggle'),
    difficultyBody: $('difficultyBody'),
    difficultySlider: $('difficultySlider'),
    difficultyDesc: $('difficultyDesc'),
    simsText: $('simsText'),
    timeText: $('timeText'),
    hintBtn: $('hintBtn'),
    undoBtn: $('undoBtn'),
    passBtn: $('passBtn'),
    newBtn: $('newBtn'),
    advicePanel: $('advicePanel'),
    adviceLoading: $('adviceLoading'),
    adviceList: $('adviceList'),
    adviceLegend: $('adviceLegend'),
    adviceFoot: $('adviceFoot'),
    adviceStats: $('adviceStats'),
    adviceClose: $('adviceClose'),
    scoringCard: $('scoringCard'),
    blackPreview: $('blackPreview'),
    whitePreview: $('whitePreview'),
    confirmScoreBtn: $('confirmScoreBtn'),
    moveList: $('moveList'),
    historyCount: $('historyCount'),
    saveKifuBtn: $('saveKifuBtn'),
    kifuLibBtn: $('kifuLibBtn'),
    kifuDialog: $('kifuDialog'),
    kifuClose: $('kifuClose'),
    kifuImportBtn: $('kifuImportBtn'),
    kifuFile: $('kifuFile'),
    kifuList: $('kifuList'),
    kifuEmpty: $('kifuEmpty'),
    reviewBar: $('reviewBar'),
    reviewFirst: $('reviewFirst'),
    reviewPrev: $('reviewPrev'),
    reviewCounter: $('reviewCounter'),
    reviewNext: $('reviewNext'),
    reviewLast: $('reviewLast'),
    reviewTitle: $('reviewTitle'),
    reviewEval: $('reviewEval'),
    reviewExit: $('reviewExit'),
    helpBtn: $('helpBtn'),
    helpDialog: $('helpDialog'),
    resultDialog: $('resultDialog'),
    resultClose: $('resultClose'),
    resultSeal: $('resultSeal'),
    resultEyebrow: $('resultEyebrow'),
    resultTitle: $('resultTitle'),
    resultReason: $('resultReason'),
    resultTraining: $('resultTraining'),
    blackBreakdown: $('blackBreakdown'),
    whiteBreakdown: $('whiteBreakdown'),
    blackTotal: $('blackTotal'),
    whiteTotal: $('whiteTotal'),
    resultNew: $('resultNew'),
    resultReview: $('resultReview'),
    resultBrowse: $('resultBrowse'),
    newDialog: $('newDialog'),
    newTitle: $('newTitle'),
    newText: $('newText'),
    newCancel: $('newCancel'),
    newConfirm: $('newConfirm'),
    soundBtn: $('soundBtn'),
    toast: $('toast'),
  };

  /* ---------- 基础状态 ---------- */

  function readNumber(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null || raw === '') return fallback;
      const value = Number(raw);
      return Number.isFinite(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (error) {
      /* 本地文件或隐私模式下可能不可用 */
    }
  }

  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* 忽略写入失败 */
    }
  }

  const storedSize = readNumber('yiyu.size', 9);
  const initialSize = storedSize === 13 || storedSize === 19 ? storedSize : 9;
  const storedLevel = readNumber('yiyu.level', NaN);
  const oldRank = readNumber('yiyu.rank', NaN);
  const initialLevel = Number.isFinite(storedLevel)
    ? Math.min(33, Math.max(0, Math.round(storedLevel)))
    : Number.isFinite(oldRank)
      ? Math.min(24, Math.max(0, 25 - Math.round(oldRank)))
      : 10;

  const state = {
    boardSize: initialSize,
    game: new Go.Game(initialSize),
    level: initialLevel,
    showTerritory: readNumber('yiyu.territory', 0) !== 0,
    difficultyCollapsed: readNumber('yiyu.difficultyCollapsed', 0) !== 0,
    evalHistory: [],
    kataEvalQueue: [],
    kataEvalBusy: false,
    kataEvalToken: 0,
    sound: readNumber('yiyu.sound', 1) !== 0,
    thinking: false,
    hintLoading: false,
    recs: [],
    recStats: null,
    hover: -1,
    anim: null,
    animFrame: 0,
    view: null,
    buttons: [],
    activeReq: 0,
    reqSeq: 0,
    pending: null,
    worker: null,
    workerBroken: false,
    workerWarned: false,
    lastAIStats: null,
    lastResult: null,
    katago: {
      available: false,
      ready: false,
      starting: false,
      error: '',
      version: '',
      backend: '',
      model: '',
      checked: false,
    },
    katagoAbort: null,
    katagoToken: 0,
    katagoPoll: 0,
    pendingSize: 0,
    pendingTraining: null,
    training: false,
    trainingProfile: Learner.loadProfile(readJSON('yiyu.learner.v1', null)),
    trainingRecords: [],
    lastTrainingReview: null,
    lastTrainingMove: null,
    profileBeforeReview: null,
    selfPlay: false,
    selfPlayThinking: false,
    selfPlayDemo: false,
    selfPlayTimer: 0,
    pendingSelfPlay: false,
    sparring: false,
    sparringDemo: false,
    sparringProfile: null,
    sparringRecords: [],
    sparringOpponentVersion: 0,
    sparringBenchmark: false,
    pendingSparring: false,
    showWeights: readNumber('yiyu.weights', 0) !== 0,
    showLifeNet: readNumber('yiyu.lifenet', 0) !== 0,
    collapsedCards: readJSON('yiyu.collapsed', {}),
    kifuLibrary: readJSON('yiyu.kifuLibrary', []),
    reviewMode: false,
    reviewReturn: null,
    reviewRecord: null,
    reviewParsed: null,
    reviewIndex: 0,
    reviewTotal: 0,
    tsumegoMode: false,
    tsumegoReturn: null,
    tsumegoIndex: 0,
    tsumegoPuzzle: null,
    tsumegoNode: null,
    tsumegoPath: [],
    tsumegoBusy: false,
    tsumegoTimer: 0,
    tsumegoSolved: false,
    tsumegoFailed: false,
    tsumegoHint: -1,
    tsumegoMessage: '',
    tsumegoPacks: [],
    tsumegoActivePack: null,
    tsumegoList: null,
    tsumegoProgress: readJSON('yiyu.tsumegoProgress', {}),
    tsumegoFilter: { pack: 'all', theme: 'all', status: 'all', query: '' },
    lifeNetData: null,
    teacherMode: readNumber('yiyu.teacher', 0) !== 0,
    teacherBusy: false,
    teacherToken: 0,
    lastTeacherReview: null,
    teaching: false,
    teachingDemo: false,
    teachingThinking: false,
    teachingTimer: 0,
    teachingSize: 9,
    teachingVisits: 100,
    teachingRecords: [],
    lastTeachingAdjust: null,
    handicapPoints: [],
    pendingTeaching: false,
    resetArmed: false,
    resetTimer: 0,
    toastTimer: 0,
  };

  function coordName(index) {
    return Go.coordName(index, state.game.geo);
  }

  function boardGeo() {
    return state.game.geo;
  }

  function isDanLevel(level) {
    const value = level == null ? state.level : level;
    return value >= 25;
  }

  function kyuRank() {
    return Math.max(1, 25 - Math.min(24, state.level));
  }

  function danRank() {
    return Math.max(1, Math.min(9, state.level - 24));
  }

  function levelLabel(level) {
    const value = level == null ? state.level : level;
    if (value >= 25) return (Math.min(9, value - 24)) + ' 段';
    return (25 - value) + ' 级';
  }

  function isTeachingGame() {
    return !!(state.teachingDemo && state.handicapPoints.length);
  }

  function aiLabel() {
    if (state.training) return '小隅';
    if (isDanLevel()) return 'KataGo';
    return '弈白';
  }

  const KATAGO_API = window.__YIGO_KATAGO_API !== undefined
  ? window.__YIGO_KATAGO_API
  : (window.location.port === '8787' ? '' : 'http://127.0.0.1:8787');
  const DAN_VISITS = [0, 300, 500, 800, 1200, 1600, 2000, 2400, 2700, 3000];

  // 指导棋先做 9 路；13 / 19 路的让子和强度接口已经留好。
  const TEACHING_CONFIG = {
    9: { stones: ['C3', 'G3', 'C7', 'G7', 'E3', 'E7', 'E5'], visits: 100 },
    13: { stones: ['D4', 'K4', 'D10', 'K10', 'G7', 'G4', 'G10'], visits: 140 },
    19: { stones: ['D4', 'Q4', 'D16', 'Q16', 'K10', 'D10', 'Q10'], visits: 180 },
  };


  function trainingProfile() {
    return state.trainingProfile;
  }

  function saveTrainingProfile() {
    writeJSON('yiyu.learner.v1', state.trainingProfile);
  }

  function estimatedRank() {
    return trainingProfile().estimatedRank || Learner.rankForRating(trainingProfile().rating);
  }

  document.body.classList.toggle('is-muted', !state.sound);

  function tierFor(rank) {
    if (rank >= 21) {
      return {
        name: '入门',
        desc: '落子多半靠感觉，偶尔能看见就在嘴边的提子。适合先熟悉棋盘。',
      };
    }
    if (rank >= 16) {
      return {
        name: '基础',
        desc: '能看见打吃和简单的死活，但常常顾此失彼。',
      };
    }
    if (rank >= 11) {
      return {
        name: '进阶',
        desc: '局部有手段，也会漏掉更大的棋。认真一点就能赢。',
      };
    }
    if (rank >= 6) {
      return {
        name: '熟练',
        desc: '会计算局部变化，也开始照顾全局的势与地。',
      };
    }
    return {
      name: '挑战',
      desc: '25 级最低，1 级最高。1 级是这台引擎比较诚实的上限，再往上才是业余 1 段。',
    };
  }

  /* ---------- 声音 ---------- */

  let audioCtx = null;

  function getAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function tone(freq, duration, delay, volume, type) {
    const ctx = getAudio();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.72), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function stoneSound(captured) {
    if (!state.sound) return;
    try {
      tone(captured ? 210 : 310, captured ? 0.16 : 0.095, 0, captured ? 0.055 : 0.04, 'triangle');
      if (captured) tone(110, 0.2, 0.015, 0.035, 'sine');
    } catch (error) {
      /* 忽略音频错误 */
    }
  }

  function passSound() {
    if (!state.sound) return;
    try {
      tone(190, 0.12, 0, 0.025, 'sine');
      tone(160, 0.16, 0.08, 0.022, 'sine');
    } catch (error) {}
  }

  function hintSound() {
    if (!state.sound) return;
    try {
      tone(640, 0.14, 0, 0.022, 'sine');
      tone(940, 0.2, 0.075, 0.018, 'sine');
    } catch (error) {}
  }

  function winSound() {
    if (!state.sound) return;
    try {
      tone(392, 0.18, 0, 0.025, 'sine');
      tone(523, 0.22, 0.1, 0.022, 'sine');
      tone(659, 0.36, 0.21, 0.02, 'sine');
    } catch (error) {}
  }

  /* ---------- 后台线程 ---------- */

  function createWorker() {
    if (state.workerBroken) return null;
    try {
      const worker = new Worker('worker.js');
      worker.onmessage = handleWorkerMessage;
      worker.onerror = handleWorkerError;
      return worker;
    } catch (error) {
      markWorkerBroken();
      return null;
    }
  }

  function markWorkerBroken() {
    if (state.workerBroken) return;
    state.workerBroken = true;
    if (state.worker) {
      try {
        state.worker.terminate();
      } catch (error) {}
      state.worker = null;
    }
    if (!state.workerWarned) {
      state.workerWarned = true;
      toast('当前环境不支持后台线程，AI 思考时页面会短暂停顿');
    }
  }

  function handleWorkerError() {
    const pending = state.pending;
    markWorkerBroken();
    if (pending && pending.id === state.activeReq) {
      runFallback(pending.type, pending.payload, pending.id);
    }
  }

  function requestWorker(type, payload) {
    const id = ++state.reqSeq;
    state.activeReq = id;
    state.pending = { id: id, type: type, payload: payload };
    if (state.worker) {
      try {
        state.worker.postMessage(Object.assign({ id: id, type: type }, payload));
        return id;
      } catch (error) {
        markWorkerBroken();
      }
    }
    runFallback(type, payload, id);
    return id;
  }

  function runFallback(type, payload, id) {
    window.setTimeout(function () {
      if (id !== state.activeReq) return;
      try {
        const board = Uint8Array.from(payload.board);
        let result;
        if (type === 'move') {
          result = Go.chooseMove(
            board,
            payload.turn,
            payload.koPoint,
            payload.passes,
            payload.lastMove,
            payload.moveNumber,
            payload.rank
          );
        } else if (type === 'train-move' || type === 'selfplay-move' || type === 'teaching-move') {
          result = Learner.chooseMove(
            board,
            payload.turn,
            payload.koPoint,
            payload.passes,
            payload.lastMove,
            payload.moveNumber,
            payload.profile
          );
        } else {
          result = Go.recommend(
            board,
            payload.turn,
            payload.koPoint,
            payload.passes,
            payload.lastMove,
            payload.moveNumber
          );
        }
        handleWorkerMessage({ data: { id: id, type: type, result: result } });
      } catch (error) {
        handleWorkerMessage({
          data: { id: id, type: 'error', message: (error && error.message) || String(error) },
        });
      }
    }, 70);
  }

  function cancelActive() {
    if (state.katagoAbort) {
      try { state.katagoAbort.abort(); } catch (error) {}
      state.katagoAbort = null;
    }
    state.katagoToken++;
    if (state.activeReq) {
      state.activeReq = 0;
      state.pending = null;
    }
    if (state.worker) {
      try {
        state.worker.terminate();
      } catch (error) {}
      state.worker = createWorker();
    }
    state.thinking = false;
    state.hintLoading = false;
  }

  function handleWorkerMessage(event) {
    const data = event.data || {};
    if (data.id !== state.activeReq) return;
    state.activeReq = 0;
    state.pending = null;

    if (data.type === 'error') {
      onEngineError(data.message);
      return;
    }
    if (data.type === 'move') {
      applyAIResult(data.result || { move: -1 });
      return;
    }
    if (data.type === 'train-move') {
      applyTrainingAIResult(data.result || { move: -1 });
      return;
    }
    if (data.type === 'selfplay-move') {
      applySelfPlayResult(data.result || { move: -1 });
      return;
    }
    if (data.type === 'teaching-move') {
      applyTeachingResult(data.result || { move: -1 });
      return;
    }
    if (data.type === 'recommend') {
      applyRecommendation(data.result || {});
    }
  }

  function gamePayload() {
    const g = state.game;
    return {
      board: Array.from(g.board),
      turn: g.turn,
      koPoint: g.koPoint,
      passes: g.passes,
      lastMove: g.lastMove,
      moveNumber: g.moveNumber,
    };
  }

  function kataGoHistory() {
    return state.game.history.map(function (h) {
      return {
        color: h.turn === HUMAN ? 'B' : 'W',
        move: h.move < 0 ? 'pass' : coordName(h.move),
      };
    });
  }

  async function requestKataGoMove() {
    const g = state.game;
    const token = ++state.katagoToken;
    const controller = new AbortController();
    state.katagoAbort = controller;
    let timedOut = false;
    const timer = window.setTimeout(function () {
      timedOut = true;
      controller.abort();
    }, 45000);
    const visits = state.teaching ? state.teachingVisits : danVisits(state.level);
    try {
      const response = await fetch(KATAGO_API + '/api/katago/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          size: g.size,
          komi: g.komi,
          history: kataGoHistory(),
          handicap: state.handicapPoints.map(function (index) { return coordName(index); }),
          visits: visits,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      const data = await response.json();
      if (token !== state.katagoToken) return;
      state.katagoAbort = null;
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'KataGo 没有返回着法');
      }
      applyKataGoResult(data);
    } catch (error) {
      window.clearTimeout(timer);
      if (error && error.name === 'AbortError') {
        if (!timedOut) return;
        if (token !== state.katagoToken) return;
        state.katagoAbort = null;
        state.thinking = false;
        if (state.teaching) {
          stopTeaching(true);
          render();
          toast('KataGo 超过 45 秒没应手，指导棋暂停了');
        } else {
          state.katago.ready = false;
          toast('KataGo 超时，已切回 1 级本地 AI');
          state.level = 24;
          writeStorage('yiyu.level', state.level);
          render();
          if (state.game.turn === AI && state.game.phase === 'playing') requestAIMove();
        }
        return;
      }
      if (token !== state.katagoToken) return;
      if (state.teaching) {
        state.katagoAbort = null;
        state.thinking = false;
        stopTeaching(true);
        render();
        toast('KataGo 指导棋中断了 · 检查本地服务');
        return;
      }
      state.katagoAbort = null;
      state.thinking = false;
      state.katago.ready = false;
      state.katago.error = (error && error.message) || 'KataGo 连接失败';
      toast('KataGo 没接上，已切回 1 级本地 AI');
      state.level = 24;
      writeStorage('yiyu.level', state.level);
      render();
      if (state.game.turn === AI && state.game.phase === 'playing') requestAIMove();
    }
  }

  function applyKataGoResult(result) {
    if (state.game.turn !== AI || state.game.phase !== 'playing') {
      state.thinking = false;
      render();
      return;
    }
    state.thinking = false;
    const g = state.game;
    if (state.teaching && (!result.move || String(result.move).toLowerCase() === 'pass') && g.history.length < g.geo.n - 10) {
      stopTeaching(true);
      render();
      toast('KataGo 失步了，指导棋已暂停；再点一次指导棋重开');
      return;
    }
    let move = -1;
    if (result.move && String(result.move).toLowerCase() !== 'pass') {
      move = Go.indexFromCoord(result.move, g.size);
      if (move < 0 || !g.isLegal(move)) {
        const legal = g.legalMoves();
        move = legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1;
      }
    }
    const play = g.play(move);
    if (!play.ok) {
      const legal = g.legalMoves();
      g.play(legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1);
    }
    const finalMove = play.ok ? move : g.lastMove;
    state.anim = finalMove >= 0 ? { index: finalMove, color: AI, start: performance.now() } : null;
    state.lastAIStats = {
      move: finalMove,
      playouts: result.visits || 0,
      elapsed: result.elapsed || 0,
      katago: true,
    };
    state.recs = [];
    state.recStats = null;
    stoneSound(play.ok ? play.captured : 0);
    render();
    if (state.teaching) {
      if (g.phase === 'scoring') {
        stopTeaching(true);
        beginScoring();
        toast('指导棋进入数子 · 结束后请老师复盘');
      } else {
        scheduleTeaching(250);
      }
      return;
    }
    if (g.phase === 'scoring') beginScoring();
  }

  async function requestAIMove() {
    if (state.teaching) {
      requestTeachingMove();
      return;
    }
    if (state.game.turn !== AI || state.game.phase !== 'playing' || state.thinking) return;
    state.thinking = true;
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    render();

    if (state.training) {
      const payload = gamePayload();
      payload.profile = state.trainingProfile;
      requestWorker('train-move', payload);
      return;
    }

    if (isDanLevel()) {
      const ready = await ensureKataGo(20000);
      if (!state.thinking) return;
      if (!ready) {
        state.thinking = false;
        state.katago.ready = false;
        toast('KataGo 未启动，已切回 1 级本地 AI');
        state.level = 24;
        writeStorage('yiyu.level', state.level);
        render();
        requestAIMove();
        return;
      }
      requestKataGoMove();
      return;
    }

    const payload = gamePayload();
    payload.rank = kyuRank();
    requestWorker('move', payload);
  }

  function applyAIResult(result) {
    if (!state.thinking && state.game.turn !== AI) {
      render();
      return;
    }
    state.thinking = false;
    const g = state.game;
    if (g.phase !== 'playing' || g.turn !== AI) {
      render();
      return;
    }

    let move = result.move;
    if (move !== -1 && (move == null || !g.isLegal(move))) {
      const legal = g.legalMoves();
      move = legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1;
    }
    const play = g.play(move);
    if (!play.ok) {
      const legal = g.legalMoves();
      g.play(legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1);
    }

    const finalMove = play.ok ? move : g.lastMove;
    state.anim = finalMove >= 0 ? { index: finalMove, color: AI, start: performance.now() } : null;
    state.lastAIStats = {
      move: finalMove,
      playouts: result.playouts || 0,
      elapsed: result.elapsed || 0,
      winRate: result.winRate,
      opening: !!result.opening,
    };
    state.recs = [];
    state.recStats = null;
    stoneSound(play.ok ? play.captured : 0);
    render();

    if (g.phase === 'scoring') beginScoring();
  }

  function applyTrainingAIResult(result) {
    if (!state.thinking && state.game.turn !== AI) {
      render();
      return;
    }
    state.thinking = false;
    const g = state.game;
    if (g.phase !== 'playing' || g.turn !== AI) {
      render();
      return;
    }

    let move = result.move;
    if (move !== -1 && (move == null || !g.isLegal(move))) {
      const legal = g.legalMoves();
      move = legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1;
    }
    const play = g.play(move);
    if (!play.ok) {
      const legal = g.legalMoves();
      g.play(legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1);
    }
    const finalMove = play.ok ? move : g.lastMove;
    state.anim = finalMove >= 0 ? { index: finalMove, color: AI, start: performance.now() } : null;
    if (play.ok && finalMove >= 0 && result.features) {
      const record = {
        move: finalMove,
        moveNumber: g.moveNumber,
        features: result.features,
        featureAdvantage: result.featureAdvantage || {},
        quality: result.quality || 0.2,
      };
      state.trainingRecords.push(record);
      Learner.applyMoveFeedback(state.trainingProfile, record);
      saveTrainingProfile();
      state.lastTrainingMove = {
        move: finalMove,
        quality: result.quality,
        rank: estimatedRank(),
        searchRank: result.searchRank,
      };
    }
    state.lastAIStats = {
      move: finalMove,
      playouts: result.playouts || 0,
      elapsed: result.elapsed || 0,
      winRate: result.winRate,
      training: true,
      quality: result.quality,
      searchRank: result.searchRank,
    };
    state.recs = [];
    state.recStats = null;
    stoneSound(play.ok ? play.captured : 0);
    render();

    if (g.phase === 'scoring') beginScoring();
  }

  async function toggleTeacherMode() {
    if (!state.teacherMode) {
      const status = await fetchKataGoStatus();
      if (!status.ready) {
        toast('KataGo 老师没连上 · 先启动 katago_server.py');
        return;
      }
    }
    state.teacherMode = !state.teacherMode;
    writeStorage('yiyu.teacher', state.teacherMode ? 1 : 0);
    renderTraining();
    toast(state.teacherMode ? 'KataGo 老师已开 · 每盘结束后会批改' : 'KataGo 老师已关');
  }

  function teacherPositionsFromGame() {
    const g = state.game;
    const history = g.history;
    const teaching = state.teaching || isTeachingGame();
    const learnerColor = teaching ? HUMAN : AI;
    const learnerCode = teaching ? 'B' : 'W';
    const handicap = state.handicapPoints.map(function (index) { return coordName(index); });
    const records = teaching ? state.teachingRecords : state.trainingRecords;
    const byMove = new Map();
    for (let r = 0; r < records.length; r++) {
      if (records[r] && records[r].move >= 0) byMove.set(records[r].move, records[r]);
    }

    const movesByLearner = [];
    for (let i = 0; i < history.length; i++) {
      if (history[i].turn === learnerColor && history[i].move >= 0) movesByLearner.push(i);
    }
    if (!movesByLearner.length) return [];

    const scored = movesByLearner.map(function (i) {
      const h = history[i];
      const signals = Learner.positionSignals(h.board, learnerColor, g.size);
      const feature = Learner.featuresForMove(
        h.board, h.move, learnerColor, h.koPoint, h.lastMove, g.size
      );
      const record = byMove.get(h.move);
      let score = 0;
      const reasons = [];
      if (signals.ownAtari > 0) {
        score += 6;
        reasons.push('被叫吃');
      } else if (signals.ownLow > 0) {
        score += 3;
        reasons.push('弱棋');
      }
      if (signals.ownOneEye > 0) {
        score += 4;
        reasons.push('一只眼');
      }
      if (feature.life >= 0.99) {
        score += 4;
        reasons.push('做活');
      }
      if (feature.risk >= 0.5) {
        score += 5;
        reasons.push('自送单气');
      }
      if (feature.capture > 0) {
        score += 2;
        reasons.push('提子');
      }
      if (signals.oppAtari > 0) {
        score += 2;
        reasons.push('对方被叫吃');
      }
      if (record && Number(record.quality) < 0.35) {
        score += 1;
        reasons.push('低质量');
      }
      return { i: i, score: score, reasons: reasons };
    });

    const critical = scored.filter(function (x) { return x.score >= 4; });
    const picks = [];
    const max = 4;

    if (critical.length) {
      const top = critical.slice().sort(function (a, b) { return b.score - a.score; });
      for (let i = 0; i < top.length && picks.length < Math.min(3, max); i++) {
        picks.push(top[i].i);
      }
      // 再补一手普通棋，避免老师只看危险手。
      const normal = scored.filter(function (x) { return picks.indexOf(x.i) < 0 && x.score < 4; });
      if (normal.length && picks.length < max) {
        picks.push(normal[Math.floor((normal.length - 1) / 2)].i);
      }
      const rest = scored.filter(function (x) { return picks.indexOf(x.i) < 0; })
        .sort(function (a, b) { return b.score - a.score; });
      for (let i = 0; i < rest.length && picks.length < max; i++) picks.push(rest[i].i);
    } else {
      // 没有明显危险手时，保持原来的均匀取样。
      const count = Math.min(max, scored.length);
      for (let j = 0; j < count; j++) {
        const idx = scored[Math.round((j * (scored.length - 1)) / Math.max(1, count - 1))].i;
        if (picks.indexOf(idx) < 0) picks.push(idx);
      }
    }

    picks.sort(function (a, b) { return a - b; });
    return picks.map(function (i) {
      const h = history[i];
      const item = scored.filter(function (x) { return x.i === i; })[0];
      return {
        moves: history.slice(0, i).map(function (m) {
          return {
            color: m.turn === HUMAN ? 'B' : 'W',
            move: m.move < 0 ? 'pass' : coordName(m.move),
          };
        }),
        color: learnerCode,
        handicap: handicap,
        learnerColor: learnerColor,
        board: h.board,
        koPoint: h.koPoint,
        lastMove: h.lastMove,
        studentIndex: h.move,
        criticalScore: item ? item.score : 0,
        reasons: item ? item.reasons : [],
      };
    });
  }

  async function requestTeacherReview() {
    if (!state.training || !state.teacherMode || state.selfPlayDemo || state.teacherBusy) return;
    const gameRef = state.game;
    const gameHistoryLength = gameRef.history.length;
    const positions = teacherPositionsFromGame();
    if (!positions.length) {
      toast('这一盘没有可交给老师批改的棋');
      return;
    }
    state.teacherBusy = true;
    renderTraining();
    const token = ++state.teacherToken;
    try {
      const response = await fetch(KATAGO_API + '/api/katago/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          size: gameRef.size,
          komi: gameRef.komi,
          visits: 120,
          positions: positions.map(function (p) {
            return { moves: p.moves, color: p.color, handicap: p.handicap };
          }),
        }),
      });
      const data = await response.json();
      if (token !== state.teacherToken || gameRef !== state.game || gameRef.history.length !== gameHistoryLength || !state.training || !state.teacherMode) return;
      if (!response.ok || !data.ok) throw new Error(data.error || '老师复盘失败');
      const examples = [];
      const replies = data.positions || [];
      for (let i = 0; i < positions.length; i++) {
        const p = positions[i];
        const best = replies[i] && replies[i].best;
        const teacherIndex = best ? Go.indexFromCoord(best, gameRef.size) : -1;
        if (teacherIndex < 0 || teacherIndex >= gameRef.geo.n) continue;
        examples.push({
          studentFeatures: Learner.featuresForMove(
            p.board, p.studentIndex, p.learnerColor, p.koPoint, p.lastMove, gameRef.size
          ),
          teacherFeatures: Learner.featuresForMove(
            p.board, teacherIndex, p.learnerColor, p.koPoint, p.lastMove, gameRef.size
          ),
          same: teacherIndex === p.studentIndex,
          critical: Number(p.criticalScore) >= 4,
        });
      }
      if (!examples.length) throw new Error('老师没有给出可用的着法');
      Learner.teacherReview(state.trainingProfile, examples);
      saveTrainingProfile();
      state.lastTeacherReview = {
        examples: examples.length,
        same: examples.filter(function (e) { return e.same; }).length,
        critical: examples.filter(function (e) { return e.critical; }).length,
        at: Date.now(),
      };
      render();
      toast(
        'KataGo 老师批改了 ' + examples.length + ' 手' +
        (state.lastTeacherReview.critical ? ' · 其中 ' + state.lastTeacherReview.critical + ' 手关键手' : '') +
        (state.lastTeacherReview.same ? ' · 其中 ' + state.lastTeacherReview.same + ' 手同选' : '') +
        ' · 小隅的偏好已调整'
      );
    } catch (error) {
      if (token === state.teacherToken) {
        toast('KataGo 老师没批改成功 · 检查本地服务');
      }
    } finally {
      if (token === state.teacherToken) {
        state.teacherBusy = false;
        renderTraining();
      }
    }
  }

  function getTeachingHandicap(size) {
    const teaching = state.trainingProfile && state.trainingProfile.teaching;
    const value = teaching && teaching.handicap ? Number(teaching.handicap[size]) : 4;
    return Math.max(2, Math.min(5, Math.floor(Number(value) || 4)));
  }

  function getTeachingVisits(size) {
    const config = TEACHING_CONFIG[size] || TEACHING_CONFIG[9];
    const teaching = state.trainingProfile && state.trainingProfile.teaching;
    const value = teaching && teaching.visits ? Number(teaching.visits[size]) : config.visits;
    return Math.max(30, Math.min(config.visits, Math.floor(Number(value) || config.visits)));
  }

  function handicapPointsFor(size, count) {
    const config = TEACHING_CONFIG[size] || TEACHING_CONFIG[9];
    const n = Math.max(2, Math.min(5, Math.floor(Number(count) || 4)));
    return config.stones.slice(0, n).map(function (point) {
      return Go.indexFromCoord(point, size);
    }).filter(function (index) { return index >= 0; });
  }

  function adjustTeachingHandicap(result, stones) {
    const size = state.game.size;
    const profile = state.trainingProfile;
    if (!profile.teaching) {
      profile.teaching = { handicap: {}, lastDirection: {} };
    }
    profile.teaching.handicap = profile.teaching.handicap || {};
    profile.teaching.lastDirection = profile.teaching.lastDirection || {};
    const diff = (result.blackTotal || 0) - (result.whiteTotal || 0);
    const direction = diff <= -20 ? 1 : diff >= 10 ? -1 : 0;
    if (!direction) {
      profile.teaching.lastDirection[size] = 0;
      return { changed: false, next: stones, direction: 0 };
    }
    if (Number(profile.teaching.lastDirection[size]) === direction) {
      const next = Math.max(2, Math.min(5, stones + direction));
      if (next !== stones) {
        profile.teaching.handicap[size] = next;
        profile.teaching.lastDirection[size] = 0;
        const config = TEACHING_CONFIG[size] || TEACHING_CONFIG[9];
        profile.teaching.visits = profile.teaching.visits || {};
        profile.teaching.visits[size] = config.visits;
        return { changed: true, next: next, direction: direction, visits: config.visits };
      }
      // 已经最多 5 子还输：下一档降低 KataGo 的搜索量。
      if (direction === 1 && stones >= 5) {
        const config = TEACHING_CONFIG[size] || TEACHING_CONFIG[9];
        const current = getTeachingVisits(size);
        const nextVisits = Math.max(30, current - 20);
        profile.teaching.visits = profile.teaching.visits || {};
        profile.teaching.visits[size] = nextVisits;
        profile.teaching.lastDirection[size] = 0;
        return { changed: nextVisits !== current, next: stones, direction: direction, visits: nextVisits };
      }
      profile.teaching.lastDirection[size] = 0;
      return { changed: false, next: stones, direction: direction, visits: getTeachingVisits(size) };
    }
    profile.teaching.lastDirection[size] = direction;
    return { changed: false, next: stones, direction: direction };
  }

  function stopTeaching(silent) {
    if (!state.teaching && !state.teachingThinking && !state.teachingTimer) return;
    state.teaching = false;
    state.teachingThinking = false;
    window.clearTimeout(state.teachingTimer);
    state.teachingTimer = 0;
    cancelActive();
    if (!silent) {
      state.teachingDemo = false;
      render();
      toast('指导棋已停止');
      if (state.training && state.game.turn === AI && state.game.phase === 'playing') requestAIMove();
    }
  }

  function scheduleTeaching(delay) {
    if (!state.teaching) return;
    window.clearTimeout(state.teachingTimer);
    state.teachingTimer = window.setTimeout(function () {
      if (!state.teaching) return;
      requestTeachingMove();
    }, delay == null ? 300 : delay);
  }

  async function requestTeachingMove() {
    if (!state.teaching || state.game.phase !== 'playing' || state.thinking || state.teachingThinking) return;
    if (state.game.turn === AI) {
      state.thinking = true;
      render();
      const ready = await ensureKataGo(20000);
      if (!state.teaching) return;
      if (!ready) {
        state.thinking = false;
        stopTeaching(true);
        render();
        toast('KataGo 没接上，指导棋停了');
        return;
      }
      requestKataGoMove();
      return;
    }
    state.teachingThinking = true;
    const payload = gamePayload();
    payload.profile = state.trainingProfile;
    requestWorker('teaching-move', payload);
    render();
  }

  function applyTeachingResult(result) {
    state.teachingThinking = false;
    if (!state.teaching || state.game.phase !== 'playing') {
      render();
      return;
    }
    const g = state.game;
    let move = result.move;
    if (move !== -1 && (move == null || !g.isLegal(move))) {
      const legal = g.legalMoves();
      move = legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1;
    }
    const play = g.play(move);
    if (!play.ok) {
      const legal = g.legalMoves();
      g.play(legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1);
    }
    const finalMove = play.ok ? move : g.lastMove;
    state.anim = finalMove >= 0 ? { index: finalMove, color: HUMAN, start: performance.now() } : null;
    if (play.ok && finalMove >= 0 && result.features) {
      state.teachingRecords.push({
        move: finalMove,
        moveNumber: g.moveNumber,
        features: result.features,
        featureAdvantage: result.featureAdvantage || {},
        quality: result.quality || 0.2,
      });
    }
    stoneSound(play.ok ? play.captured : 0);
    render();
    if (g.phase === 'scoring') {
      stopTeaching(true);
      beginScoring();
      toast('指导棋进入数子 · 结束后请老师复盘');
      return;
    }
    scheduleTeaching(220);
  }

  async function requestTeaching() {
    if (state.teaching) {
      stopTeaching();
      return;
    }
    if (state.selfPlay) stopSelfPlay(true);
    if (!state.training) {
      toast('先点「训练小隅」再上指导棋');
      return;
    }
    const status = await fetchKataGoStatus();
    if (!status.ready) {
      toast('KataGo 老师没连上 · 先启动本地服务');
      return;
    }
    if (state.game.history.length || state.game.phase !== 'playing') {
      state.pendingTeaching = true;
      state.pendingSize = 0;
      state.pendingTraining = null;
      state.pendingSelfPlay = false;
      els.newTitle.textContent = '让 KataGo 指导一局？';
      els.newText.textContent = '小隅执黑、受让 ' + getTeachingHandicap(9) + ' 子，9 路，KataGo 白棋约 ' + getTeachingVisits(9) + ' 次搜索。当前棋谱会清空；下完会请老师复盘。';
      els.newConfirm.textContent = '开始指导棋';
      if (typeof els.newDialog.showModal === 'function') els.newDialog.showModal();
      return;
    }
    startTeachingNow();
  }

  function startTeachingNow(size) {
    size = TEACHING_CONFIG[size] ? size : 9;
    state.teachingSize = size;
    const config = TEACHING_CONFIG[size];
    const handicap = getTeachingHandicap(size);
    const points = handicapPointsFor(size, handicap);
    state.teacherMode = true;
    writeStorage('yiyu.teacher', 1);
    state.pendingTeaching = false;
    resetGame(size, true);
    state.teaching = true;
    state.teachingDemo = true;
    state.teachingThinking = false;
    state.teachingVisits = getTeachingVisits(size);
    state.teachingRecords = [];
    state.lastTeachingAdjust = null;
    state.handicapPoints = points;
    state.game.setupHandicap(points);
    state.game.komi = state.game.geo.komi;
    state.evalHistory = [];
    clearKataEvalQueue();
    render();
    toast('指导棋开始 · 小隅执黑受让 ' + points.length + ' 子 · KataGo 白棋');
    scheduleTeaching(300);
    window.setTimeout(function () {
      const panelScroll = document.querySelector('.panel-scroll');
      if (panelScroll && panelScroll.scrollHeight > panelScroll.clientHeight) panelScroll.scrollTop = 0;
      if (window.matchMedia && window.matchMedia('(max-width: 900px)').matches) {
        els.board.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }

  function stopSelfPlay(silent) {
    if (!state.selfPlay && !state.selfPlayThinking && !state.selfPlayTimer) return;
    const wasSparring = state.sparring;
    state.selfPlay = false;
    state.selfPlayThinking = false;
    state.sparring = false;
    state.sparringProfile = null;
    if (!state.sparringDemo) state.sparringBenchmark = false;
    window.clearTimeout(state.selfPlayTimer);
    state.selfPlayTimer = 0;
    cancelActive();
    if (!silent) {
      state.selfPlayDemo = false;
      if (wasSparring) state.sparringDemo = false;
      render();
      toast(wasSparring ? '对练已停止' : '自弈已停止');
    }
    if (state.training && state.game.turn === AI && state.game.phase === 'playing') {
      requestAIMove();
    }
  }

  function requestSelfPlayMove() {
    if (!state.selfPlay || state.game.phase !== 'playing' || state.selfPlayThinking) return;
    state.selfPlayThinking = true;
    const payload = gamePayload();
    payload.profile = (state.sparring && state.game.turn === AI && state.sparringProfile)
      ? state.sparringProfile
      : state.trainingProfile;
    requestWorker('selfplay-move', payload);
    render();
  }

  function scheduleSelfPlay(delay) {
    if (!state.selfPlay) return;
    window.clearTimeout(state.selfPlayTimer);
    state.selfPlayTimer = window.setTimeout(function () {
      if (!state.selfPlay) return;
      requestSelfPlayMove();
    }, delay == null ? 420 : delay);
  }

  function applySelfPlayResult(result) {
    state.selfPlayThinking = false;
    if (!state.selfPlay || state.game.phase !== 'playing') {
      render();
      return;
    }
    const g = state.game;
    const mover = g.turn;
    let move = result.move;
    if (move !== -1 && (move == null || !g.isLegal(move))) {
      const legal = g.legalMoves();
      move = legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1;
    }
    const play = g.play(move);
    if (!play.ok) {
      const legal = g.legalMoves();
      g.play(legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1);
    }
    const finalMove = play.ok ? move : g.lastMove;
    state.anim = finalMove >= 0 ? { index: finalMove, color: g.board[finalMove], start: performance.now() } : null;
    if (state.sparring && mover === HUMAN && play.ok && finalMove >= 0 && result.features) {
      state.sparringRecords.push({
        move: finalMove,
        moveNumber: g.moveNumber,
        features: result.features,
        featureAdvantage: result.featureAdvantage || {},
        quality: result.quality || 0.2,
      });
    }
    stoneSound(play.ok ? play.captured : 0);
    render();
    if (g.phase === 'scoring') {
      if (state.sparring) {
        state.sparringDemo = true;
        state.sparring = false;
        stopSelfPlay(true);
        render();
        toast('对练进入数子 · 确认后会更新当前版本');
        return;
      }
      stopSelfPlay(true);
      render();
      toast('自弈进入数子 · 这次不更新小隅的记忆');
      return;
    }
    scheduleSelfPlay(420);
  }

  function startSelfPlayNow() {
    cancelActive();
    state.selfPlay = true;
    state.selfPlayDemo = true;
    state.selfPlayThinking = false;
    state.pendingSelfPlay = false;
    resetGame(state.boardSize, true);
    state.selfPlay = true;
    state.selfPlayDemo = true;
    state.selfPlayThinking = false;
    render();
    toast('小隅开始自弈 · 观赏模式，不更新记忆');
    scheduleSelfPlay(300);
    window.setTimeout(function () {
      const panelScroll = document.querySelector('.panel-scroll');
      if (panelScroll && panelScroll.scrollHeight > panelScroll.clientHeight) panelScroll.scrollTop = 0;
      if (window.matchMedia && window.matchMedia('(max-width: 900px)').matches) {
        els.board.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }

  function requestSelfPlay() {
    if (state.teaching) stopTeaching(true);
    if (state.selfPlay) {
      stopSelfPlay();
      return;
    }
    if (!state.training) {
      toast('先点「训练小隅」再开始自弈');
      return;
    }
    if (state.game.history.length || state.game.phase !== 'playing') {
      state.pendingSelfPlay = true;
      state.pendingSize = 0;
      state.pendingTraining = null;
      els.newTitle.textContent = '看小隅自弈？';
      els.newText.textContent = '当前棋谱会清空，小隅会在空棋盘上左右互搏。自弈是观赏模式，不更新记忆。';
      els.newConfirm.textContent = '开始自弈';
      if (typeof els.newDialog.showModal === 'function') els.newDialog.showModal();
      return;
    }
    startSelfPlayNow();
  }

  function sparringSnapshot(profile) {
    return {
      version: profile.version || 0,
      rating: profile.rating,
      rank: profile.estimatedRank,
      searchRank: profile.searchRank,
      qualityEMA: profile.qualityEMA,
      weights: JSON.parse(JSON.stringify(profile.weights)),
      games: profile.games,
      wins: profile.wins,
      losses: profile.losses,
      at: Date.now(),
    };
  }

  function startSparringNow() {
    if (!state.training) {
      toast('先点「训练小隅」再开始对练');
      return;
    }
    if (state.teaching) stopTeaching(true);
    if (state.selfPlay) stopSelfPlay(true);
    const profile = state.trainingProfile;
    if (!profile.pool) profile.pool = [];
    if (!profile.pool.length) {
      profile.pool.push(sparringSnapshot(profile));
      saveTrainingProfile();
    }
    if (!profile.benchmark) {
      profile.benchmark = { baseline: null, games: 0, wins: 0, losses: 0, best: null, rollbacks: 0, lastRollbackAt: 0 };
    }
    if (!profile.benchmark.baseline) {
      const candidates = profile.pool.slice().sort(function (a, b) {
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      });
      profile.benchmark.baseline = candidates.length ? JSON.parse(JSON.stringify(candidates[0])) : sparringSnapshot(profile);
      saveTrainingProfile();
    }
    const nextOrdinal = (Number(profile.sparring && profile.sparring.games) || 0) + 1;
    const useBenchmark = nextOrdinal % 5 === 0 && !!profile.benchmark.baseline;
    const opponent = useBenchmark
      ? JSON.parse(JSON.stringify(profile.benchmark.baseline))
      : JSON.parse(JSON.stringify(profile.pool[profile.pool.length - 1]));
    state.sparringOpponentVersion = opponent.version || 0;
    state.lastSparringUpdate = null;
    state.sparring = true;
    state.sparringDemo = true;
    state.pendingSparring = false;
    resetGame(9, true);
    state.sparringProfile = Learner.normalizeProfile(opponent);
    state.sparringBenchmark = useBenchmark;
    state.sparringRecords = [];
    state.sparring = true;
    state.sparringDemo = true;
    state.selfPlay = true;
    state.selfPlayDemo = true;
    state.selfPlayThinking = false;
    render();
    toast('对练开始 · 当前版本执黑，v' + state.sparringOpponentVersion + ' 执白');
    scheduleSelfPlay(300);
    window.setTimeout(function () {
      const panelScroll = document.querySelector('.panel-scroll');
      if (panelScroll && panelScroll.scrollHeight > panelScroll.clientHeight) panelScroll.scrollTop = 0;
      if (window.matchMedia && window.matchMedia('(max-width: 900px)').matches) {
        els.board.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }

  function requestSparring() {
    if (state.sparring) {
      stopSelfPlay();
      return;
    }
    if (!state.training) {
      toast('先点「训练小隅」再开始对练');
      return;
    }
    if (state.game.history.length || state.game.phase !== 'playing') {
      state.pendingSparring = true;
      state.pendingSelfPlay = false;
      state.pendingTeaching = false;
      els.newTitle.textContent = '开始自己对练？';
      els.newText.textContent = '当前棋谱会清空。当前版本执黑，旧版本执白，自动下完。确认数子后，当前版本会学习，旧版本不会。';
      els.newConfirm.textContent = '开始对练';
      if (typeof els.newDialog.showModal === 'function') els.newDialog.showModal();
      return;
    }
    startSparringNow();
  }

  function reviewSparringGame(result) {
    if (!state.training || !state.sparringDemo) return null;
    state.profileBeforeReview = JSON.parse(JSON.stringify(state.trainingProfile));
    state.lastTrainingReview = null;
    const review = Learner.reviewGame(
      state.trainingProfile,
      state.sparringRecords,
      result,
      null,
      state.game.size,
      {
        learnerColor: Go.BLACK,
        kind: 'sparring',
        updateOpponent: false,
      }
    );
    const profile = review.profile;
    profile.sparring = profile.sparring || { games: 0, wins: 0, losses: 0 };
    profile.sparring.games += 1;
    profile.sparring.sinceGames = (profile.sparring.sinceGames || 0) + 1;
    if (review.won) {
      profile.sparring.wins += 1;
      profile.sparring.sinceWins = (profile.sparring.sinceWins || 0) + 1;
    } else {
      profile.sparring.losses += 1;
      profile.sparring.sinceLosses = (profile.sparring.sinceLosses || 0) + 1;
    }

    let benchmark = null;
    if (state.sparringBenchmark && profile.benchmark) {
      const b = profile.benchmark;
      b.games = (b.games || 0) + 1;
      if (review.won) b.wins = (b.wins || 0) + 1;
      else b.losses = (b.losses || 0) + 1;
      const rate = b.games ? b.wins / b.games : 0;
      const snapshot = sparringSnapshot(profile);
      snapshot.winRate = rate;
      if (!b.best && rate >= 0.5) {
        b.best = snapshot;
      } else if (b.best && rate > b.best.winRate + 0.05) {
        b.best = snapshot;
      } else if (b.games >= 5 && b.best && rate < b.best.winRate - 0.25) {
        profile.weights = JSON.parse(JSON.stringify(b.best.weights));
        profile.searchRank = b.best.searchRank;
        profile.rating = b.best.rating;
        profile.estimatedRank = Learner.rankForRating(profile.rating);
        b.rollbacks = (b.rollbacks || 0) + 1;
        b.lastRollbackAt = Date.now();
        review.afterRank = profile.estimatedRank;
        review.delta = review.beforeRank - profile.estimatedRank;
        benchmark = { rolledBack: true, bestVersion: b.best.version, rate: rate, bestRate: b.best.winRate };
        toast('基准胜率下降 · 已回滚到 v' + b.best.version);
      }
      if (!benchmark) benchmark = { rolledBack: false, bestVersion: b.best ? b.best.version : 0, rate: rate, bestRate: b.best ? b.best.winRate : rate };
    }

    let promoted = false;
    if (profile.sparring.sinceGames >= 5) {
      if ((profile.sparring.sinceWins || 0) >= (profile.sparring.sinceLosses || 0)) {
        profile.pool = profile.pool || [];
        profile.pool.push(sparringSnapshot(profile));
        if (profile.pool.length > 5) profile.pool.shift();
        promoted = true;
      }
      profile.sparring.sinceGames = 0;
      profile.sparring.sinceWins = 0;
      profile.sparring.sinceLosses = 0;
    }
    state.trainingProfile = profile;
    state.lastTrainingReview = review;
    state.lastSparringUpdate = {
      promoted: promoted,
      version: profile.version,
      opponentVersion: state.sparringOpponentVersion,
      poolSize: profile.pool ? profile.pool.length : 0,
      benchmark: benchmark,
    };
    saveTrainingProfile();
    return review;
  }

  function onEngineError(message) {
    if (state.selfPlay) {
      state.selfPlayThinking = false;
      if (state.sparring) state.sparringDemo = false;
      stopSelfPlay(true);
      render();
      toast(state.sparring ? '对练中断了，可以重新开始' : '自弈中断了，可以重新开始');
      if (window.console && message) console.warn('Self-play error:', message);
      return;
    }
    const wasThinking = state.thinking;
    state.thinking = false;
    state.hintLoading = false;
    const g = state.game;
    if (wasThinking && g.phase === 'playing' && g.turn === AI) {
      // 后台线程偶尔可能因为浏览器策略失败。别把玩家卡在 AI 回合里：
      // 用规则层随机挑一手，至少让棋局继续。
      const legal = g.legalMoves();
      const move = legal.length ? legal[Math.floor(Math.random() * legal.length)] : -1;
      const play = g.play(move);
      if (play.ok) {
        state.anim = move >= 0 ? { index: move, color: AI, start: performance.now() } : null;
        state.lastAIStats = { move: move, playouts: 0, elapsed: 0 };
        stoneSound(play.captured);
        render();
        if (g.phase === 'scoring') beginScoring();
      } else {
        render();
      }
      toast('引擎计算失败，' + aiLabel() + '随手应了一手');
    } else {
      render();
      toast('推荐计算失败，可以再试一次');
    }
    if (window.console && message) console.warn('Engine error:', message);
  }

  /* ---------- 推荐 ---------- */

  function requestHint() {
    if (state.selfPlay || state.teaching) {
      toast(state.teaching ? '指导棋中 · 先停止再请求推荐' : '自弈中 · 先停止再请求推荐');
      return;
    }
    const g = state.game;
    if (g.phase !== 'playing' || g.turn !== HUMAN) {
      toast(g.phase === 'scoring' ? '已经进入数子，不需要推荐了' : '等' + aiLabel() + '落下这一手');
      return;
    }
    if (state.thinking || state.hintLoading) return;

    state.hintLoading = true;
    state.recs = [];
    state.recStats = null;
    requestWorker('recommend', gamePayload());
    render();
    window.setTimeout(function () {
      if (state.hintLoading) {
        els.advicePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 60);
  }

  function applyRecommendation(result) {
    if (!state.hintLoading) return;
    state.hintLoading = false;
    const all = (result.candidates || []).filter(function (c) {
      return c.move >= 0;
    });
    state.recs = all.slice(0, 3);
    state.recStats = {
      playouts: result.playouts || 0,
      elapsed: result.elapsed || 0,
    };
    render();
    if (state.recs.length) {
      hintSound();
      toast('已标出三个候选点，点棋盘上的标记可直接落子');
    } else {
      toast('这一手没有找到合适的候选，试试虚手或回退');
    }
  }

  function closeAdvice() {
    if (state.hintLoading) cancelActive();
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    render();
  }

  /* ---------- 落子 ---------- */

  function reasonText(reason) {
    switch (reason) {
      case 'occupied':
        return '这里已经有棋子了';
      case 'ko':
        return '劫争：不能立刻回提';
      case 'suicide':
        return '这一手会让自己没气';
      case 'superko':
        return '这个局面已经出现过';
      case 'turn':
        return '还没轮到你';
      case 'over':
        return '对局已经结束';
      default:
        return '这一手不能下';
    }
  }

  function playerMove(index) {
    if (state.tsumegoMode) {
      tsumegoPlayerMove(index);
      return;
    }
    if (state.reviewMode) {
      toast('复盘模式 · 用下方按钮翻手，或点「退出复盘」');
      return;
    }
    if (state.selfPlay || state.teaching) {
      toast(state.teaching ? '指导棋中 · 点「停止指导棋」再落子' : '自弈中 · 点「停止自弈」再落子');
      return;
    }
    const g = state.game;
    if (g.phase === 'scoring') {
      toggleDead(index);
      return;
    }
    if (g.phase === 'over') {
      toast('对局已经结束，可以回退复盘或新开一局');
      return;
    }
    if (state.thinking) {
      toast('等' + aiLabel() + '落下这一手');
      return;
    }
    if (g.turn !== HUMAN) return;

    if (state.hintLoading) cancelActive();
    state.recs = [];
    state.recStats = null;
    const play = g.play(index);
    if (!play.ok) {
      toast(reasonText(play.reason));
      return;
    }
    state.anim = { index: index, color: HUMAN, start: performance.now() };
    stoneSound(play.captured);
    render();

    if (g.phase === 'scoring') {
      beginScoring();
    } else if (g.turn === AI) {
      requestAIMove();
    }
  }

  function playerPass() {
    if (state.tsumegoMode) {
      toast('死活题不能用虚手');
      return;
    }
    if (state.reviewMode) {
      toast('复盘模式不能落子');
      return;
    }
    if (state.selfPlay || state.teaching) {
      toast(state.teaching ? '指导棋中 · 点「停止指导棋」再操作' : '自弈中 · 点「停止自弈」再操作');
      return;
    }
    const g = state.game;
    if (g.phase !== 'playing' || g.turn !== HUMAN || state.thinking) {
      toast(g.phase === 'scoring' ? '正在数子' : '等' + aiLabel() + '落下这一手');
      return;
    }
    if (state.hintLoading) cancelActive();
    state.recs = [];
    state.recStats = null;
    const play = g.play(-1);
    if (!play.ok) {
      toast(reasonText(play.reason));
      return;
    }
    passSound();
    state.anim = null;
    render();
    toast('你选择了虚手');
    if (g.phase === 'scoring') beginScoring();
    else requestAIMove();
  }

  function beginScoring() {
    const g = state.game;
    if (g.phase !== 'scoring') return;
    state.thinking = false;
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    state.anim = null;
    state.activeReq = 0;
    g.dead.clear();
    render();
    toast('双方连续虚手，进入数子');
    window.setTimeout(function () {
      if (g.phase === 'scoring') els.scoringCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  }

  function toggleDead(index) {
    const g = state.game;
    if (g.phase !== 'scoring') return;
    if (index < 0 || g.board[index] === Go.EMPTY) {
      toast('点棋盘上的死子棋块，把它标掉');
      return;
    }
    const group = g.group(index);
    const wasDead = g.dead.has(index);
    g.toggleDead(index);
    stoneSound(0);
    render();
    toast(wasDead ? '已恢复这一块棋' : '已标记 ' + group.stones.length + ' 枚死子');
  }

  function reviewTrainingGame(result) {
    if (!state.training || state.selfPlayDemo || isTeachingGame()) return null;
    state.profileBeforeReview = JSON.parse(JSON.stringify(state.trainingProfile));
    state.lastTrainingReview = null;
    state.lastTrainingMove = null;
    const playerStats = Learner.analyzePlayerMoves(state.game.history, state.game.size, Go.BLACK);
    const review = Learner.reviewGame(
      state.trainingProfile,
      state.trainingRecords,
      result,
      playerStats,
      state.game.size
    );
    state.trainingProfile = review.profile;
    state.lastTrainingReview = review;
    saveTrainingProfile();
    return review;
  }

  function reviewTeachingGame(result) {
    if (!state.training || !isTeachingGame()) return null;
    const stones = state.handicapPoints.length;
    state.profileBeforeReview = JSON.parse(JSON.stringify(state.trainingProfile));
    state.lastTrainingReview = null;
    const review = Learner.reviewGame(
      state.trainingProfile,
      state.teachingRecords,
      result,
      null,
      state.game.size,
      {
        learnerColor: Go.BLACK,
        kind: 'teaching',
        handicap: stones,
        updateOpponent: false,
      }
    );
    state.trainingProfile = review.profile;
    state.lastTeachingAdjust = adjustTeachingHandicap(result, stones);
    state.lastTrainingReview = review;
    saveTrainingProfile();
    return review;
  }

  function sgfEscape(text) {
    return String(text || '').replace(/\\/g, '\\\\').replace(/\]/g, '\\]');
  }

  function sgfCoord(index, size) {
    if (index < 0) return '';
    const x = index % size;
    const y = Math.floor(index / size);
    return String.fromCharCode(97 + x) + String.fromCharCode(97 + y);
  }

  function buildSGF() {
    const g = state.game;
    const result = state.lastResult;
    const training = state.training;
    const name = training ? 'xiaoyu-training' : 'yiyu-game';
    const today = new Date();
    const date = today.getFullYear() + '-' +
      String(today.getMonth() + 1).padStart(2, '0') + '-' +
      String(today.getDate()).padStart(2, '0');
    let out = '(;GM[1]FF[4]CA[UTF-8]AP[Yiyu:1.0]RU[Chinese]SZ[' + g.size + ']KM[' + g.komi + ']';
    out += 'DT[' + date + ']GN[' + sgfEscape(name) + ']';
    out += 'PB[你]PW[' + sgfEscape(aiLabel()) + ']';
    if (state.handicapPoints.length) {
      out += 'HA[' + state.handicapPoints.length + ']';
      for (let i = 0; i < state.handicapPoints.length; i++) {
        out += 'AB[' + sgfCoord(state.handicapPoints[i], g.size) + ']';
      }
    }
    if (result) {
      const winner = result.winner === HUMAN ? 'B' : 'W';
      const margin = Math.abs(result.blackTotal - result.whiteTotal).toFixed(1);
      out += 'RE[' + winner + '+' + margin + ']';
    }
    for (let i = 0; i < g.history.length; i++) {
      const h = g.history[i];
      out += ';' + (h.turn === HUMAN ? 'B' : 'W') + '[' +
        (h.move < 0 ? '' : sgfCoord(h.move, g.size)) + ']';
    }
    return out + ')';
  }

  function kifuMeta() {
    const g = state.game;
    const profile = state.trainingProfile;
    return {
      savedAt: new Date().toISOString(),
      size: g.size,
      komi: g.komi,
      handicap: state.handicapPoints.map(function (index) { return coordName(index); }),
      level: state.level,
      mode: state.sparring || state.sparringDemo ? 'sparring' : (state.teaching || isTeachingGame()) ? 'teaching' : state.training ? 'training' : isDanLevel() ? 'katago' : 'local',
      result: state.lastResult ? {
        winner: state.lastResult.winner === HUMAN ? 'B' : 'W',
        blackTotal: state.lastResult.blackTotal,
        whiteTotal: state.lastResult.whiteTotal,
      } : null,
      learner: profile ? {
        games: profile.games,
        wins: profile.wins,
        losses: profile.losses,
        rating: profile.rating,
        estimatedRank: profile.estimatedRank,
        searchRank: profile.searchRank,
        version: profile.version,
        replayCount: profile.replay ? profile.replay.length : 0,
        recent: profile.recent,
        weights: profile.weights,
        teacher: profile.teacher,
        teaching: profile.teaching,
        pool: profile.pool,
        sparring: profile.sparring,
        benchmark: profile.benchmark,
      } : null,
    };
  }

  function sgfPoint(value, size) {
    if (!value || value === 'tt') return -1;
    if (value.length < 2) return -1;
    const x = value.charCodeAt(0) - 97;
    const y = value.charCodeAt(1) - 97;
    if (x < 0 || y < 0 || x >= size || y >= size) return -1;
    return y * size + x;
  }

  function parseSGF(text) {
    let pos = 0;
    const src = String(text || '').replace(/^\uFEFF/, '');
    function skip() {
      while (pos < src.length && /\s/.test(src[pos])) pos++;
    }
    function value() {
      if (src[pos] !== '[') throw new Error('SGF 属性缺少 [');
      pos++;
      let out = '';
      while (pos < src.length) {
        const ch = src[pos++];
        if (ch === '\\') {
          if (pos < src.length) out += src[pos++];
        } else if (ch === ']') {
          return out;
        } else {
          out += ch;
        }
      }
      throw new Error('SGF 属性没有闭合');
    }
    function node() {
      const props = {};
      skip();
      while (pos < src.length && /[A-Za-z]/.test(src[pos])) {
        const idMatch = /^[A-Za-z]+/.exec(src.slice(pos));
        const id = idMatch ? idMatch[0] : src[pos++];
        pos += id.length;
        const values = [];
        skip();
        while (src[pos] === '[') {
          values.push(value());
          skip();
        }
        props[id] = values;
      }
      return props;
    }
    function tree() {
      skip();
      if (src[pos] !== '(') throw new Error('SGF 必须以 ( 开始');
      pos++;
      skip();
      const nodes = [];
      while (src[pos] === ';') {
        pos++;
        nodes.push(node());
        skip();
      }
      let first = null;
      while (src[pos] === '(') {
        const sub = tree();
        if (!first) first = sub;
        skip();
      }
      if (src[pos] !== ')') throw new Error('SGF 括号没有闭合');
      pos++;
      return { nodes: nodes, first: first };
    }
    function flatten(t) {
      let list = t.nodes.slice();
      if (t.first) list = list.concat(flatten(t.first));
      return list;
    }
    const root = tree();
    const nodes = flatten(root);
    if (!nodes.length) throw new Error('SGF 里没有节点');
    const head = nodes[0];
    const sizeValue = (head.SZ && head.SZ[0]) || '19';
    const size = Number(String(sizeValue).split(':')[0]);
    if (size !== 9 && size !== 13 && size !== 19) throw new Error('只支持 9 / 13 / 19 路 SGF');
    const defaultKomi = size === 19 ? 7.5 : 6.5;
    const komiValue = head.KM && head.KM[0];
    const komi = Number.isFinite(Number(komiValue)) ? Number(komiValue) : defaultKomi;
    const blackSetup = [];
    const whiteSetup = [];
    const moves = [];
    for (const n of nodes) {
      (n.AB || []).forEach(function (v) {
        const index = sgfPoint(v, size);
        if (index >= 0) blackSetup.push(index);
      });
      (n.AW || []).forEach(function (v) {
        const index = sgfPoint(v, size);
        if (index >= 0) whiteSetup.push(index);
      });
      const color = n.B ? 'B' : n.W ? 'W' : '';
      if (color) {
        const raw = (n.B || n.W || [''])[0];
        moves.push({
          color: color,
          index: sgfPoint(raw, size),
          pass: !raw || raw === 'tt' || sgfPoint(raw, size) < 0,
          comment: (n.C && n.C[0]) || '',
        });
      }
    }
    let startTurn = (head.PL && head.PL[0] === 'W') ? 'W' : 'B';
    if (moves.length) startTurn = moves[0].color;
    return {
      size: size,
      komi: komi,
      startTurn: startTurn,
      setupBlack: blackSetup,
      setupWhite: whiteSetup,
      moves: moves,
      name: (head.GN && head.GN[0]) || '',
      blackName: (head.PB && head.PB[0]) || '',
      whiteName: (head.PW && head.PW[0]) || '',
      result: (head.RE && head.RE[0]) || '',
      date: (head.DT && head.DT[0]) || '',
      comment: (head.C && head.C[0]) || '',
    };
  }

  function makeKifuId() {
    return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function addKifuToLibrary(sgf, name, parsed) {
    if (!Array.isArray(state.kifuLibrary)) state.kifuLibrary = [];
    const p = parsed || parseSGF(sgf);
    const record = {
      id: makeKifuId(),
      name: String(name || p.name || '未命名棋谱').replace(/\.sgf$/i, ''),
      sgf: String(sgf),
      size: p.size,
      komi: p.komi,
      moves: p.moves.length,
      result: p.result || '',
      blackName: p.blackName || '',
      whiteName: p.whiteName || '',
      importedAt: new Date().toISOString(),
    };
    state.kifuLibrary.unshift(record);
    state.kifuLibrary = state.kifuLibrary.slice(0, 40);
    writeJSON('yiyu.kifuLibrary', state.kifuLibrary);
    renderKifuLibrary();
    return record;
  }

  function renderKifuLibrary() {
    if (!els.kifuList) return;
    const list = Array.isArray(state.kifuLibrary) ? state.kifuLibrary : [];
    if (!list.length) {
      els.kifuList.replaceChildren();
      if (els.kifuEmpty) els.kifuEmpty.hidden = false;
      return;
    }
    if (els.kifuEmpty) els.kifuEmpty.hidden = true;
    const rows = list.map(function (record) {
      const row = document.createElement('div');
      row.className = 'kifu-row';
      row.dataset.id = record.id;
      const main = document.createElement('div');
      main.className = 'kifu-row-main';
      const title = document.createElement('strong');
      title.textContent = record.name || '未命名棋谱';
      const meta = document.createElement('small');
      meta.textContent = record.size + ' 路 · ' + record.moves + ' 手 · ' +
        (record.result ? record.result + ' · ' : '') +
        new Date(record.importedAt).toLocaleDateString();
      main.appendChild(title);
      main.appendChild(meta);
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'kifu-open';
      open.textContent = '复盘';
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'kifu-delete';
      del.textContent = '删除';
      row.appendChild(main);
      row.appendChild(open);
      row.appendChild(del);
      return row;
    });
    els.kifuList.replaceChildren.apply(els.kifuList, rows);
  }

  function openKifuDialog() {
    renderKifuLibrary();
    if (typeof els.kifuDialog.showModal === 'function') els.kifuDialog.showModal();
  }

  function loadKifuRecord(record) {
    if (!record) return;
    let parsed;
    try {
      parsed = parseSGF(record.sgf);
    } catch (error) {
      toast('棋谱解析失败：' + error.message);
      return;
    }
    closeDialog(els.kifuDialog);
    enterReview(record, parsed);
  }

  function enterReview(record, parsed) {
    if (state.tsumegoMode) exitTsumego();
    closeAdvice();
    if (!state.reviewMode) state.reviewReturn = state.game.clone();
    if (state.selfPlay) stopSelfPlay(true);
    if (state.teaching) stopTeaching(true);
    cancelActive();
    state.training = false;
    state.reviewMode = true;
    state.reviewRecord = record;
    state.reviewParsed = parsed;
    state.reviewTotal = parsed.moves.length;
    state.reviewIndex = 0;
    applyReviewGame(0);
  }

  function applyReviewGame(index) {
    if (!state.reviewParsed) return;
    const p = state.reviewParsed;
    const target = Math.max(0, Math.min(state.reviewTotal, Number(index) || 0));
    const g = new Go.Game(p.size);
    g.komi = p.komi;
    if (p.setupBlack.length || p.setupWhite.length) {
      g.setupPosition(p.setupBlack, p.setupWhite, p.startTurn === 'W' ? Go.WHITE : Go.BLACK);
    } else {
      g.turn = p.startTurn === 'W' ? Go.WHITE : Go.BLACK;
    }
    for (let i = 0; i < target; i++) {
      const move = p.moves[i];
      const result = g.play(move.pass ? -1 : move.index, move.color === 'B' ? Go.BLACK : Go.WHITE);
      if (!result.ok) break;
    }
    const oldSize = state.boardSize;
    state.game = g;
    state.boardSize = g.size;
    state.reviewIndex = target;
    state.handicapPoints = [];
    state.lastResult = null;
    state.thinking = false;
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    state.anim = null;
    state.hover = -1;
    state.evalHistory = [];
    clearKataEvalQueue();
    hideWinrateHover(true);
    if (oldSize !== g.size) buildIntersections();
    render();
    window.requestAnimationFrame(measureBoard);
  }

  function goToReview(index) {
    if (!state.reviewMode) return;
    applyReviewGame(index);
  }

  function exitReview() {
    if (!state.reviewMode) return;
    const backup = state.reviewReturn;
    state.reviewMode = false;
    state.reviewRecord = null;
    state.reviewParsed = null;
    state.reviewTotal = 0;
    state.reviewIndex = 0;
    state.reviewReturn = null;
    if (backup) {
      state.game = backup;
      state.boardSize = backup.size;
      buildIntersections();
      state.evalHistory = [];
      clearKataEvalQueue();
      hideWinrateHover(true);
      render();
      window.requestAnimationFrame(measureBoard);
      toast('已退出复盘');
    } else {
      resetGame(state.boardSize, true);
    }
  }

  function renderReviewBar() {
    if (!els.reviewBar) return;
    els.reviewBar.hidden = !state.reviewMode;
    if (!state.reviewMode) return;
    els.reviewCounter.textContent = state.reviewIndex + ' / ' + state.reviewTotal;
    els.reviewTitle.textContent = state.reviewRecord ? state.reviewRecord.name : '复盘';
    const score = state.game.score();
    const diff = score.blackTotal - score.whiteTotal;
    const win = estimateWinrate(score, state.game.size, Go.emptyCount(state.game.board), state.reviewIndex);
    els.reviewEval.textContent = '目差 ' + (diff >= 0 ? '+' : '') + diff.toFixed(1) +
      ' · 黑胜率 ' + Math.round(win * 100) + '% · 本地估算';
    els.reviewFirst.disabled = state.reviewIndex <= 0;
    els.reviewPrev.disabled = state.reviewIndex <= 0;
    els.reviewNext.disabled = state.reviewIndex >= state.reviewTotal;
    els.reviewLast.disabled = state.reviewIndex >= state.reviewTotal;
  }

  const TSUMEGO_SIZE = 19;
  const TSUMEGO_PUZZLES = [
    {
      id: 'capture-two',
      difficulty: '入门',
      theme: '提子',
      title: '白先 · 提掉黑两子',
      goal: '提掉 D4、E4 的黑两子',
      player: 'W',
      black: ['D4', 'E4'],
      white: ['D3', 'E3', 'D5', 'E5', 'C4'],
      tree: { player: 'F4', reply: '', next: null },
      wrongReply: 'F4',
      goalType: 'capture',
      targets: ['D4', 'E4'],
    },
    {
      id: 'capture-three',
      difficulty: '入门',
      theme: '提子',
      title: '黑先 · 提掉白三子',
      goal: '提掉 C4、D4、E4 的白三子',
      player: 'B',
      black: ['C3', 'D3', 'E3', 'C5', 'D5', 'E5', 'B4'],
      white: ['C4', 'D4', 'E4'],
      tree: { player: 'F4', reply: '', next: null },
      wrongReply: 'F4',
      goalType: 'capture',
      targets: ['C4', 'D4', 'E4'],
    },
    {
      id: 'capture-corner-four',
      difficulty: '入门',
      theme: '提子',
      title: '白先 · 提掉角上黑四子',
      goal: '提掉 A1、B1、A2、B2 的黑四子',
      player: 'W',
      black: ['A1', 'B1', 'A2', 'B2'],
      white: ['A3', 'B3', 'C1'],
      tree: { player: 'C2', reply: '', next: null },
      wrongReply: 'C2',
      goalType: 'capture',
      targets: ['A1', 'B1', 'A2', 'B2'],
    },
    {
      id: 'capture-double',
      difficulty: '入门',
      theme: '连续提子',
      title: '黑先 · 连续提两处白子',
      goal: '先提左边两子，再提右边两子',
      player: 'B',
      black: ['C3', 'D3', 'C5', 'D5', 'B4', 'C9', 'D9', 'C11', 'D11', 'B10'],
      white: ['C4', 'D4', 'C10', 'D10'],
      tree: {
        player: 'E4',
        reply: 'A1',
        next: { player: 'E10', reply: '', next: null },
      },
      wrongReply: 'E4',
      goalType: 'capture',
      targets: ['C4', 'D4', 'C10', 'D10'],
    },
    {
      id: 'live-straight-three',
      difficulty: '入门',
      theme: '做活',
      title: '黑先 · 直三做活',
      goal: '让黑棋做出两只眼',
      player: 'B',
      black: ['A2', 'B2', 'C2', 'D1', 'D2'],
      white: ['A3', 'B3', 'C3', 'E2'],
      tree: { player: 'B1', reply: '', next: null },
      wrongReply: 'B1',
      goalType: 'two-eyes',
      targets: ['A2', 'B2', 'C2'],
    },
  ];

  function builtinTsumegoPack() {
    return {
      id: 'builtin',
      name: '内置 5 题',
      difficulty: '入门',
      theme: '综合',
      license: 'MIT',
      source: '一隅围棋',
      puzzles: TSUMEGO_PUZZLES,
    };
  }

  function ensureTsumegoPacks() {
    if (!Array.isArray(state.tsumegoPacks) || !state.tsumegoPacks.length) {
      state.tsumegoPacks = [builtinTsumegoPack()];
    }
  }

  async function loadTsumegoPacks() {
    ensureTsumegoPacks();
    try {
      const response = await fetch('puzzles/index.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const index = await response.json();
      const packs = [builtinTsumegoPack()];
      for (const meta of index.packs || []) {
        const res = await fetch('puzzles/' + meta.file, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        packs.push({
          id: meta.id,
          name: meta.name,
          difficulty: meta.difficulty,
          theme: meta.theme || '综合',
          license: meta.license,
          source: meta.source,
          puzzles: (data.puzzles || []).map(function (p) {
            return Object.assign({}, p, {
              difficulty: p.difficulty || meta.difficulty,
              theme: p.theme || meta.theme || '综合',
            });
          }),
        });
      }
      state.tsumegoPacks = packs;
      renderTsumegoLibrary();
    } catch (error) {
      // 静态文件打开或题包缺失时保留内置题。
      ensureTsumegoPacks();
    }
  }

  function tsumegoKey(pack, puzzle) {
    return (pack ? pack.id : 'builtin') + ':' + (puzzle ? puzzle.id : '');
  }

  function isTsumegoSolved(pack, puzzle) {
    const progress = state.tsumegoProgress || {};
    const entry = progress[tsumegoKey(pack, puzzle)];
    return !!(entry && entry.solved);
  }

  function markTsumegoSolved(pack, puzzle) {
    if (!puzzle) return;
    state.tsumegoProgress = state.tsumegoProgress && typeof state.tsumegoProgress === 'object'
      ? state.tsumegoProgress
      : {};
    state.tsumegoProgress[tsumegoKey(pack, puzzle)] = {
      solved: true,
      at: new Date().toISOString(),
    };
    writeJSON('yiyu.tsumegoProgress', state.tsumegoProgress);
  }

  function tsumegoAllPackOptions() {
    ensureTsumegoPacks();
    return state.tsumegoPacks;
  }

  function renderTsumegoLibrary() {
    if (!els.tsumegoLibraryList) return;
    ensureTsumegoPacks();
    const packs = state.tsumegoPacks;
    const filter = state.tsumegoFilter || (state.tsumegoFilter = { pack: 'all', theme: 'all', status: 'all', query: '' });

    if (els.tsumegoPackFilter) {
      const opts = ['<option value="all">全部题包</option>'].concat(packs.map(function (pack) {
        return '<option value="' + pack.id + '">' + pack.name + ' (' + pack.puzzles.length + ')</option>';
      }));
      els.tsumegoPackFilter.innerHTML = opts.join('');
      const hasCurrent = packs.some(function (pack) { return pack.id === filter.pack; });
      els.tsumegoPackFilter.value = hasCurrent ? filter.pack : 'all';
    }
    if (els.tsumegoThemeFilter) {
      const themes = ['all'];
      for (const pack of packs) {
        for (const puzzle of pack.puzzles) {
          const theme = puzzle.theme || '综合';
          if (themes.indexOf(theme) < 0) themes.push(theme);
        }
      }
      const current = filter.theme || 'all';
      els.tsumegoThemeFilter.innerHTML = themes.map(function (theme) {
        return '<option value="' + theme + '">' + (theme === 'all' ? '全部题材' : theme) + '</option>';
      }).join('');
      els.tsumegoThemeFilter.value = themes.indexOf(current) >= 0 ? current : 'all';
    }

    const query = String(filter.query || '').trim().toLowerCase();
    const rows = [];
    let total = 0;
    let solved = 0;
    for (const pack of packs) {
      const selectedPack = filter.pack === 'all' || pack.id === filter.pack;
      for (let i = 0; i < pack.puzzles.length; i++) {
        const puzzle = pack.puzzles[i];
        const isSolved = isTsumegoSolved(pack, puzzle);
        if (selectedPack) {
          total++;
          if (isSolved) solved++;
        }
        if (!selectedPack) continue;
        if (filter.theme !== 'all' && (puzzle.theme || '综合') !== filter.theme) continue;
        if (filter.status === 'solved' && !isSolved) continue;
        if (filter.status === 'unsolved' && isSolved) continue;
        if (query) {
          const haystack = (puzzle.title + ' ' + pack.name + ' ' + (puzzle.theme || '') + ' ' + puzzle.id).toLowerCase();
          if (haystack.indexOf(query) < 0) continue;
        }
        rows.push({ pack: pack, puzzle: puzzle, index: i, solved: isSolved });
      }
    }

    if (els.tsumegoLibrarySummary) {
      els.tsumegoLibrarySummary.innerHTML =
        '显示 <b>' + rows.length + '</b> 题 · ' +
        (filter.pack === 'all' ? '全库' : '本包') + '已通过 <b>' + solved + '</b> / ' + total +
        (filter.pack === 'all' ? '' : ' · ' + packs.filter(function (p) { return p.id === filter.pack; }).map(function (p) { return p.name; })[0]);
    }
    if (els.tsumegoLibraryEmpty) els.tsumegoLibraryEmpty.hidden = rows.length > 0;

    const items = rows.map(function (row) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tsumego-item' + (row.solved ? ' is-solved' : '');
      button.dataset.pack = row.pack.id;
      button.dataset.index = String(row.index);
      const no = document.createElement('span');
      no.className = 'tsumego-item-no';
      no.textContent = row.solved ? '✓' : String(row.index + 1).padStart(2, '0');
      const main = document.createElement('span');
      main.className = 'tsumego-item-main';
      const title = document.createElement('strong');
      title.textContent = row.puzzle.title;
      const meta = document.createElement('small');
      meta.textContent = row.pack.name + ' · ' + (row.puzzle.difficulty || row.pack.difficulty || '') + ' · ' + (row.puzzle.theme || '综合');
      main.appendChild(title);
      main.appendChild(meta);
      const tag = document.createElement('span');
      tag.className = 'tsumego-item-meta';
      tag.textContent = row.solved ? '已通过' : row.puzzle.player === 'B' ? '黑先' : '白先';
      button.appendChild(no);
      button.appendChild(main);
      button.appendChild(tag);
      return button;
    });
    els.tsumegoLibraryList.replaceChildren.apply(els.tsumegoLibraryList, items);
  }

  function openTsumegoLibrary() {
    ensureTsumegoPacks();
    renderTsumegoLibrary();
    if (typeof els.tsumegoDialog.showModal === 'function' && !els.tsumegoDialog.open) {
      els.tsumegoDialog.showModal();
    }
  }

  function startTsumegoFromLibrary(packId, index) {
    const pack = tsumegoAllPackOptions().filter(function (item) { return item.id === packId; })[0];
    if (!pack) return;
    state.tsumegoActivePack = pack;
    state.tsumegoList = pack.puzzles;
    closeDialog(els.tsumegoDialog);
    enterTsumego(index);
  }

  function tsumegoIndexes(list) {
    return (list || []).map(function (text) { return Go.indexFromCoord(text, TSUMEGO_SIZE); });
  }

  function tsumegoGoalMet(puzzle, game) {
    if (puzzle.goalType === 'sequence') return true;
    if (puzzle.goalType === 'capture') {
      return tsumegoIndexes(puzzle.targets).every(function (index) {
        return index < 0 || game.board[index] === Go.EMPTY;
      });
    }
    if (puzzle.goalType === 'two-eyes') {
      const targets = tsumegoIndexes(puzzle.targets);
      if (!targets.length) return false;
      const group = game.group(targets[0]);
      if (!group.stones.length) return true;
      const color = game.board[targets[0]];
      let eyes = 0;
      for (const lib of group.liberties) {
        if (game.isEye(lib, color)) eyes++;
      }
      return eyes >= 2;
    }
    return false;
  }

  function tsumegoGame(puzzle) {
    const g = new Go.Game(TSUMEGO_SIZE);
    g.setupPosition(
      tsumegoIndexes(puzzle.black),
      tsumegoIndexes(puzzle.white),
      puzzle.player === 'B' ? Go.BLACK : Go.WHITE
    );
    return g;
  }

  function renderTsumego() {
    if (!els.tsumegoCard) return;
    els.tsumegoCard.hidden = !state.tsumegoMode;
    if (!state.tsumegoMode) return;
    const puzzle = state.tsumegoPuzzle;
    if (!puzzle) return;
    els.tsumegoTitle.textContent = puzzle.title;
    els.tsumegoGoal.textContent = (puzzle.player === 'B' ? '黑先' : '白先') + ' · ' + puzzle.goal;
    els.tsumegoStatus.textContent = state.tsumegoMessage ||
      (state.tsumegoSolved ? '完成。' : state.tsumegoFailed ? '这一步没有达到目标，可以悔棋或重来。' : '轮到你了。');
    els.tsumegoStatus.classList.toggle('is-ok', !!state.tsumegoSolved);
    els.tsumegoStatus.classList.toggle('is-bad', !!state.tsumegoFailed);
    els.tsumegoHintBtn.disabled = state.tsumegoBusy || state.tsumegoSolved;
    els.tsumegoUndoBtn.disabled = state.tsumegoBusy || !state.tsumegoPath.length;
    els.tsumegoAnswerBtn.disabled = state.tsumegoBusy;
    els.tsumegoResetBtn.disabled = state.tsumegoBusy;
    els.tsumegoNextBtn.disabled = state.tsumegoBusy;
    els.tsumegoExitBtn.disabled = false;
  }

  function setupTsumegoGame(index) {
    ensureTsumegoPacks();
    if (!state.tsumegoList || !state.tsumegoList.length) {
      state.tsumegoActivePack = builtinTsumegoPack();
      state.tsumegoList = state.tsumegoActivePack.puzzles;
    }
    const list = state.tsumegoList;
    state.tsumegoIndex = ((Number(index) || 0) % list.length + list.length) % list.length;
    const puzzle = list[state.tsumegoIndex];
    const g = tsumegoGame(puzzle);
    state.tsumegoPuzzle = puzzle;
    state.tsumegoNode = puzzle.tree;
    state.tsumegoPath = [];
    state.tsumegoBusy = false;
    state.tsumegoSolved = false;
    state.tsumegoFailed = false;
    state.tsumegoHint = -1;
    state.tsumegoMessage = '轮到你了。';
    window.clearTimeout(state.tsumegoTimer);
    state.tsumegoTimer = 0;
    state.game = g;
    state.boardSize = TSUMEGO_SIZE;
    state.handicapPoints = [];
    state.lastResult = null;
    state.thinking = false;
    state.recs = [];
    state.recStats = null;
    state.anim = null;
    state.hover = -1;
    state.evalHistory = [];
    clearKataEvalQueue();
    hideWinrateHover(true);
    buildIntersections();
    render();
    window.requestAnimationFrame(measureBoard);
  }

  function enterTsumego(index) {
    if (state.reviewMode) exitReview();
    closeAdvice();
    ensureTsumegoPacks();
    if (!state.tsumegoList || !state.tsumegoList.length) {
      state.tsumegoActivePack = builtinTsumegoPack();
      state.tsumegoList = state.tsumegoActivePack.puzzles;
    }
    if (!state.tsumegoMode) state.tsumegoReturn = state.game.clone();
    if (state.selfPlay) stopSelfPlay(true);
    if (state.teaching) stopTeaching(true);
    cancelActive();
    state.training = false;
    state.tsumegoMode = true;
    setupTsumegoGame(index);
    toast('死活题：' + state.tsumegoPuzzle.title);
  }

  function exitTsumego() {
    if (!state.tsumegoMode) return;
    window.clearTimeout(state.tsumegoTimer);
    state.tsumegoTimer = 0;
    state.tsumegoBusy = false;
    const backup = state.tsumegoReturn;
    state.tsumegoMode = false;
    state.tsumegoReturn = null;
    state.tsumegoPuzzle = null;
    state.tsumegoNode = null;
    state.tsumegoPath = [];
    state.tsumegoSolved = false;
    state.tsumegoFailed = false;
    state.tsumegoHint = -1;
    if (backup) {
      state.game = backup;
      state.boardSize = backup.size;
      buildIntersections();
      state.evalHistory = [];
      clearKataEvalQueue();
      hideWinrateHover(true);
      render();
      window.requestAnimationFrame(measureBoard);
      toast('已退出死活题');
    } else {
      resetGame(state.boardSize, true);
    }
  }

  function finishTsumegoNode(node) {
    state.tsumegoHint = -1;
    if (node && node.next) {
      state.tsumegoNode = node.next;
      state.tsumegoMessage = '轮到你了。';
      state.tsumegoBusy = false;
      render();
      return;
    }
    state.tsumegoNode = null;
    state.tsumegoBusy = false;
    const ok = tsumegoGoalMet(state.tsumegoPuzzle, state.game);
    state.tsumegoSolved = ok;
    state.tsumegoFailed = !ok;
    if (ok) {
      state.tsumegoMessage = state.tsumegoPuzzle.goalType === 'sequence'
        ? '正解。'
        : state.tsumegoPuzzle.goalType === 'capture' ? '提子成功。' : '做活成功。';
      markTsumegoSolved(state.tsumegoActivePack, state.tsumegoPuzzle);
      toast('过关：' + state.tsumegoPuzzle.title);
    } else {
      state.tsumegoMessage = '棋形还没有达到目标，可以悔棋或重来。';
    }
    render();
  }

  function scheduleTsumegoReply(entry, node) {
    if (!node || !node.reply) {
      finishTsumegoNode(node);
      return;
    }
    const reply = Go.indexFromCoord(node.reply, TSUMEGO_SIZE);
    if (reply < 0) {
      finishTsumegoNode(node);
      return;
    }
    state.tsumegoBusy = true;
    state.tsumegoMessage = '对手应手…';
    render();
    state.tsumegoTimer = window.setTimeout(function () {
      state.tsumegoBusy = false;
      const aiColor = state.tsumegoPuzzle.player === 'B' ? Go.WHITE : Go.BLACK;
      const play = state.game.play(reply, aiColor);
      if (play.ok) entry.replyMove = reply;
      finishTsumegoNode(node);
    }, 360);
  }

  function tsumegoPlayerMove(index) {
    if (!state.tsumegoMode || state.tsumegoBusy || state.tsumegoSolved) return;
    const puzzle = state.tsumegoPuzzle;
    const node = state.tsumegoNode;
    if (!puzzle || !node) return;
    const expected = Go.indexFromCoord(node.player, TSUMEGO_SIZE);
    if (index !== expected) {
      const play = state.game.play(index, puzzle.player === 'B' ? Go.BLACK : Go.WHITE);
      if (!play.ok) {
        toast('这一手不能下');
        return;
      }
      state.tsumegoFailed = true;
      state.tsumegoMessage = '这一步不是正解，对手会反击。';
      const wrongEntry = { node: node, playerMove: index, replyMove: -1, nextNode: node };
      state.tsumegoPath.push(wrongEntry);
      if (puzzle.wrongReply) {
        const reply = Go.indexFromCoord(puzzle.wrongReply, TSUMEGO_SIZE);
        if (reply >= 0 && state.game.board[reply] === Go.EMPTY) {
          const aiColor = puzzle.player === 'B' ? Go.WHITE : Go.BLACK;
          const aiPlay = state.game.play(reply, aiColor);
          if (aiPlay.ok) wrongEntry.replyMove = reply;
        }
      }
      render();
      return;
    }
    const play = state.game.play(index, puzzle.player === 'B' ? Go.BLACK : Go.WHITE);
    if (!play.ok) {
      toast('这一手不能下');
      return;
    }
    const entry = { node: node, playerMove: index, replyMove: -1, nextNode: node.next || null };
    state.tsumegoPath.push(entry);
    state.tsumegoMessage = '正解。';
    render();
    scheduleTsumegoReply(entry, node);
  }

  function rebuildTsumego() {
    const puzzle = state.tsumegoPuzzle;
    const g = tsumegoGame(puzzle);
    for (const entry of state.tsumegoPath) {
      g.play(entry.playerMove, puzzle.player === 'B' ? Go.BLACK : Go.WHITE);
      if (entry.replyMove >= 0) {
        g.play(entry.replyMove, puzzle.player === 'B' ? Go.WHITE : Go.BLACK);
      }
    }
    state.game = g;
    state.tsumegoSolved = false;
    state.tsumegoFailed = false;
    state.tsumegoHint = -1;
    state.tsumegoMessage = '轮到你了。';
    render();
  }

  function tsumegoUndo() {
    if (state.tsumegoBusy) return;
    window.clearTimeout(state.tsumegoTimer);
    state.tsumegoTimer = 0;
    if (!state.tsumegoPath.length) {
      state.tsumegoMessage = '已经在起点。';
      render();
      return;
    }
    const removed = state.tsumegoPath.pop();
    state.tsumegoNode = removed.node;
    rebuildTsumego();
  }

  function tsumegoReset() {
    window.clearTimeout(state.tsumegoTimer);
    state.tsumegoTimer = 0;
    state.tsumegoBusy = false;
    setupTsumegoGame(state.tsumegoIndex);
  }

  function tsumegoAnswer() {
    if (state.tsumegoBusy) return;
    window.clearTimeout(state.tsumegoTimer);
    state.tsumegoTimer = 0;
    setupTsumegoGame(state.tsumegoIndex);
    let node = state.tsumegoPuzzle.tree;
    while (node) {
      const player = Go.indexFromCoord(node.player, TSUMEGO_SIZE);
      const p = state.game.play(player, state.tsumegoPuzzle.player === 'B' ? Go.BLACK : Go.WHITE);
      if (!p.ok) break;
      if (node.reply) {
        const reply = Go.indexFromCoord(node.reply, TSUMEGO_SIZE);
        if (reply >= 0) state.game.play(reply, state.tsumegoPuzzle.player === 'B' ? Go.WHITE : Go.BLACK);
      }
      node = node.next;
    }
    const ok = tsumegoGoalMet(state.tsumegoPuzzle, state.game);
    state.tsumegoSolved = ok;
    state.tsumegoFailed = !ok;
    state.tsumegoMessage = ok ? '答案已演示。' : '答案没有达到目标，请检查题目。';
    state.tsumegoNode = null;
    render();
  }

  function tsumegoHint() {
    if (!state.tsumegoNode || state.tsumegoBusy) return;
    state.tsumegoHint = Go.indexFromCoord(state.tsumegoNode.player, TSUMEGO_SIZE);
    state.tsumegoMessage = '提示：金色菱形是要点。';
    render();
  }

  function nextTsumego() {
    if (state.tsumegoBusy) return;
    if (!state.tsumegoList || state.tsumegoIndex + 1 >= state.tsumegoList.length) {
      toast('这个题包已经到最后一题，去题库换一包');
      openTsumegoLibrary();
      return;
    }
    setupTsumegoGame(state.tsumegoIndex + 1);
  }

  async function saveKifu(manual) {
    const g = state.game;
    if (!g.history.length && !state.handicapPoints.length) {
      if (manual) toast('还没有棋谱可存');
      return;
    }
    const sgf = buildSGF();
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
    const name = 'yiyu-' + g.size + 'p-' + stamp + (state.training ? '-xiaoyu' : '') + '.sgf';
    try {
      addKifuToLibrary(sgf, name, parseSGF(sgf));
      const response = await fetch(KATAGO_API + '/api/kifu/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, sgf: sgf, meta: kifuMeta() }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || '保存失败');
      if (manual) toast('棋谱已存到项目 ' + data.path);
    } catch (error) {
      if (manual) {
        const blob = new Blob([sgf], { type: 'application/x-go-sgf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast('本地服务没接上，已下载 SGF');
      }
    }
  }

  function finishScoring() {
    const g = state.game;
    if (g.phase !== 'scoring') return;
    const result = g.finishScoring();
    state.lastResult = result;
    state.thinking = false;
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    state.anim = null;
    if (state.sparringDemo) reviewSparringGame(result);
    else if (isTeachingGame()) reviewTeachingGame(result);
    else if (!state.selfPlayDemo) reviewTrainingGame(result);
    render();
    showResult(result);
    if (state.teacherMode && !state.selfPlayDemo) {
      requestTeacherReview();
    }
    if (state.training) saveKifu(false);
    winSound();
  }

  /* ---------- 回退 / 新局 ---------- */

  function undoRound() {
    if (state.selfPlay || state.teaching) {
      toast(state.teaching ? '指导棋中 · 先点「停止指导棋」' : '自弈中 · 先点「停止自弈」');
      return;
    }
    state.selfPlayDemo = false;
    state.teachingDemo = false;
    const g = state.game;
    if (!g.history.length) {
      toast('还没有可以回退的棋');
      return;
    }
    cancelActive();
    state.thinking = false;
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    state.anim = null;
    state.lastAIStats = null;
    state.lastResult = null;
    if (state.training && state.lastTrainingReview && state.profileBeforeReview) {
      state.trainingProfile = Learner.loadProfile(state.profileBeforeReview);
      state.profileBeforeReview = null;
      state.lastTrainingReview = null;
      saveTrainingProfile();
    }
    closeDialog(els.resultDialog);

    let removed = 0;
    while (g.history.length) {
      const snap = g.history[g.history.length - 1];
      g.undo();
      removed++;
      if (snap.turn === HUMAN) break;
    }
    state.trainingRecords = state.trainingRecords.filter(function (record) {
      return record.moveNumber < g.moveNumber;
    });
    state.lastTrainingMove = null;
    state.kataEvalQueue = [];
    state.kataEvalToken++;
    state.evalHistory.forEach(function (entry) { entry.evalPending = false; });
    hideWinrateHover(true);
    g.phase = 'playing';
    g.result = null;
    render();
    toast(removed > 1 ? '已回退你和 AI 的上一回合' : '已回退上一手');
  }

  function resetGame(size, silent) {
    window.clearTimeout(state.tsumegoTimer);
    state.tsumegoTimer = 0;
    state.tsumegoMode = false;
    state.tsumegoReturn = null;
    state.tsumegoPuzzle = null;
    state.tsumegoNode = null;
    state.tsumegoPath = [];
    state.tsumegoBusy = false;
    state.tsumegoSolved = false;
    state.tsumegoFailed = false;
    state.tsumegoHint = -1;
    state.reviewMode = false;
    state.reviewReturn = null;
    state.reviewRecord = null;
    state.reviewParsed = null;
    state.reviewIndex = 0;
    state.reviewTotal = 0;
    cancelActive();
    window.clearTimeout(state.selfPlayTimer);
    state.selfPlayTimer = 0;
    state.selfPlay = false;
    state.selfPlayThinking = false;
    state.selfPlayDemo = false;
    state.pendingSelfPlay = false;
    state.sparring = false;
    state.sparringDemo = false;
    state.sparringProfile = null;
    state.sparringRecords = [];
    state.sparringBenchmark = false;
    state.pendingSparring = false;
    window.clearTimeout(state.teachingTimer);
    state.teachingTimer = 0;
    state.teaching = false;
    state.teachingThinking = false;
    state.teachingDemo = false;
    state.teachingRecords = [];
    state.lastTeachingAdjust = null;
    state.pendingTeaching = false;
    state.handicapPoints = [];
    closeDialog(els.resultDialog);
    closeDialog(els.newDialog);
    state.boardSize = size;
    writeStorage('yiyu.size', size);
    state.gameToken++;
    state.game = new Go.Game(size);
    state.thinking = false;
    state.hintLoading = false;
    state.recs = [];
    state.recStats = null;
    state.anim = null;
    state.hover = -1;
    state.lastAIStats = null;
    state.lastResult = null;
    state.pendingSize = 0;
    state.pendingTraining = null;
    state.pendingSelfPlay = false;
    state.pendingTeaching = false;
    state.trainingRecords = [];
    state.lastTrainingReview = null;
    state.lastTrainingMove = null;
    state.profileBeforeReview = null;
    state.lastTeacherReview = null;
    state.teacherBusy = false;
    state.teacherToken++;
    state.resetArmed = false;
    state.evalHistory = [];
    clearKataEvalQueue();
    hideWinrateHover(true);
    buildIntersections();
    render();
    measureBoard();
    window.requestAnimationFrame(measureBoard);
    if (!silent) toast(sizeName(size) + '，新的一盘，你执黑先行');
  }

  function newGame(silent) {
    resetGame(state.boardSize, silent);
  }

  function requestBoardSize(size) {
    size = Number(size);
    if (size !== 9 && size !== 13 && size !== 19) return;
    if (state.tsumegoMode) {
      toast('先退出死活题，再切换棋盘大小');
      return;
    }
    if (state.reviewMode) {
      toast('先退出复盘，再切换棋盘大小');
      return;
    }
    if (size === state.boardSize) return;
    if (state.selfPlay) stopSelfPlay(true);
    if (state.teaching) stopTeaching(true);
    if (!state.game.history.length && state.game.phase === 'playing') {
      resetGame(size, false);
      return;
    }
    state.pendingSize = size;
    state.pendingTraining = null;
    state.pendingSelfPlay = false;
    state.pendingTeaching = false;
    state.pendingSparring = false;
    els.newTitle.textContent = '换到 ' + sizeName(size) + '？';
    els.newText.textContent = '当前棋谱会被清空，棋盘重开。难度和你的执黑设置保留。';
    els.newConfirm.textContent = '换棋盘并重开';
    if (typeof els.newDialog.showModal === 'function') els.newDialog.showModal();
  }

  function applyTrainingMode(enabled) {
    state.training = !!enabled;
    state.pendingTraining = null;
    resetGame(state.boardSize, false);
    if (enabled) {
      toast('小隅坐下了 · 它现在大概 ' + estimatedRank() + ' 级');
    } else {
      toast('训练结束，弈白回到棋盘');
    }
  }

  function requestTraining(enabled) {
    enabled = !!enabled;
    if (enabled === state.training) return;
    if (state.selfPlay) stopSelfPlay(true);
    if (state.teaching) stopTeaching(true);
    if (!state.game.history.length && state.game.phase === 'playing') {
      applyTrainingMode(enabled);
      return;
    }
    state.pendingTraining = enabled;
    state.pendingSize = 0;
    state.pendingSelfPlay = false;
    state.pendingTeaching = false;
    state.pendingSparring = false;
    els.newTitle.textContent = enabled ? '让小隅坐下？' : '结束小隅的训练？';
    els.newText.textContent = enabled
      ? '当前棋谱会被清空，换成正在学习的小隅。它的记忆会保留。'
      : '当前棋谱会被清空，换回普通 AI 弈白。小隅的记忆会保留。';
    els.newConfirm.textContent = enabled ? '开始训练' : '结束训练';
    if (typeof els.newDialog.showModal === 'function') els.newDialog.showModal();
  }

  function openNewDialog() {
    if (state.selfPlay) stopSelfPlay(true);
    if (state.teaching) stopTeaching(true);
    if (!state.game.history.length && state.game.phase === 'playing') {
      toast('已经是一盘新棋了');
      return;
    }
    state.pendingSize = 0;
    state.pendingTraining = null;
    state.pendingSelfPlay = false;
    state.pendingTeaching = false;
    state.pendingSparring = false;
    els.newTitle.textContent = '重新摆一盘？';
    if (state.training && state.game.phase === 'scoring') {
      els.newText.textContent = '这盘已经进入数子，但还没确认结果。直接新开不会复盘；先确认数子，这一盘才会记入小隅的训练。';
    } else if (state.training && state.game.history.length) {
      els.newText.textContent = '这盘还没结束。直接新开会清空棋谱，也不会复盘；先连续两次「虚手」并确认数子，才会记入训练。';
    } else {
      els.newText.textContent = '当前棋谱会被清空。难度和棋盘设置会保留。';
    }
    els.newConfirm.textContent = '重新开局';
    if (typeof els.newDialog.showModal === 'function') els.newDialog.showModal();
  }

  /* ---------- 结算弹窗 ---------- */

  function showResult(result) {
    const selfPlay = state.selfPlayDemo || isTeachingGame();
    const humanWon = result.winner === HUMAN;
    const margin = Math.abs(result.blackTotal - result.whiteTotal).toFixed(1);
    els.resultNew.textContent = isTeachingGame() ? '再指导一局' : state.sparringDemo ? '再对练一局' : selfPlay ? '再自弈一局' : '再来一局';
    if (selfPlay) {
      els.resultSeal.textContent = result.winner === HUMAN ? '黑' : '白';
      els.resultEyebrow.textContent = isTeachingGame() ? 'TEACHING GAME' : state.sparringDemo && state.sparringBenchmark ? 'BENCHMARK' : state.sparringDemo ? 'SPARRING' : 'SELF-PLAY';
      els.resultTitle.textContent =
        (result.winner === HUMAN ? '黑棋' : '白棋') + '胜 ' + margin + ' 目';
    } else {
      els.resultSeal.textContent = humanWon ? '胜' : '负';
      els.resultEyebrow.textContent = humanWon ? 'YOU WIN' : 'AI WINS';
      els.resultTitle.textContent = humanWon ? '你胜 ' + margin + ' 目' : aiLabel() + '胜 ' + margin + ' 目';
    }
    const sizeText = sizeName(state.game.size);
    const komiText = Number(result.komi).toFixed(1);
    els.resultReason.textContent =
      sizeText + ' · 中国规则数子 · 黑 ' + result.blackTotal.toFixed(1) + ' 目 / 白 ' +
      result.whiteTotal.toFixed(1) + ' 目（含贴目 ' + komiText + '）';
    els.blackBreakdown.textContent = result.blackStones + ' 子 + ' + result.blackTerritory + ' 地';
    els.whiteBreakdown.textContent =
      result.whiteStones + ' 子 + ' + result.whiteTerritory + ' 地 + ' + komiText + ' 贴目';
    els.blackTotal.textContent = result.blackTotal.toFixed(1);
    els.whiteTotal.textContent = result.whiteTotal.toFixed(1);
    if (state.training && state.lastTrainingReview) {
      const review = state.lastTrainingReview;
      const arrow = review.beforeRank + ' 级 → ' + review.afterRank + ' 级';
      const trend = review.delta > 0 ? '升 ' + review.delta + ' 级' : review.delta < 0 ? '掉 ' + Math.abs(review.delta) + ' 级' : '持平';
      const adjust = state.lastTeachingAdjust;
      let adjustText = '';
      if (review.kind === 'teaching' && adjust) {
        if (adjust.changed && adjust.next !== (state.handicapPoints.length || 0)) {
          adjustText = ' · 下一盘让 ' + adjust.next + ' 子';
        } else if (adjust.changed && adjust.visits) {
          adjustText = ' · 下一盘 KataGo 降到 ' + adjust.visits + ' 次搜索';
        } else {
          adjustText = ' · 让子不变';
        }
      }
      els.resultTraining.hidden = false;
      const bm = state.lastSparringUpdate && state.lastSparringUpdate.benchmark;
      const bmText = bm
        ? ' · 基准 ' + Math.round(bm.rate * 100) + '%（最佳 ' + Math.round(bm.bestRate * 100) + '%）' +
          (bm.rolledBack ? ' · 已回滚到 v' + bm.bestVersion : '')
        : '';
      els.resultTraining.textContent =
        (review.kind === 'teaching' ? '指导棋复盘：' : review.kind === 'sparring' ? '对练复盘：' : '小隅复盘：') +
        '预估 ' + arrow + '（' + trend + '）' + adjustText + bmText + ' · ' + review.reason;
    } else if (state.training && !selfPlay) {
      els.resultTraining.hidden = false;
      els.resultTraining.textContent = '这盘没有进入小隅的复盘：请确认这盘是正常训练局，并且已经点「确认数子」；只存棋谱不会训练。';
    } else {
      els.resultTraining.hidden = true;
      els.resultTraining.textContent = '';
    }
    if (typeof els.resultDialog.showModal === 'function' && !els.resultDialog.open) {
      els.resultDialog.showModal();
    }
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  /* ---------- 难度 ---------- */

  function updateLevel(level) {
    state.level = Math.min(33, Math.max(0, Math.round(level)));
    writeStorage('yiyu.level', state.level);
    renderDifficulty();
    renderStatus();
    if (isDanLevel()) fetchKataGoStatus();
    if (state.game.turn === AI && state.game.phase === 'playing' && !state.thinking) {
      requestAIMove();
    }
  }

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  async function fetchKataGoStatus() {
    try {
      const response = await fetch(KATAGO_API + '/api/katago/status', { cache: 'no-store' });
      const data = await response.json();
      state.katago = {
        available: !!data.available,
        ready: !!data.ready,
        starting: !!data.starting,
        error: data.error || '',
        version: data.version || '',
        backend: data.backend || '',
        model: data.model || '',
        checked: true,
      };
    } catch (error) {
      state.katago = {
        available: false,
        ready: false,
        starting: false,
        error: '未连接',
        version: '',
        backend: '',
        model: '',
        checked: true,
      };
    }
    renderDifficulty();
    if (state.katago.ready) queuePendingEvals();
    if (state.katago.starting) {
      window.clearTimeout(state.katagoPoll);
      state.katagoPoll = window.setTimeout(fetchKataGoStatus, 1000);
    }
    return state.katago;
  }

  async function ensureKataGo(timeout) {
    const deadline = Date.now() + (timeout || 20000);
    while (Date.now() < deadline) {
      if (!state.thinking) return false;
      const status = await fetchKataGoStatus();
      if (status.ready) return true;
      if (!status.starting) return false;
      await sleep(600);
    }
    return false;
  }

  function renderKataGoStatus() {
    if (!els.katagoStatus) return;
    const show = isDanLevel() && !state.training;
    els.katagoStatus.hidden = !show;
    if (!show) return;
    els.katagoStatus.classList.remove('is-ready', 'is-error');
    if (!state.katago.checked) {
      els.katagoStatus.textContent = 'KataGo 未检测 · 需要在本机启动服务';
    } else if (state.katago.ready) {
      const model = state.katago.model || 'b18c384';
      const shortModel = model.indexOf('b18c384') >= 0 ? 'b18c384' : model.replace(/\.bin\.gz$/, '').slice(0, 24);
      els.katagoStatus.textContent =
        'KataGo 已连接 · ' + (state.katago.backend || 'Local') + ' · ' + shortModel;
      els.katagoStatus.classList.add('is-ready');
    } else if (state.katago.starting) {
      els.katagoStatus.textContent = 'KataGo 正在加载模型…';
    } else {
      els.katagoStatus.textContent = 'KataGo 未连接 · 运行 python3 katago_server.py';
      els.katagoStatus.classList.add('is-error');
    }
  }

  function danVisits(level) {
    return DAN_VISITS[danRank()] || 500;
  }

  function sizeName(size) {
    if (size === 19) return '十九路';
    if (size === 13) return '十三路';
    return '九路';
  }

  function chineseSize(size) {
    if (size === 19) return '拾玖';
    if (size === 13) return '拾叁';
    return '玖';
  }

  function renderBoardMeta() {
    const size = state.boardSize;
    const komi = state.game.komi;
    const komiText = komi.toFixed(1);
    els.matchSize.textContent = sizeName(size);
    els.matchKomi.textContent = '贴 ' + komiText;
    els.boardRuleNote.textContent = '中国规则 · 黑贴 ' + komiText + ' 目';
    els.scoringKomiNote.textContent = '白棋含贴目 ' + komiText + ' 目';
    els.panelRuleNote.textContent = sizeName(size) + ' · 中国规则';
    els.sideStart.textContent = '壹';
    els.sideEnd.textContent = chineseSize(size);
    if (els.sizeNote) {
      if (size === 19) {
        els.sizeNote.textContent = '十九路标准棋盘。计算量更大，同级 AI 的实际棋力会低于 9 路。';
      } else if (size === 13) {
        els.sizeNote.textContent = '十三路：空间更大，开始要照顾全局的势与地。';
      } else {
        els.sizeNote.textContent = '九路快棋，AI 的强弱最容易感知。';
      }
    }
    if (els.sizeSwitch) {
      const buttons = els.sizeSwitch.querySelectorAll('button[data-size]');
      for (let i = 0; i < buttons.length; i++) {
        const active = Number(buttons[i].dataset.size) === size;
        buttons[i].classList.toggle('is-active', active);
        buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }
  }

  function renderDifficultyCollapsed() {
    const collapsed = !!state.difficultyCollapsed;
    if (els.difficultyBody) els.difficultyBody.hidden = collapsed;
    if (els.difficultyToggle) {
      els.difficultyToggle.classList.toggle('is-collapsed', collapsed);
      els.difficultyToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      els.difficultyToggle.title = collapsed ? '展开难度设置' : '收起难度设置';
    }
  }

  function toggleDifficultyCollapsed() {
    state.difficultyCollapsed = !state.difficultyCollapsed;
    writeStorage('yiyu.difficultyCollapsed', state.difficultyCollapsed ? 1 : 0);
    renderDifficultyCollapsed();
  }

  function renderDifficulty() {
    const training = state.training;
    const dan = !training && isDanLevel();
    renderDifficultyCollapsed();
    renderBoardMeta();
    els.difficultyCard.classList.toggle('is-training', training);
    els.difficultyCard.classList.toggle('is-katago', dan);
    els.difficultySlider.disabled = training;
    els.difficultySlider.value = String(state.level);

    if (training) {
      const rank = estimatedRank();
      const searchRank = Learner.effectiveSearchRank(state.trainingProfile, state.boardSize);
      const tier = { name: '成长中' };
      els.rankNumber.textContent = String(rank);
      els.rankUnit.textContent = '级';
      els.rankTier.textContent = '成长中';
      els.difficultyHeading.textContent = '训练等级';
      els.difficultyEyebrow.textContent = 'TRAINING';
      els.difficultyDesc.textContent = '它的等级来自每一盘复盘；训练中滑杆不参与，结束训练后恢复手动难度。';
      els.rankBadge.title = '小隅每回合的预估等级，由对局与复盘决定';
      if (searchRank >= 25) {
        els.simsText.textContent = '还不会搜索 · 凭感觉落子';
        els.timeText.textContent = '几乎即时';
      } else {
        const budget = Go.levelBudget(searchRank, state.boardSize);
        const seconds = Go.levelTime(searchRank, state.boardSize) / 1000;
        els.simsText.textContent = '每手参考约 ' + numberFormat.format(budget) + ' 次搜索';
        els.timeText.textContent = '约 ' + seconds.toFixed(1) + ' 秒';
      }
      els.scoreHint.textContent = '小隅 ' + rank + ' 级';
      renderKataGoStatus();
      return;
    }

    if (dan) {
      const d = danRank();
      const visits = state.teaching ? state.teachingVisits : danVisits(state.level);
      els.rankNumber.textContent = String(d);
      els.rankUnit.textContent = '段';
      els.rankTier.textContent = 'KataGo';
      els.difficultyHeading.textContent = '对弈难度';
      els.difficultyEyebrow.textContent = 'KATAGO';
      els.difficultyDesc.textContent =
        '本机 KataGo · ' + state.boardSize + ' 路 · 业余段位挑战。搜索深度按段位递增，1 段约 ' +
        DAN_VISITS[1] + ' 次，9 段约 ' + DAN_VISITS[9] + ' 次。';
      els.rankBadge.title = 'KataGo · ' + d + ' 段 · 需要本机 katago_server.py';
      els.simsText.textContent = '每手约 ' + numberFormat.format(visits) + ' 次搜索';
      els.timeText.textContent = d >= 7 ? '约 10–25 秒' : d >= 4 ? '约 6–15 秒' : d >= 2 ? '约 4–9 秒' : '约 3–6 秒';
      els.scoreHint.textContent = 'KataGo ' + d + ' 段';
      renderKataGoStatus();
      return;
    }

    const rank = kyuRank();
    const tier = tierFor(rank);
    els.rankNumber.textContent = String(rank);
    els.rankUnit.textContent = '级';
    els.rankTier.textContent = tier.name;
    els.difficultyHeading.textContent = '对弈难度';
    els.difficultyEyebrow.textContent = 'DIFFICULTY';
    els.difficultyDesc.textContent = tier.desc;
    els.rankBadge.title = rank + ' 级 · ' + tier.name + ' · 25 级最低，1 级是本地快速引擎上限';
    if (rank >= 25) {
      els.simsText.textContent = '几乎不搜索 · 随手落子';
      els.timeText.textContent = '落子几乎即时';
    } else {
      const budget = Go.levelBudget(rank, state.boardSize);
      const seconds = Go.levelTime(rank, state.boardSize) / 1000;
      els.simsText.textContent = '每手约 ' + numberFormat.format(budget) + ' 次模拟';
      els.timeText.textContent = '约 ' + seconds.toFixed(1) + ' 秒';
    }
    els.scoreHint.textContent = 'AI ' + rank + ' 级';
    renderKataGoStatus();
  }

  function lifeNetGroupFeatures(sig, color, moveNumber) {
    return [
      sig.stones / 20,
      sig.liberties / 8,
      sig.eyes / 2,
      sig.minEdge / 4,
      sig.ownNeighbors / 4,
      sig.oppNeighbors / 4,
      sig.emptyNeighbors / 8,
      Math.min(sig.minOppLiberties, 8) / 8,
      Math.min(moveNumber, 150) / 150,
      color === Go.BLACK ? 1 : 0,
    ];
  }

  function lifeNetKeyFeatures(gf, f, dist, isLib) {
    return gf.concat([
      f.capture || 0,
      f.atari || 0,
      f.save || 0,
      f.connect || 0,
      f.contact || 0,
      f.center || 0,
      f.edge || 0,
      f.extension || 0,
      f.liberty || 0,
      f.pressure || 0,
      f.risk || 0,
      f.eye || 0,
      f.life || 0,
      f.fill || 0,
      Math.min(dist, 6) / 6,
      isLib ? 1 : 0,
    ]);
  }

  const CONTROL_THRESHOLD = 0.56;

  function computeControlMap(g) {
    const geo = g.geo;
    const n = geo.n;
    const values = new Float32Array(n);
    const stones = [];
    for (let i = 0; i < n; i++) {
      const color = g.board[i];
      if (!color) continue;
      stones.push({ x: geo.xs[i], y: geo.ys[i], color: color });
      values[i] = color === HUMAN ? 1 : -1;
    }
    if (!stones.length) {
      return { values: values, threshold: CONTROL_THRESHOLD, count: 0, sigma: 0 };
    }

    // 软控制度：以棋子为影响源做距离衰减，再按总影响力收敛。
    // 不是目数，也不是死活概率；它回答“这个空点更靠近哪一方的势力”。
    const sigma = g.size >= 19 ? 2.2 : g.size >= 13 ? 2.1 : 2.0;
    const cutoff = sigma * 4;
    const cutoffSq = cutoff * cutoff;
    const denom = 2 * sigma * sigma;
    let count = 0;
    for (let i = 0; i < n; i++) {
      if (g.board[i] !== Go.EMPTY) continue;
      const x = geo.xs[i];
      const y = geo.ys[i];
      let black = 0;
      let white = 0;
      for (let k = 0; k < stones.length; k++) {
        const st = stones[k];
        const dx = x - st.x;
        const dy = y - st.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > cutoffSq) continue;
        const weight = Math.exp(-d2 / denom);
        if (st.color === HUMAN) black += weight;
        else white += weight;
      }
      const total = black + white;
      if (total <= 0.0001) continue;
      const raw = (black - white) / (total + 0.15);
      const saturation = Math.min(1, total / 0.95);
      const value = raw * saturation;
      values[i] = value;
      if (Math.abs(value) >= CONTROL_THRESHOLD) count++;
    }
    return { values: values, threshold: CONTROL_THRESHOLD, count: count, sigma: sigma };
  }

  function computeLifeNet() {
    if (!window.GoLifeNet) return null;
    const g = state.game;
    const groups = [];
    const seen = new Set();
    const moveNumber = g.history.length;
    for (let i = 0; i < g.board.length; i++) {
      const color = g.board[i];
      if (!color || seen.has(i)) continue;
      const sig = Learner.groupSignals(g.board, i, color, g.size);
      if (!sig) continue;
      for (const st of sig.stonesList) seen.add(st);
      if (sig.stones < 2) continue;
      const gf = lifeNetGroupFeatures(sig, color, moveNumber);
      const probs = GoLifeNet.status(gf);
      let label = 0;
      for (let p = 1; p < probs.length; p++) if (probs[p] > probs[label]) label = p;
      const status = ['dead', 'unsettled', 'alive'][label];
      groups.push({
        color: color,
        stones: sig.stonesList,
        size: sig.stones,
        eyes: sig.eyes,
        liberties: sig.liberties,
        probs: probs,
        status: status,
        confidence: probs[label],
      });
    }
    const control = computeControlMap(g);
    return { groups: groups, control: control, at: Date.now() };
  }

  function renderLifeNet() {
    if (!window.GoLifeNet) {
      if (els.lifeNetCard) els.lifeNetCard.hidden = true;
      if (els.lifeNetQuickBtn) els.lifeNetQuickBtn.hidden = true;
      return;
    }
    if (els.lifeNetCard) els.lifeNetCard.hidden = false;
    if (els.lifeNetQuickBtn) els.lifeNetQuickBtn.hidden = false;
    const on = state.showLifeNet;
    if (els.lifeNetToggle) {
      els.lifeNetToggle.textContent = on ? '隐藏' : '显示';
      els.lifeNetToggle.classList.toggle('is-active', on);
      els.lifeNetToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (els.lifeNetQuickBtn) {
      els.lifeNetQuickBtn.classList.toggle('is-active', on);
      els.lifeNetQuickBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (!on) {
      state.lifeNetData = null;
      if (els.lifeNetSummary) els.lifeNetSummary.textContent = '打开后显示空点控制度与棋块活/死概率';
      if (els.lifeNetGroups) els.lifeNetGroups.replaceChildren();
      if (els.lifeNetMeta) els.lifeNetMeta.textContent = '实验模型 · 仅作参考，不参与落子';
      return;
    }
    const data = computeLifeNet();
    state.lifeNetData = data;
    if (!data) return;
    let alive = 0, dead = 0, unsettled = 0;
    for (const grp of data.groups) {
      if (grp.status === 'alive') alive++;
      else if (grp.status === 'dead') dead++;
      else unsettled++;
    }
    if (els.lifeNetSummary) {
      const controlCount = data.control ? data.control.count : 0;
      els.lifeNetSummary.textContent = data.groups.length
        ? '活 ' + alive + ' · 未定 ' + unsettled + ' · 死 ' + dead + ' · 控制点 ' + controlCount
        : '棋盘上还没有至少两子的棋块 · 控制点 ' + controlCount;
    }
    const rows = [];
    const sorted = data.groups.slice().sort(function (a, b) { return b.confidence - a.confidence; }).slice(0, 6);
    for (const grp of sorted) {
      const row = document.createElement('div');
      row.className = 'lifenet-row';
      const name = document.createElement('span');
      name.innerHTML = (grp.color === Go.BLACK ? '黑' : '白') + ' ' + grp.size + ' 子';
      const status = document.createElement('span');
      status.className = 'is-' + grp.status;
      status.textContent = grp.status === 'alive' ? '活' : grp.status === 'dead' ? '死' : '未定';
      const conf = document.createElement('b');
      conf.textContent = Math.round(grp.confidence * 100) + '%';
      row.appendChild(name); row.appendChild(status); row.appendChild(conf);
      rows.push(row);
    }
    if (els.lifeNetGroups) els.lifeNetGroups.replaceChildren.apply(els.lifeNetGroups, rows);
    const profile = state.trainingProfile;
    const sparring = profile.sparring || { wins: 0, losses: 0 };
    if (els.lifeNetMeta) {
      els.lifeNetMeta.textContent =
        (window.GoLifeNet.version || 'lifenet') + ' · 当前 v' + (profile.version || 0) +
        ' · 对练 ' + (sparring.wins || 0) + ' 胜 ' + (sparring.losses || 0) + ' 负' +
        ' · 对手池 ' + ((profile.pool && profile.pool.length) || 0) +
        (state.game.size === 9 ? '' : ' · ' + state.game.size + ' 路为启发式扩展') +
        ' · 仅参考，不参与落子';
    }
  }

  function toggleLifeNet() {
    state.showLifeNet = !state.showLifeNet;
    writeStorage('yiyu.lifenet', state.showLifeNet ? 1 : 0);
    renderLifeNet();
    drawBoard();
  }

  function renderWeightsPanel() {
    const collapsed = !state.showWeights;
    els.weightsPanel.hidden = collapsed;
    els.weightsToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    els.weightsToggle.textContent = collapsed ? '看看她的脑子' : '收起她的脑子';
    if (collapsed) return;
    const profile = state.trainingProfile;
    const weights = profile.weights || {};
    const max = 2.5;
    els.weightsMeta.textContent =
      Learner.FEATURES.length + ' 个特征权重 · v' + (profile.version || 0) +
      ' · 经验 ' + (profile.replay ? profile.replay.length : 0) + ' 盘';
    const rows = [];
    for (let i = 0; i < Learner.FEATURES.length; i++) {
      const key = Learner.FEATURES[i];
      const value = Number(weights[key]) || 0;
      const width = Math.min(50, (Math.abs(value) / max) * 50);
      const row = document.createElement('div');
      row.className = 'weight-row';
      const name = document.createElement('span');
      name.className = 'weight-name';
      name.textContent = Learner.FEATURE_LABELS[key] || key;
      const track = document.createElement('div');
      track.className = 'weight-track';
      const fill = document.createElement('i');
      fill.className = 'weight-fill ' + (value >= 0 ? 'is-pos' : 'is-neg');
      fill.style.width = width.toFixed(1) + '%';
      track.appendChild(fill);
      const val = document.createElement('span');
      val.className = 'weight-value';
      val.textContent = (value >= 0 ? '+' : '') + value.toFixed(2);
      row.appendChild(name);
      row.appendChild(track);
      row.appendChild(val);
      rows.push(row);
    }
    els.weightsList.replaceChildren.apply(els.weightsList, rows);
  }

  function renderTraining() {
    const profile = state.trainingProfile;
    const rank = estimatedRank();
    const searchRank = Learner.effectiveSearchRank(profile, state.boardSize);
    const total = profile.wins + profile.losses;
    const active = state.training;

    els.trainingToggle.classList.toggle('is-active', active);
    els.trainingToggle.setAttribute('aria-expanded', active ? 'true' : 'false');
    els.trainingCta.textContent = active ? '结束' : '开始';
    els.trainingToggleMeta.textContent = active
      ? (state.sparring
        ? '对练中 · 当前 v' + (profile.version || 0) + ' · 陪练 v' + state.sparringOpponentVersion
        : state.teaching
          ? '指导棋中 · 受让 ' + state.handicapPoints.length + ' 子 · 预估 ' + rank + ' 级'
          : state.selfPlay
            ? '自弈中 · 观赏模式 · 预估 ' + rank + ' 级'
            : '训练中 · 预估 ' + rank + ' 级 · ' + profile.wins + ' 胜 ' + profile.losses + ' 负')
      : profile.games
        ? '已训练 ' + profile.games + ' 盘 · 预估 ' + rank + ' 级'
        : '从零开始 · 每局复盘';
    els.trainingCard.hidden = !active;
    if (!active) return;

    els.trainingTitle.textContent = state.sparring
      ? '小隅 · 对练中'
      : state.teaching
        ? '小隅 · 上指导棋'
        : state.selfPlay
          ? '小隅 · 左右互搏'
          : profile.games ? '小隅 · 正在长棋' : '小隅 · 还在学';
    els.trainingLive.textContent = state.sparring
      ? '对练中'
      : state.teaching
        ? '指导棋中'
        : state.selfPlay ? '自弈中' : profile.games ? '训练中' : '刚开始';
    els.learnerRank.textContent = String(rank);
    els.learnerRecord.textContent = state.sparring
      ? '对练中'
      : state.teaching
        ? '受让 ' + state.handicapPoints.length + ' 子'
        : state.selfPlay ? '观赏模式' : profile.wins + ' 胜 ' + profile.losses + ' 负';
    els.learnerGames.textContent = state.sparring
      ? '对练 ' + (profile.sparring ? profile.sparring.wins : 0) + ' 胜 ' + (profile.sparring ? profile.sparring.losses : 0) + ' 负 · 经验 ' + (profile.replay ? profile.replay.length : 0) + ' 盘'
      : state.teaching
        ? '小隅执黑 · KataGo 白棋'
        : state.selfPlay
          ? '不写入胜负和记忆'
          : (profile.games ? '共 ' + profile.games + ' 盘 · 已下 ' + profile.moves + ' 手' : '还没下完一盘') +
            ' · 经验 ' + (profile.replay ? profile.replay.length : 0) + ' 盘' +
            (profile.benchmark && profile.benchmark.games
              ? ' · 基准 ' + profile.benchmark.wins + ' 胜 ' + profile.benchmark.losses + ' 负'
              : '');
    const nextRank = Math.max(1, rank - 1);
    const nextThreshold = 1000 + ((25 - nextRank) / 24) * 1800;
    const gap = Math.max(0, Math.ceil(nextThreshold - profile.rating));
    const recent = profile.recent || [];
    const recent5 = recent.slice(-5);
    const recentWins = recent5.reduce(function (n, v) { return n + (v ? 1 : 0); }, 0);
    els.learnerRating.textContent = (rank <= 1
      ? '评分 ' + Math.round(profile.rating) + ' · 已在顶端'
      : '评分 ' + Math.round(profile.rating) + ' · 距 ' + nextRank + ' 级 ' + gap + ' 分') +
      (recent5.length ? ' · 最近' + recent5.length + '盘 ' + recentWins + ' 胜' : '') +
      ' · v' + (profile.version || 0) + ' · 对手池 ' + (profile.pool ? profile.pool.length : 0);
    els.learnerProgress.style.width = Math.max(2, ((25 - rank) / 24) * 100) + '%';
    els.learnerInsight.textContent = state.sparring
      ? '当前版本执黑，陪练版本执白；只有当前版本会学习。'
      : state.teaching
        ? 'KataGo 白棋正在给它上课；下完这一盘，老师会抽查它的黑棋。'
        : state.selfPlay
          ? '它正用当前记忆同时执黑执白；这一局只是观赏，不会训练它。'
          : Learner.insight(profile, state.boardSize);
    const traits = Learner.traitValues(profile);
    els.traitFight.style.width = Math.round(traits.fight * 100) + '%';
    els.traitSteady.style.width = Math.round(traits.steady * 100) + '%';
    els.traitTerritory.style.width = Math.round(traits.territory * 100) + '%';
    els.traitGlobal.style.width = Math.round(traits.global * 100) + '%';
    els.learnerRead.textContent = state.sparring
      ? '陪练：v' + state.sparringOpponentVersion
      : state.teaching
        ? '老师：KataGo 白棋'
        : state.selfPlay
          ? '没有对手，它在跟自己下'
          : '它眼中的你：' + Learner.describeOpponent(profile.opponent);
    els.learnerSearch.textContent = searchRank >= 25
      ? '不搜索'
      : numberFormat.format(Go.levelBudget(searchRank, state.boardSize)) + ' 次';
    els.selfPlayBtn.textContent = state.selfPlay ? '停止自弈' : '看它自弈';
    els.selfPlayBtn.classList.toggle('is-active', state.selfPlay);
    els.sparringBtn.textContent = state.sparring ? '停止对练' : '自己对练';
    els.sparringBtn.classList.toggle('is-active', state.sparring);
    els.teachingBtn.textContent = state.teaching ? '停止指导棋' : '指导棋 · 9 路';
    els.teachingBtn.classList.toggle('is-active', state.teaching);
    els.teacherBtn.textContent = state.teacherBusy ? '老师批改中…' : state.teacherMode ? '老师已开' : '请 KataGo 老师';
    els.teacherBtn.classList.toggle('is-active', state.teacherMode);
    els.teacherBtn.disabled = state.teacherBusy;
    if (state.teacherBusy) {
      els.teacherNote.hidden = false;
      els.teacherNote.textContent = 'KataGo 老师正在看这盘棋，稍等一下…';
    } else if (state.lastTeacherReview) {
      els.teacherNote.hidden = false;
      els.teacherNote.textContent =
        'KataGo 老师批改了 ' + state.lastTeacherReview.examples + ' 手' +
        (state.lastTeacherReview.critical ? '，其中 ' + state.lastTeacherReview.critical + ' 手是关键手' : '') +
        (state.lastTeacherReview.same ? '，' + state.lastTeacherReview.same + ' 手同选。' : '。');
    } else {
      els.teacherNote.hidden = true;
      els.teacherNote.textContent = '';
    }
    if (!state.resetArmed) els.learnerReset.textContent = '清空记忆';

    const history = profile.rankHistory;
    if (history.length >= 2) {
      const points = history.map(function (value, i) {
        const x = 2 + (i / (history.length - 1)) * 88;
        const y = 2 + ((25 - value) / 24) * 25;
        return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      });
      els.learnerSpark.setAttribute('d', points.join(' '));
    } else {
      els.learnerSpark.setAttribute('d', 'M2 27 L90 27');
    }
  }

  /* ---------- 界面渲染 ---------- */

  function render() {
    renderDifficulty();
    renderTraining();
    renderStatus();
    renderAdvice();
    renderScoring();
    renderHistory();
    renderReviewBar();
    syncEvalHistory();
    renderPosition();
    renderWinrate();
    renderLifeNet();
    renderTsumego();
    renderWeightsPanel();
    updateCellLabels();
    drawBoard();
  }

  function renderStatus() {
    const g = state.game;
    const moves = g.history.length;
    const phase = g.phase;
    const humanTurn = phase === 'playing' && g.turn === HUMAN && !state.thinking;
    const aiTurn = phase === 'playing' && g.turn === AI;
    const result = state.lastResult || g.result;
    const dan = !state.training && isDanLevel();
    const aiRank = state.training ? estimatedRank() + ' 级' : dan ? danRank() + ' 段' : kyuRank() + ' 级';
    const aiRankShort = state.training ? '小隅 ' + aiRank : dan ? 'KataGo ' + aiRank : 'AI ' + aiRank;
    els.aiName.textContent = aiLabel();
    els.aiAvatarGlyph.textContent = state.training ? '隅' : dan ? 'K' : '弈';

    els.humanPlayerCard.classList.toggle('is-active', humanTurn || (state.teaching && g.turn === HUMAN));
    els.aiPlayerCard.classList.toggle('is-active', aiTurn || state.thinking || state.selfPlay || (state.teaching && g.turn === AI));
    els.turnStone.classList.toggle('is-white', aiTurn || state.thinking || ((state.selfPlay || state.teaching) && g.turn === AI));
    els.statusDot.className = 'status-dot';

    if (state.tsumegoMode) {
      const puzzle = state.tsumegoPuzzle;
      els.statusDot.classList.add('is-waiting');
      els.statusEyebrow.textContent = 'TSUMEGO';
      els.statusTitle.textContent = puzzle ? puzzle.title : '死活题';
      els.statusSub.textContent = puzzle ? (puzzle.player === 'B' ? '黑先' : '白先') + ' · ' + puzzle.goal : '';
      els.scoreHint.textContent = state.tsumegoSolved ? '完成' : state.tsumegoFailed ? '未达成' : '答题中';
      els.aiMeta.textContent = (state.tsumegoActivePack ? state.tsumegoActivePack.name : '内置题') + ' · 第 ' + (state.tsumegoIndex + 1) + ' / ' + (state.tsumegoList ? state.tsumegoList.length : 0) + ' 题';
      els.humanMeta.textContent = '提示 / 悔棋 / 看答案';
      els.capturesText.textContent = g.captures[HUMAN] + ' / ' + g.captures[AI];
      els.humanCaptureCount.textContent = String(g.captures[HUMAN]);
      els.aiCaptureCount.textContent = String(g.captures[AI]);
      els.moveNumberText.textContent = String(g.history.length);
      els.hintBtn.disabled = true;
      els.passBtn.disabled = true;
      els.undoBtn.disabled = true;
      els.hintBtn.classList.remove('is-loading');
      return;
    }

    if (state.reviewMode) {
      els.statusDot.classList.add('is-over');
      els.statusEyebrow.textContent = 'REVIEW';
      els.statusTitle.textContent = state.reviewRecord ? state.reviewRecord.name : '复盘';
      els.statusSub.textContent = '第 ' + state.reviewIndex + ' / ' + state.reviewTotal + ' 手 · 只读';
      els.scoreHint.textContent = '复盘模式';
      els.aiMeta.textContent = '只读';
      els.humanMeta.textContent = '用下方按钮翻手';
      els.capturesText.textContent = g.captures[HUMAN] + ' / ' + g.captures[AI];
      els.humanCaptureCount.textContent = String(g.captures[HUMAN]);
      els.aiCaptureCount.textContent = String(g.captures[AI]);
      els.moveNumberText.textContent = String(state.reviewIndex);
      els.hintBtn.disabled = true;
      els.passBtn.disabled = true;
      els.undoBtn.disabled = true;
      els.hintBtn.classList.remove('is-loading');
      return;
    }

    if (phase === 'scoring') {
      const score = g.score();
      els.statusDot.classList.add('is-over');
      els.statusEyebrow.textContent = 'COUNTING';
      els.statusTitle.textContent = '对局结束 · 数子';
      els.statusSub.textContent = '点掉死子，再确认结果';
      els.scoreHint.textContent =
        '黑 ' + score.blackTotal.toFixed(1) + ' / 白 ' + score.whiteTotal.toFixed(1);
      els.aiMeta.textContent = '等待数子';
      els.humanMeta.textContent = '标记死子';
    } else if (phase === 'over' && result) {
      const humanWon = result.winner === HUMAN;
      const margin = Math.abs(result.blackTotal - result.whiteTotal).toFixed(1);
      els.statusDot.classList.add('is-over');
      if (state.selfPlayDemo || isTeachingGame()) {
        els.statusEyebrow.textContent = isTeachingGame() ? 'TEACHING GAME' : state.sparringDemo && state.sparringBenchmark ? 'BENCHMARK' : state.sparringDemo ? 'SPARRING' : 'SELF-PLAY';
        els.statusTitle.textContent =
          (result.winner === HUMAN ? '黑棋' : '白棋') + '胜 ' + margin + ' 目';
      } else {
        els.statusEyebrow.textContent = humanWon ? 'YOU WIN' : 'AI WINS';
        els.statusTitle.textContent = humanWon ? '你胜 ' + margin + ' 目' : aiLabel() + '胜 ' + margin + ' 目';
      }
      els.statusSub.textContent =
        '黑 ' + result.blackTotal.toFixed(1) + ' 目 · 白 ' + result.whiteTotal.toFixed(1) + ' 目';
      els.scoreHint.textContent = '数子完成';
      els.aiMeta.textContent = '对局结束';
      els.humanMeta.textContent = '对局结束';
    } else if (state.teaching) {
      els.statusDot.classList.add('is-waiting');
      els.statusEyebrow.textContent = 'TEACHING GAME';
      els.statusTitle.textContent = 'KataGo 指导棋';
      els.statusSub.textContent = '小隅执黑 · 让 ' + state.handicapPoints.length + ' 子 · 第 ' + (moves + 1) + ' 手';
      els.scoreHint.textContent = 'KataGo 白棋';
      els.aiMeta.textContent = 'KataGo · ' + state.teachingVisits + ' 次搜索';
      els.humanMeta.textContent = '小隅执黑 · 受让 ' + state.handicapPoints.length + ' 子';
    } else if (state.sparring) {
      els.statusDot.classList.add('is-waiting');
      els.statusEyebrow.textContent = 'SPARRING';
      els.statusTitle.textContent = '小隅正在对练';
      els.statusSub.textContent = '当前 v' + state.trainingProfile.version +
        (state.sparringBenchmark ? ' vs 基准 v' : ' vs 陪练 v') + state.sparringOpponentVersion +
        ' · 第 ' + (moves + 1) + ' 手';
      els.scoreHint.textContent = state.sparringBenchmark ? '基准评测' : '当前执黑';
      els.aiMeta.textContent = (state.sparringBenchmark ? '基准：v' : '陪练：旧版本 v') + state.sparringOpponentVersion;
      els.humanMeta.textContent = '当前版本：v' + state.trainingProfile.version;
    } else if (state.selfPlay) {
      els.statusDot.classList.add('is-waiting');
      els.statusEyebrow.textContent = 'SELF-PLAY';
      els.statusTitle.textContent = '小隅正在自弈';
      els.statusSub.textContent = '第 ' + (moves + 1) + ' 手 · 黑 / 白都由它来下';
      els.scoreHint.textContent = '小隅 ' + estimatedRank() + ' 级';
      els.aiMeta.textContent = '观赏模式 · 不更新记忆';
      els.humanMeta.textContent = '点「停止自弈」结束';
    } else if (state.thinking) {
      els.statusDot.classList.add('is-waiting');
      els.statusEyebrow.textContent = dan ? 'KATAGO THINKING' : 'AI THINKING';
      els.statusTitle.textContent = aiLabel() + '正在推演';
      els.statusSub.textContent = state.training
        ? '第 ' + (moves + 1) + ' 手 · 训练中 · 预估 ' + aiRank
        : '第 ' + (moves + 1) + ' 手 · 当前难度 ' + (dan ? aiRank : levelLabel());
      els.scoreHint.textContent = aiRankShort;
      els.aiMeta.textContent = '正在计算…';
      els.humanMeta.textContent = '第 ' + (moves + 1) + ' 手 · 等待 AI';
    } else if (state.hintLoading) {
      els.statusEyebrow.textContent = 'THINKING AHEAD';
      els.statusTitle.textContent = '正在比较候选点';
      els.statusSub.textContent = '最高强度推演中 · 不会替你落子';
      els.scoreHint.textContent = aiRankShort;
      els.aiMeta.textContent = state.training ? aiLabel() + ' · 预估 ' + aiRank : (dan ? 'KataGo · 等你落子' : '白棋 · 等你落子');
      els.humanMeta.textContent = '第 ' + (moves + 1) + ' 手 · 轮到你';
    } else if (humanTurn) {
      els.statusEyebrow.textContent = 'YOUR TURN';
      els.statusTitle.textContent = '轮到你落子';
      els.statusSub.textContent = '执黑 · 第 ' + (moves + 1) + ' 手';
      els.scoreHint.textContent = aiRankShort;
      if (state.training && state.lastTrainingMove) {
        els.aiMeta.textContent =
          '上一手 ' + (state.lastTrainingMove.move < 0 ? '虚手' : coordName(state.lastTrainingMove.move)) +
          ' · 本手 ' + Math.round((state.lastTrainingMove.quality || 0) * 100) + ' 分';
      } else {
        els.aiMeta.textContent = state.lastAIStats
          ? '上一手 ' + (state.lastAIStats.move < 0 ? '虚手' : coordName(state.lastAIStats.move)) +
            (state.lastAIStats.opening
              ? ' · 开局定式'
              : state.training
                ? ' · 参考 ' + numberFormat.format(state.lastAIStats.playouts) + ' 次'
                : state.lastAIStats.katago
                  ? ' · ' + numberFormat.format(state.lastAIStats.playouts) + ' 次搜索 · ' +
                    Number(state.lastAIStats.elapsed || 0).toFixed(1) + ' 秒'
                  : ' · ' + numberFormat.format(state.lastAIStats.playouts) + ' 次模拟')
          : (state.training ? aiLabel() + ' · 预估 ' + aiRank : (dan ? 'KataGo · 等你落子' : '白棋 · 等你落子'));
      }
      els.humanMeta.textContent = '第 ' + (moves + 1) + ' 手 · 轮到你';
    } else {
      els.statusEyebrow.textContent = 'AI TURN';
      els.statusTitle.textContent = '等' + aiLabel() + '落子';
      els.statusSub.textContent = '第 ' + (moves + 1) + ' 手';
      els.scoreHint.textContent = aiRankShort;
      els.aiMeta.textContent = state.training ? aiLabel() + ' · 预估 ' + aiRank : (dan ? 'KataGo' : '白棋');
      els.humanMeta.textContent = '等待 AI';
    }

    els.capturesText.textContent = g.captures[HUMAN] + ' / ' + g.captures[AI];
    els.humanCaptureCount.textContent = String(g.captures[HUMAN]);
    els.aiCaptureCount.textContent = String(g.captures[AI]);
    els.moveNumberText.textContent = String(moves);

    const canAct = phase === 'playing' && g.turn === HUMAN && !state.thinking && !state.selfPlay && !state.teaching;
    els.hintBtn.disabled = !canAct || state.hintLoading;
    els.passBtn.disabled = !canAct;
    els.undoBtn.disabled = !g.history.length || state.selfPlay || state.teaching;
    els.hintBtn.classList.toggle('is-loading', state.hintLoading);

    const hintLabel = els.hintBtn.querySelector('.btn-copy strong');
    const hintSub = els.hintBtn.querySelector('.btn-copy small');
    if (state.hintLoading) {
      hintLabel.textContent = '推演中…';
      hintSub.textContent = '正在比较候选点';
    } else if (state.recs.length) {
      hintLabel.textContent = '重新推演';
      hintSub.textContent = '三个候选 · 分色标注';
    } else {
      hintLabel.textContent = '推荐手';
      hintSub.textContent = dan ? '本地快速候选 · 方向参考' : '三手候选 · 分色标注';
    }

    els.boardThinking.hidden = !(state.thinking || state.selfPlayThinking || state.teachingThinking);
    els.board.classList.toggle('is-thinking', state.thinking || state.selfPlayThinking || state.teachingThinking);
    if (state.teachingThinking) {
      els.thinkingText.textContent = '小隅正在想 · 第 ' + (moves + 1) + ' 手';
    } else if (state.thinking) {
      if (state.teaching) {
        els.thinkingText.textContent = 'KataGo 正在应手 · ' + state.teachingVisits + ' 次搜索';
      } else {
        els.thinkingText.textContent = state.training
          ? aiLabel() + '推演中 · 预估 ' + aiRank
          : dan
            ? 'KataGo 正在思考 · ' + aiRank + ' · 可能需要几秒'
            : '弈白推演中 · ' + aiRank + (kyuRank() >= 10 ? '' : ' · 可能需要几秒');
      }
    }
  }

  function renderAdvice() {
    const show = state.hintLoading || state.recs.length > 0;
    els.advicePanel.hidden = !show;
    if (!show) return;

    els.adviceLoading.hidden = !state.hintLoading;
    els.adviceList.hidden = state.hintLoading || !state.recs.length;
    els.adviceLegend.hidden = state.hintLoading || !state.recs.length;
    els.adviceFoot.hidden = state.hintLoading || !state.recs.length;

    if (state.hintLoading) {
      els.adviceList.innerHTML = '';
      return;
    }

    const rows = state.recs.map(function (rec, i) {
      const quality = Math.max(1, Math.min(100, rec.quality || 100 - i * 8));
      const win = Number.isFinite(rec.winRate) ? Math.round(rec.winRate * 100) : null;
      const meta =
        '模拟 ' + numberFormat.format(rec.visits) + ' 次' +
        (win == null ? '' : ' · 胜率 ' + win + '%');
      return (
        '<button class="advice-item" type="button" data-tone="' + i + '" data-move="' + rec.move + '" aria-label="' +
        REC_LABELS[i] + ' ' + rec.coord + '，推荐度 ' + quality + '">' +
        '<span class="advice-rank rank-' + i + '">' + (i + 1) + '</span>' +
        '<span class="advice-coord">' + rec.coord + '</span>' +
        '<span class="advice-detail"><span class="advice-label">' + REC_LABELS[i] +
        '<em>' + meta + '</em></span><span class="advice-bar"><i style="width:' + quality + '%"></i></span></span>' +
        '<span class="advice-score">' + quality + '<small>推荐度</small></span>' +
        '</button>'
      );
    });
    els.adviceList.innerHTML = rows.join('');

    const stats = state.recStats || { playouts: 0, elapsed: 0 };
    const source = isDanLevel() && !state.training
      ? '本地快速推荐（段位应手由 KataGo 负责）'
      : '最高强度';
    els.adviceStats.textContent =
      source + ' · ' + numberFormat.format(stats.playouts) + ' 次推演 · ' +
      (stats.elapsed / 1000).toFixed(1) + ' 秒';
  }

  function renderScoring() {
    const scoring = state.game.phase === 'scoring' && !state.reviewMode && !state.tsumegoMode;
    els.scoringCard.hidden = !scoring;
    if (!scoring) return;
    const score = state.game.score();
    els.blackPreview.textContent = score.blackTotal.toFixed(1);
    els.whitePreview.textContent = score.whiteTotal.toFixed(1);
  }

  function renderHistory() {
    const history = state.game.history;
    els.historyCount.textContent = history.length + ' 手';
    if (!history.length) {
      els.moveList.innerHTML =
        '<div class="history-empty"><span class="empty-mark">弈</span><p>第一手由你落下</p></div>';
      return;
    }
    const rows = history.map(function (h, i) {
      const isPass = h.move < 0;
      const note = isPass ? 'PASS' : h.captured ? '提 ' + h.captured : '';
      return (
        '<div class="move-row' + (i === history.length - 1 ? ' is-last' : '') + (isPass ? ' is-pass' : '') + '">' +
        '<span class="move-no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="move-stone ' + (h.turn === HUMAN ? 'black' : 'white') + '"></span>' +
        '<span class="move-coord">' + (isPass ? '虚手' : coordName(h.move)) + '</span>' +
        '<span class="move-note">' + note + '</span>' +
        '</div>'
      );
    });
    els.moveList.innerHTML = rows.join('');
    els.moveList.scrollTop = els.moveList.scrollHeight;
  }

  function estimateWinrate(score, size, empty, moveNumber) {
    if (moveNumber === 0) return 0.5;
    const diff = score.blackTotal - score.whiteTotal;
    const scale = size === 19
      ? 6 + empty * 0.075
      : size === 13
        ? 4.5 + empty * 0.11
        : 5 + empty * 0.2;
    const value = 1 / (1 + Math.exp(-diff / Math.max(0.8, scale)));
    return Math.max(0.02, Math.min(0.98, value));
  }

  function currentEvalEntry() {
    const g = state.game;
    const score = g.score();
    const n = g.history.length;
    const empty = Go.emptyCount(g.board);
    const win = estimateWinrate(score, g.size, empty, n);
    return {
      n: n,
      black: score.blackTotal,
      white: score.whiteTotal,
      diff: score.blackTotal - score.whiteTotal,
      win: win,
      winSource: 'local',
      katagoWin: null,
      evalPending: false,
      blackStones: score.blackStones,
      whiteStones: score.whiteStones,
      blackTerritory: score.blackTerritory,
      whiteTerritory: score.whiteTerritory,
      komi: score.komi,
    };
  }

  function clearKataEvalQueue() {
    state.kataEvalQueue = [];
    state.kataEvalBusy = false;
    state.kataEvalToken++;
  }

  function queueKataEval(entry) {
    if (!entry || entry.katagoWin != null || entry.evalPending) return;
    if (!state.katago || !state.katago.ready) return;
    entry.evalPending = true;
    state.kataEvalQueue.push(entry);
    pumpKataEval();
  }

  function queuePendingEvals() {
    for (let i = 0; i < state.evalHistory.length; i++) queueKataEval(state.evalHistory[i]);
  }

  function movesForEval(n) {
    return state.game.history.slice(0, n).map(function (h) {
      return {
        color: h.turn === Go.BLACK ? 'B' : 'W',
        move: h.move < 0 ? 'pass' : coordName(h.move),
      };
    });
  }

  async function pumpKataEval() {
    if (state.kataEvalBusy) return;
    if (!state.katago || !state.katago.ready) return;
    const entry = state.kataEvalQueue.shift();
    if (!entry) return;
    const token = state.kataEvalToken;
    state.kataEvalBusy = true;
    try {
      const response = await fetch(KATAGO_API + '/api/katago/eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          size: state.game.size,
          komi: state.game.komi,
          history: movesForEval(entry.n),
        }),
      });
      const data = await response.json();
      if (token !== state.kataEvalToken) return;
      if (!response.ok || !data.ok) throw new Error(data.error || 'KataGo 胜率评估失败');
      const current = state.evalHistory.find(function (item) { return item.n === entry.n; });
      if (current) {
        current.katagoWin = Number(data.blackWin);
        current.win = Number(data.blackWin);
        current.winSource = 'katago';
        current.evalPending = false;
        current.whiteLead = Number.isFinite(Number(data.whiteLead)) ? Number(data.whiteLead) : null;
        renderWinrate();
      }
    } catch (error) {
      if (token === state.kataEvalToken) {
        entry.evalPending = false;
        state.katago.ready = false;
        state.kataEvalQueue = [];
        renderWinrate();
      }
    } finally {
      if (token === state.kataEvalToken) {
        state.kataEvalBusy = false;
        if (state.katago.ready) pumpKataEval();
      }
    }
  }

  function syncEvalHistory() {
    const entry = currentEvalEntry();
    if (!state.evalHistory.length) {
      state.evalHistory.push(entry);
      queueKataEval(entry);
      return;
    }
    while (state.evalHistory.length && state.evalHistory[state.evalHistory.length - 1].n > entry.n) {
      state.evalHistory.pop();
    }
    if (!state.evalHistory.length) {
      state.evalHistory.push(entry);
      queueKataEval(entry);
      return;
    }
    const last = state.evalHistory[state.evalHistory.length - 1];
    if (last.n < entry.n) {
      state.evalHistory.push(entry);
      queueKataEval(entry);
    } else {
      entry.katagoWin = last.katagoWin;
      entry.win = last.katagoWin != null ? last.katagoWin : last.win;
      entry.winSource = last.winSource;
      entry.evalPending = last.evalPending;
      entry.whiteLead = last.whiteLead;
      state.evalHistory[state.evalHistory.length - 1] = entry;
      queueKataEval(entry);
    }
  }

  function renderPosition() {
    const entry = state.evalHistory[state.evalHistory.length - 1] || currentEvalEntry();
    const g = state.game;
    const setupOnly = state.teaching && g.history.length === 0;
    if (setupOnly) {
      els.liveBlack.textContent = '让 ' + state.handicapPoints.length + ' 子';
      els.liveWhite.textContent = '—';
      els.liveLead.textContent = 'KataGo 先行';
      els.liveLead.classList.remove('is-white');
      els.liveScore.title = '指导棋开局：小隅执黑，受让 ' + state.handicapPoints.length + ' 子；下一步由 KataGo 白棋落子。';
      els.territoryToggle.classList.toggle('is-active', state.showTerritory);
      els.territoryToggle.setAttribute('aria-pressed', state.showTerritory ? 'true' : 'false');
      els.territoryToggle.querySelector('span').textContent = state.showTerritory ? '隐藏实地' : '显示实地';
      els.selfPlayQuickBtn.hidden = !(state.selfPlay || state.teaching);
      els.selfPlayQuickBtn.textContent = state.teaching ? '停止指导棋' : state.sparring ? '停止对练' : '停止自弈';
      return;
    }
    els.liveBlack.textContent = entry.black.toFixed(1);
    els.liveWhite.textContent = entry.white.toFixed(1);
    const lead = entry.black - entry.white;
    if (Math.abs(lead) < 0.05) {
      els.liveLead.textContent = '持平';
      els.liveLead.classList.remove('is-white');
    } else if (lead > 0) {
      els.liveLead.textContent = '黑 +' + lead.toFixed(1);
      els.liveLead.classList.remove('is-white');
    } else {
      els.liveLead.textContent = '白 +' + Math.abs(lead).toFixed(1);
      els.liveLead.classList.add('is-white');
    }
    els.liveScore.title =
      '中国规则实时预估：黑 ' + entry.blackStones + ' 子 + ' + entry.blackTerritory + ' 地；白 ' +
      entry.whiteStones + ' 子 + ' + entry.whiteTerritory + ' 地 + 贴目 ' + Number(entry.komi).toFixed(1) + '。' +
      '死子和未定边界会让预估变化。';
    const on = state.showTerritory || g.phase === 'scoring';
    els.territoryToggle.classList.toggle('is-active', on);
    els.territoryToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    els.territoryToggle.querySelector('span').textContent = on ? '隐藏实地' : '显示实地';
    els.selfPlayQuickBtn.hidden = !(state.selfPlay || state.teaching);
    els.selfPlayQuickBtn.textContent = state.teaching ? '停止指导棋' : state.sparring ? '停止对练' : '停止自弈';
  }

  function chartXMax() {
    const fixed = state.boardSize === 19 ? 400 : state.boardSize === 13 ? 250 : 120;
    const last = state.evalHistory[state.evalHistory.length - 1];
    return last && last.n > fixed ? Math.ceil(last.n / 50) * 50 : fixed;
  }

  function winrateAt(n) {
    const data = state.evalHistory;
    if (!data.length) return null;
    if (n <= data[0].n) return { n: data[0].n, win: data[0].win, source: data[0].winSource };
    for (let i = 1; i < data.length; i++) {
      const prev = data[i - 1];
      const next = data[i];
      if (n <= next.n) {
        if (n === next.n) return { n: n, win: next.win, source: next.winSource };
        const t = (n - prev.n) / Math.max(1, next.n - prev.n);
        return {
          n: n,
          win: prev.win + (next.win - prev.win) * t,
          source: prev.winSource === 'katago' && next.winSource === 'katago'
            ? 'katago'
            : prev.winSource === 'local' && next.winSource === 'local'
              ? 'local'
              : 'mixed',
        };
      }
    }
    const last = data[data.length - 1];
    if (n > last.n) return { n: n, win: null, source: 'future' };
    return { n: last.n, win: last.win, source: last.winSource };
  }

  function hideWinrateHover(restoreNow) {
    els.winrateHoverLine.hidden = true;
    els.winrateHoverPoint.hidden = true;
    els.winrateTooltip.hidden = true;
    if (restoreNow !== false) {
      const last = state.evalHistory[state.evalHistory.length - 1];
      if (last) els.winrateNow.textContent = '黑 ' + Math.round(last.win * 100) + '%';
    }
  }

  function onWinrateHover(event) {
    const data = state.evalHistory;
    if (!data.length) return;
    const svg = els.winrateSvg || document.getElementById('winrateSvg');
    if (!svg) return;
    const xMax = chartXMax();
    const x0 = 8;
    const x1 = 292;
    const yTop = 8;
    const yBottom = 104;
    const rect = svg.getBoundingClientRect();
    const svgX = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 300;
    if (svgX < x0 || svgX > x1) {
      hideWinrateHover(true);
      return;
    }
    const n = Math.round(((svgX - x0) / (x1 - x0)) * xMax);
    const point = winrateAt(n);
    if (!point) return;
    const px = x0 + (n / xMax) * (x1 - x0);
    els.winrateHoverLine.hidden = false;
    els.winrateHoverLine.setAttribute('x1', px.toFixed(1));
    els.winrateHoverLine.setAttribute('x2', px.toFixed(1));

    if (point.source === 'future' || point.win == null) {
      els.winrateHoverPoint.hidden = true;
      els.winrateTooltip.innerHTML =
        '<b>第 ' + n + ' 手 · 暂无评估</b>' +
        '<small>还没下到这一手</small>';
      els.winrateTooltip.hidden = false;
    } else {
      const py = yTop + (1 - point.win) * (yBottom - yTop);
      els.winrateHoverPoint.hidden = false;
      els.winrateHoverPoint.setAttribute('cx', px.toFixed(1));
      els.winrateHoverPoint.setAttribute('cy', py.toFixed(1));
      els.winrateNow.textContent = '黑 ' + Math.round(point.win * 100) + '%';
      const sourceText = point.source === 'katago'
        ? 'KataGo 网络胜率'
        : point.source === 'mixed'
          ? 'KataGo / 本地估算混合'
          : (state.katago.ready ? '本地估算 · 该点评估中' : '本地估算 · KataGo 未连接');
      els.winrateTooltip.innerHTML =
        '<b>第 ' + n + ' 手 · 黑 ' + Math.round(point.win * 100) + '%</b>' +
        '<small>白 ' + Math.round((1 - point.win) * 100) + '% · ' + sourceText + '</small>';
      els.winrateTooltip.hidden = false;
    }

    const card = els.winrateTooltip.closest('.winrate-card') || svg.closest('.winrate-card');
    if (card) {
      const cardRect = card.getBoundingClientRect();
      const left = Math.max(58, Math.min(cardRect.width - 58, event.clientX - cardRect.left));
      const top = Math.max(48, event.clientY - cardRect.top - 10);
      els.winrateTooltip.style.left = left + 'px';
      els.winrateTooltip.style.top = top + 'px';
    }
  }

  function renderWinrate() {
    const data = state.evalHistory;
    if (!data.length) return;
    const last = data[data.length - 1];
    const pct = Math.round(last.win * 100);
    els.winrateNow.textContent = '黑 ' + pct + '%';
    const xMax = chartXMax();
    const x0 = 8;
    const x1 = 292;
    const yTop = 8;
    const yBottom = 104;
    const innerH = yBottom - yTop;
    const points = data.map(function (item) {
      return {
        x: x0 + (item.n / xMax) * (x1 - x0),
        y: yTop + (1 - item.win) * innerH,
      };
    });
    let line;
    let area;
    if (points.length < 2) {
      const y = yTop + (1 - last.win) * innerH;
      line = 'M' + x0 + ' ' + y.toFixed(1) + ' L' + x1 + ' ' + y.toFixed(1);
      area = 'M' + x0 + ' ' + y.toFixed(1) + ' L' + x0 + ' ' + yBottom +
        ' L' + x1 + ' ' + yBottom + ' L' + x1 + ' ' + y.toFixed(1) + ' Z';
      els.winratePoint.setAttribute('cx', String(x0));
      els.winratePoint.setAttribute('cy', y.toFixed(1));
    } else {
      line = points.map(function (p, i) {
        return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
      }).join(' ');
      const first = points[0];
      const final = points[points.length - 1];
      area = line + ' L' + final.x.toFixed(1) + ' ' + yBottom +
        ' L' + first.x.toFixed(1) + ' ' + yBottom + ' Z';
      els.winratePoint.setAttribute('cx', final.x.toFixed(1));
      els.winratePoint.setAttribute('cy', final.y.toFixed(1));
    }
    els.winrateLine.setAttribute('d', line);
    els.winrateArea.setAttribute('d', area);
    els.chartMidMove.textContent = Math.round(xMax / 2) + ' 手';
    els.chartMaxMove.textContent = xMax + ' 手';
    const kataCount = data.filter(function (item) { return item.winSource === 'katago'; }).length;
    if (!kataCount) {
      els.chartNote.textContent = state.katago.ready
        ? 'KataGo 评估中 · 当前显示本地估算'
        : 'KataGo 未连接 · 当前显示本地目差估算';
    } else if (kataCount < data.length) {
      els.chartNote.textContent = 'KataGo 网络胜率 · 部分点评估中';
    } else {
      els.chartNote.textContent = 'KataGo 网络胜率 · 单次网络评估，非搜索胜率';
    }
    if (!els.winrateHoverLine.hidden) {
      // 数据更新时让悬浮线保持可见，但重新对齐。
      const n = Number(els.winrateHoverPoint.getAttribute('cx'));
      const approx = Math.round(((n - x0) / (x1 - x0)) * xMax);
      const point = winrateAt(approx);
      if (point) {
        const px = x0 + (approx / xMax) * (x1 - x0);
        const py = yTop + (1 - point.win) * innerH;
        els.winrateHoverLine.setAttribute('x1', px.toFixed(1));
        els.winrateHoverLine.setAttribute('x2', px.toFixed(1));
        els.winrateHoverPoint.setAttribute('cx', px.toFixed(1));
        els.winrateHoverPoint.setAttribute('cy', py.toFixed(1));
      }
    }
  }

  function toggleTerritory() {
    state.showTerritory = !state.showTerritory;
    writeStorage('yiyu.territory', state.showTerritory ? 1 : 0);
    renderPosition();
    drawBoard();
  }

  function updateCellLabels() {
    const g = state.game;
    const recMap = new Map();
    state.recs.forEach(function (rec, i) {
      recMap.set(rec.move, i);
    });
    state.buttons.forEach(function (button, i) {
      const v = g.board[i];
      let label = coordName(i) + '，';
      if (v === HUMAN) label += '黑棋';
      else if (v === AI) label += '白棋';
      else label += '空';
      if (g.phase === 'scoring' && v !== Go.EMPTY) label += '，点击标记死子';
      if (recMap.has(i)) label += '，引擎' + REC_LABELS[recMap.get(i)];
      if (state.hover === i) label += '，当前';
      button.setAttribute('aria-label', label);
      button.classList.toggle('is-hint-point', recMap.has(i));
    });
  }

  /* ---------- 棋盘绘制 ---------- */

  function measureBoard() {
    const rect = els.board.getBoundingClientRect();
    const px = Math.round(rect.width);
    if (!px) return;
    const size = state.game.size;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    els.canvas.width = Math.round(px * dpr);
    els.canvas.height = Math.round(px * dpr);
    const margin = Math.max(size >= 19 ? 20 : 24, px * (size >= 19 ? 0.075 : 0.085));
    const cell = (px - margin * 2) / (size - 1);
    state.view = { w: px, margin: margin, cell: cell, dpr: dpr };

    const stepPct = (cell / px) * 100;
    state.buttons.forEach(function (button, i) {
      const x = margin + (i % size) * cell;
      const y = margin + Math.floor(i / size) * cell;
      button.style.left = (x / px) * 100 + '%';
      button.style.top = (y / px) * 100 + '%';
      button.style.width = Math.max(stepPct * 1.06, 14 / px * 100) + '%';
    });
    drawBoard();
  }

  function drawControlDiamonds(ctx, margin, cell, size) {
    const data = state.lifeNetData;
    if (!data || !data.control) return;
    const values = data.control.values;
    const threshold = data.control.threshold;
    const g = state.game;
    for (let i = 0; i < values.length; i++) {
      if (g.board[i] !== Go.EMPTY) continue;
      const value = values[i];
      const strength = Math.abs(value);
      if (strength < threshold) continue;
      const t = Math.min(1, (strength - threshold) / Math.max(0.01, 1 - threshold));
      const x = margin + (i % size) * cell;
      const y = margin + Math.floor(i / size) * cell;
      const r = cell * (0.06 + 0.19 * t);
      const black = value > 0;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
      ctx.fillStyle = black
        ? 'rgba(16, 24, 18, ' + (0.20 + 0.35 * t).toFixed(2) + ')'
        : 'rgba(255, 250, 236, ' + (0.30 + 0.45 * t).toFixed(2) + ')';
      ctx.fill();
      ctx.strokeStyle = black
        ? 'rgba(246, 235, 208, ' + (0.18 + 0.28 * t).toFixed(2) + ')'
        : 'rgba(58, 42, 20, ' + (0.24 + 0.38 * t).toFixed(2) + ')';
      ctx.lineWidth = Math.max(0.7, cell * 0.022);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLifeNetGroupLabels(ctx, margin, cell, size) {
    const data = state.lifeNetData;
    if (!data || !data.groups.length) return;
    const palette = {
      alive: 'rgba(132, 212, 178, 0.96)',
      dead: 'rgba(225, 145, 116, 0.96)',
      unsettled: 'rgba(235, 202, 132, 0.96)',
    };
    const labels = { alive: '活', dead: '死', unsettled: '未' };
    const groups = data.groups.slice().sort(function (a, b) {
      return b.confidence - a.confidence;
    }).slice(0, 6);
    const font = '600 ' + Math.max(7, Math.round(cell * 0.2)) + 'px "Noto Serif SC", serif';
    for (let i = 0; i < groups.length; i++) {
      const grp = groups[i];
      if (grp.confidence < 0.4) continue;
      let sx = 0;
      let sy = 0;
      for (const st of grp.stones) {
        sx += margin + (st % size) * cell;
        sy += margin + Math.floor(st / size) * cell;
      }
      const x = sx / grp.stones.length;
      const y = sy / grp.stones.length;
      const text = labels[grp.status] || '未';
      ctx.save();
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(2, cell * 0.07);
      ctx.strokeStyle = 'rgba(12, 22, 16, 0.88)';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = palette[grp.status] || palette.unsettled;
      ctx.fillText(text, x, y);
      ctx.restore();
    }
  }

  function drawTsumegoHint(ctx, margin, cell, size) {
    if (!state.tsumegoMode || state.tsumegoHint < 0) return;
    const i = state.tsumegoHint;
    if (i < 0 || i >= size * size) return;
    const x = margin + (i % size) * cell;
    const y = margin + Math.floor(i / size) * cell;
    const r = cell * 0.36;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(249, 211, 130, 0.95)';
    ctx.lineWidth = Math.max(1.5, cell * 0.06);
    ctx.stroke();
    ctx.fillStyle = 'rgba(249, 211, 130, 0.12)';
    ctx.fill();
    ctx.restore();
  }

  function drawBoard(now) {
    const view = state.view;
    if (!view) return;
    const canvas = els.canvas;
    const ctx = canvas.getContext('2d');
    const w = view.w;
    const margin = view.margin;
    const cell = view.cell;
    const dpr = view.dpr;
    const g = state.game;
    const size = g.size;
    const geo = g.geo;
    const n = geo.n;
    const time = now == null ? performance.now() : now;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, w);

    const letterFont = size >= 19
      ? Math.max(7.5, Math.min(10, w * 0.014))
      : Math.max(9, Math.min(12, w * 0.0165));
    const coordColor = 'rgba(66, 43, 16, 0.58)';
    ctx.fillStyle = coordColor;
    ctx.font = '500 ' + letterFont + 'px "Songti SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < size; i++) {
      const x = margin + i * cell;
      const y = margin + i * cell;
      ctx.fillText(geo.letters[i], x, margin * 0.43);
      ctx.fillText(geo.letters[i], x, w - margin * 0.24);
      ctx.fillText(String(size - i), margin * 0.36, y);
      ctx.fillText(String(size - i), w - margin * 0.22, y);
    }

    ctx.strokeStyle = 'rgba(61, 40, 15, 0.57)';
    ctx.lineWidth = Math.max(0.75, w * 0.00135);
    for (let i = 0; i < size; i++) {
      const pos = margin + i * cell;
      ctx.beginPath();
      ctx.moveTo(margin, pos);
      ctx.lineTo(w - margin, pos);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos, margin);
      ctx.lineTo(pos, w - margin);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(54, 35, 12, 0.75)';
    geo.stars.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(margin + p[0] * cell, margin + p[1] * cell, Math.max(1.8, cell * 0.075), 0, Math.PI * 2);
      ctx.fill();
    });

    if ((state.showTerritory || g.phase === 'scoring') && !(state.showLifeNet && state.lifeNetData)) {
      const owners = territoryOwners(g.board, g.dead);
      for (let i = 0; i < n; i++) {
        if (!owners[i] || g.board[i] !== Go.EMPTY) continue;
        const x = margin + (i % size) * cell;
        const y = margin + Math.floor(i / size) * cell;
        const r = Math.max(2.2, Math.min(5.5, cell * 0.08));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = owners[i] === HUMAN ? 'rgba(18, 25, 18, 0.52)' : 'rgba(255, 252, 242, 0.82)';
        ctx.fillRect(-r, -r, r * 2, r * 2);
        if (owners[i] !== HUMAN) {
          ctx.strokeStyle = 'rgba(63, 48, 27, 0.3)';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(-r, -r, r * 2, r * 2);
        }
        ctx.restore();
      }
    }

    if (state.showLifeNet && state.lifeNetData && !state.tsumegoMode) {
      drawControlDiamonds(ctx, margin, cell, size);
    }

    const recMap = new Map();
    state.recs.forEach(function (rec, i) {
      recMap.set(rec.move, i);
    });
    state.recs.forEach(function (rec, i) {
      if (rec.move < 0 || g.board[rec.move] !== Go.EMPTY) return;
      drawRecommendation(ctx, rec, i, margin, cell, w, size);
    });

    const stoneRadius = cell * 0.445;
    for (let i = 0; i < n; i++) {
      const color = g.board[i];
      if (!color) continue;
      const x = margin + (i % size) * cell;
      const y = margin + Math.floor(i / size) * cell;
      let scale = 1;
      let alpha = 1;
      if (state.anim && state.anim.index === i) {
        const p = Math.min(1, (time - state.anim.start) / 190);
        scale = easeOutBack(p);
        if (p >= 1) state.anim = null;
      }
      const dead = g.phase === 'scoring' && g.dead.has(i);
      if (dead) alpha = 0.3;
      drawStone(ctx, x, y, stoneRadius, color, scale, alpha);
      if (dead) {
        ctx.save();
        ctx.strokeStyle = 'rgba(140, 49, 33, 0.9)';
        ctx.lineWidth = Math.max(1.4, stoneRadius * 0.13);
        ctx.lineCap = 'round';
        const d = stoneRadius * 0.48;
        ctx.beginPath();
        ctx.moveTo(x - d, y - d);
        ctx.lineTo(x + d, y + d);
        ctx.moveTo(x + d, y - d);
        ctx.lineTo(x - d, y + d);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (state.showLifeNet && state.lifeNetData && !state.tsumegoMode) {
      drawLifeNetGroupLabels(ctx, margin, cell, size);
    }

    if (g.phase !== 'scoring' && g.lastMove >= 0 && g.board[g.lastMove] && !(state.anim && state.anim.index === g.lastMove)) {
      const x = margin + (g.lastMove % size) * cell;
      const y = margin + Math.floor(g.lastMove / size) * cell;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.2, stoneRadius * 0.21), 0, Math.PI * 2);
      ctx.fillStyle = g.board[g.lastMove] === HUMAN ? 'rgba(245, 238, 218, 0.92)' : 'rgba(23, 27, 22, 0.9)';
      ctx.fill();
    }

    drawTsumegoHint(ctx, margin, cell, size);

    if (state.hover >= 0 && g.phase === 'scoring' && g.board[state.hover]) {
      const group = g.group(state.hover);
      ctx.save();
      ctx.strokeStyle = 'rgba(249, 224, 169, 0.75)';
      ctx.lineWidth = 1.6;
      group.stones.forEach(function (s) {
        const x = margin + (s % size) * cell;
        const y = margin + Math.floor(s / size) * cell;
        ctx.beginPath();
        ctx.arc(x, y, stoneRadius + 2.2, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    } else if (
      state.hover >= 0 &&
      g.phase === 'playing' &&
      g.turn === HUMAN &&
      !state.thinking &&
      g.board[state.hover] === Go.EMPTY
    ) {
      const x = margin + (state.hover % size) * cell;
      const y = margin + Math.floor(state.hover / size) * cell;
      if (g.isLegal(state.hover)) {
        drawStone(ctx, x, y, stoneRadius, HUMAN, 1, 0.36);
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(150, 55, 37, 0.7)';
        ctx.lineWidth = 2;
        const d = cell * 0.19;
        ctx.beginPath();
        ctx.moveTo(x - d, y - d);
        ctx.lineTo(x + d, y + d);
        ctx.moveTo(x + d, y - d);
        ctx.lineTo(x - d, y + d);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (state.anim) {
      if (!state.animFrame) {
        state.animFrame = window.requestAnimationFrame(function (t) {
          state.animFrame = 0;
          drawBoard(t);
        });
      }
    }
  }

  function easeOutBack(p) {
    const c = 1.45;
    return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
  }

  function drawStone(ctx, x, y, radius, color, scale, alpha) {
    const r = Math.max(0.1, radius * (scale == null ? 1 : scale));
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.shadowColor = 'rgba(22, 13, 4, 0.42)';
    ctx.shadowBlur = Math.max(2, r * 0.32);
    ctx.shadowOffsetY = Math.max(1, r * 0.16);
    let grad;
    if (color === HUMAN) {
      grad = ctx.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.04, x, y, r);
      grad.addColorStop(0, '#686b63');
      grad.addColorStop(0.28, '#373b35');
      grad.addColorStop(0.68, '#171b16');
      grad.addColorStop(1, '#050805');
    } else {
      grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.04, x, y, r);
      grad.addColorStop(0, '#fffef8');
      grad.addColorStop(0.42, '#f0eadc');
      grad.addColorStop(0.78, '#d7cdbb');
      grad.addColorStop(1, '#b3a995');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = Math.max(0.55, r * 0.045);
    ctx.strokeStyle = color === HUMAN ? 'rgba(255, 255, 255, 0.08)' : 'rgba(86, 75, 56, 0.34)';
    ctx.stroke();
    if (color === HUMAN) {
      ctx.beginPath();
      ctx.arc(x - r * 0.27, y - r * 0.31, r * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRecommendation(ctx, rec, index, margin, cell, w, boardSize) {
    const x = margin + (rec.move % boardSize) * cell;
    const y = margin + Math.floor(rec.move / boardSize) * cell;
    const color = REC_COLORS[index] || REC_COLORS[2];
    const hovered = state.hover === rec.move;
    const r = cell * (hovered ? 0.45 : 0.39);
    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, r * 1.28, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(color, hovered ? 0.18 : 0.12);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = hovered ? 3 : 2.2;
    ctx.stroke();

    const dirX = x < w / 2 ? 1 : -1;
    const dirY = y < w / 2 ? 1 : -1;
    const bx = x + dirX * cell * 0.37;
    const by = y + dirY * cell * 0.37;
    const br = Math.max(6, cell * 0.135);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.72)';
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '600 ' + Math.max(8, br * 1.12) + 'px "Songti SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), bx, by + 0.3);
    ctx.restore();
  }

  function hexToRgba(hex, alpha) {
    const value = hex.replace('#', '');
    const n = parseInt(value, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function territoryOwners(board, dead) {
    const geo = boardGeo();
    const n = geo.n;
    const b = board.slice();
    if (dead && dead.size) {
      dead.forEach(function (i) {
        b[i] = Go.EMPTY;
      });
    }
    const owner = new Int8Array(n);
    const seen = new Uint8Array(n);
    for (let start = 0; start < n; start++) {
      if (b[start] !== Go.EMPTY || seen[start]) continue;
      const region = [];
      const stack = [start];
      seen[start] = 1;
      let black = false;
      let white = false;
      while (stack.length) {
        const i = stack.pop();
        region.push(i);
        geo.neighbors[i].forEach(function (nb) {
          if (b[nb] === Go.EMPTY) {
            if (!seen[nb]) {
              seen[nb] = 1;
              stack.push(nb);
            }
          } else if (b[nb] === HUMAN) black = true;
          else white = true;
        });
      }
      if (black && !white) region.forEach(function (i) { owner[i] = HUMAN; });
      else if (white && !black) region.forEach(function (i) { owner[i] = AI; });
    }
    return owner;
  }

  /* ---------- 棋盘按钮 ---------- */

  function buildIntersections() {
    const geo = boardGeo();
    els.intersections.innerHTML = '';
    state.buttons = [];
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < geo.n; i++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'intersection';
      button.dataset.index = String(i);
      button.tabIndex = i === 0 ? 0 : -1;
      button.setAttribute('aria-label', Go.coordName(i, geo));
      fragment.appendChild(button);
      state.buttons.push(button);
    }
    els.intersections.appendChild(fragment);
  }

  function indexFromEvent(event) {
    const button = event.target.closest ? event.target.closest('.intersection') : null;
    return button ? Number(button.dataset.index) : -1;
  }

  function onBoardPointer(event) {
    const index = indexFromEvent(event);
    if (index < 0) return;
    if (state.hover !== index) {
      state.hover = index;
      updateCellLabels();
      drawBoard();
    }
  }

  function onBoardLeave(event) {
    if (event && event.relatedTarget && els.intersections.contains(event.relatedTarget)) return;
    if (state.hover !== -1) {
      state.hover = -1;
      updateCellLabels();
      drawBoard();
    }
  }

  function onBoardClick(event) {
    const index = indexFromEvent(event);
    if (index < 0) return;
    state.buttons.forEach(function (b) { b.tabIndex = -1; });
    const target = event.target.closest('.intersection');
    if (target) target.tabIndex = 0;
    playerMove(index);
  }

  function onBoardKeydown(event) {
    const button = event.target.closest ? event.target.closest('.intersection') : null;
    if (!button) return;
    const size = state.game.size;
    let row = Math.floor(Number(button.dataset.index) / size);
    let col = Number(button.dataset.index) % size;
    if (event.key === 'ArrowLeft') col = Math.max(0, col - 1);
    else if (event.key === 'ArrowRight') col = Math.min(size - 1, col + 1);
    else if (event.key === 'ArrowUp') row = Math.max(0, row - 1);
    else if (event.key === 'ArrowDown') row = Math.min(size - 1, row + 1);
    else return;
    event.preventDefault();
    const next = row * size + col;
    state.buttons.forEach(function (b) { b.tabIndex = -1; });
    state.buttons[next].tabIndex = 0;
    state.buttons[next].focus();
    state.hover = next;
    updateCellLabels();
    drawBoard();
  }

  /* ---------- 提示与弹窗 ---------- */

  let toastTimer = 0;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, 2600);
  }

  function setSound(on, silent) {
    state.sound = on;
    writeStorage('yiyu.sound', on ? 1 : 0);
    document.body.classList.toggle('is-muted', !on);
    els.soundBtn.setAttribute('aria-label', on ? '关闭声音' : '打开声音');
    if (on && !silent) tone(520, 0.08, 0, 0.025, 'sine');
  }

  function setupCollapsibleCards() {
    const saved = state.collapsedCards && typeof state.collapsedCards === 'object'
      ? state.collapsedCards
      : {};
    const defs = [
      { key: 'status', selector: '#statusCard', header: '.status-top', label: '状态卡' },
      { key: 'winrate', selector: '.winrate-card', header: '.winrate-head', label: '胜率走势' },
      { key: 'lifenet', selector: '#lifeNetCard', header: '.lifenet-head', label: '死活顾问' },
      { key: 'training', selector: '#trainingCard', header: '.training-head', label: '训练小隅' },
      { key: 'tsumego', selector: '#tsumegoCard', header: '.tsumego-head', label: '死活题' },
      { key: 'scoring', selector: '#scoringCard', header: '.scoring-head', label: '数子' },
      { key: 'history', selector: '.history-card', header: '.history-head', label: '棋谱' },
    ];
    for (const def of defs) {
      const card = document.querySelector(def.selector);
      if (!card || card.dataset.collapseReady === '1') continue;
      const header = card.querySelector(def.header);
      if (!header) continue;
      card.dataset.collapseReady = '1';
      const body = document.createElement('div');
      body.className = 'card-collapse-body';
      body.id = 'collapse-body-' + def.key;
      while (header.nextSibling) body.appendChild(header.nextSibling);
      card.appendChild(body);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card-collapse-btn';
      button.setAttribute('aria-controls', body.id);
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      header.appendChild(button);

      const apply = function (collapsed, persist) {
        card.classList.toggle('is-collapsed', collapsed);
        body.hidden = collapsed;
        button.setAttribute('aria-expanded', String(!collapsed));
        button.title = (collapsed ? '展开' : '收起') + def.label;
        button.setAttribute('aria-label', button.title);
        if (persist) {
          saved[def.key] = collapsed;
          state.collapsedCards = saved;
          writeJSON('yiyu.collapsed', saved);
        }
      };
      card._collapseApply = apply;
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        apply(body.hidden ? false : true, true);
      });
      apply(!!saved[def.key], false);
    }
  }

  /* ---------- 事件绑定 ---------- */

  function bindEvents() {
    els.intersections.addEventListener('pointerover', onBoardPointer);
    els.intersections.addEventListener('focusin', onBoardPointer);
    els.intersections.addEventListener('pointerout', onBoardLeave);
    els.intersections.addEventListener('focusout', onBoardLeave);
    els.intersections.addEventListener('click', onBoardClick);
    els.intersections.addEventListener('keydown', onBoardKeydown);

    els.helpBtn.addEventListener('click', function () {
      if (typeof els.helpDialog.showModal === 'function') els.helpDialog.showModal();
    });
    els.rankBadge.addEventListener('click', function () {
      if (state.training) {
        toast('小隅每回合的预估等级会随复盘和胜负变化');
      } else if (isDanLevel()) {
        toast('KataGo 段位挑战 · 需要本机 katago_server.py');
      } else {
        toast('1 级以下是本地快速 AI；1 段以上切换到 KataGo');
      }
    });

    els.difficultySlider.addEventListener('input', function () {
      state.level = Math.min(33, Math.max(0, Number(els.difficultySlider.value)));
      writeStorage('yiyu.level', state.level);
      renderDifficulty();
      renderStatus();
    });
    els.difficultySlider.addEventListener('change', function () {
      updateLevel(Number(els.difficultySlider.value));
    });

    els.winrateSvg.addEventListener('pointermove', onWinrateHover);
    els.winrateSvg.addEventListener('pointerleave', function () { hideWinrateHover(true); });
    els.winrateSvg.addEventListener('pointerdown', onWinrateHover);

    els.territoryToggle.addEventListener('click', toggleTerritory);
    els.saveKifuBtn.addEventListener('click', function () { saveKifu(true); });
    els.kifuLibBtn.addEventListener('click', openKifuDialog);
    els.kifuClose.addEventListener('click', function () { closeDialog(els.kifuDialog); });
    els.kifuImportBtn.addEventListener('click', function () { els.kifuFile.click(); });
    els.kifuFile.addEventListener('change', async function () {
      const file = els.kifuFile.files && els.kifuFile.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = parseSGF(text);
        const record = addKifuToLibrary(text, file.name, parsed);
        els.kifuFile.value = '';
        closeDialog(els.kifuDialog);
        enterReview(record, parsed);
        toast('已导入 ' + file.name);
      } catch (error) {
        els.kifuFile.value = '';
        toast('导入失败：' + error.message);
      }
    });
    els.kifuList.addEventListener('click', function (event) {
      const row = event.target.closest('.kifu-row');
      if (!row) return;
      const record = (state.kifuLibrary || []).find(function (item) { return item.id === row.dataset.id; });
      if (!record) return;
      if (event.target.closest('.kifu-open')) {
        loadKifuRecord(record);
      } else if (event.target.closest('.kifu-delete')) {
        if (!window.confirm('删除「' + record.name + '」？')) return;
        state.kifuLibrary = (state.kifuLibrary || []).filter(function (item) { return item.id !== record.id; });
        writeJSON('yiyu.kifuLibrary', state.kifuLibrary);
        renderKifuLibrary();
        toast('已删除棋谱');
      }
    });
    els.reviewFirst.addEventListener('click', function () { goToReview(0); });
    els.reviewPrev.addEventListener('click', function () { goToReview(state.reviewIndex - 1); });
    els.reviewNext.addEventListener('click', function () { goToReview(state.reviewIndex + 1); });
    els.reviewLast.addEventListener('click', function () { goToReview(state.reviewTotal); });
    els.reviewExit.addEventListener('click', exitReview);
    els.tsumegoQuickBtn.addEventListener('click', openTsumegoLibrary);
    els.tsumegoExitBtn.addEventListener('click', exitTsumego);
    els.tsumegoHintBtn.addEventListener('click', tsumegoHint);
    els.tsumegoUndoBtn.addEventListener('click', tsumegoUndo);
    els.tsumegoAnswerBtn.addEventListener('click', tsumegoAnswer);
    els.tsumegoResetBtn.addEventListener('click', tsumegoReset);
    els.tsumegoNextBtn.addEventListener('click', nextTsumego);
    els.tsumegoLibBtn.addEventListener('click', openTsumegoLibrary);
    els.tsumegoLibraryClose.addEventListener('click', function () { closeDialog(els.tsumegoDialog); });
    els.tsumegoPackFilter.addEventListener('change', function () {
      state.tsumegoFilter.pack = els.tsumegoPackFilter.value;
      renderTsumegoLibrary();
    });
    els.tsumegoThemeFilter.addEventListener('change', function () {
      state.tsumegoFilter.theme = els.tsumegoThemeFilter.value;
      renderTsumegoLibrary();
    });
    els.tsumegoStatusFilter.addEventListener('change', function () {
      state.tsumegoFilter.status = els.tsumegoStatusFilter.value;
      renderTsumegoLibrary();
    });
    els.tsumegoSearch.addEventListener('input', function () {
      state.tsumegoFilter.query = els.tsumegoSearch.value;
      renderTsumegoLibrary();
    });
    els.tsumegoLibraryList.addEventListener('click', function (event) {
      const item = event.target.closest('.tsumego-item');
      if (!item) return;
      startTsumegoFromLibrary(item.dataset.pack, Number(item.dataset.index));
    });
    els.selfPlayQuickBtn.addEventListener('click', function () {
      if (state.teaching) stopTeaching();
      else stopSelfPlay();
    });

    els.difficultyToggle.addEventListener('click', toggleDifficultyCollapsed);

    els.sizeSwitch.addEventListener('click', function (event) {
      const button = event.target.closest ? event.target.closest('button[data-size]') : null;
      if (!button) return;
      requestBoardSize(Number(button.dataset.size));
    });

    els.trainingToggle.addEventListener('click', function () {
      requestTraining(!state.training);
    });

    els.selfPlayBtn.addEventListener('click', requestSelfPlay);
    els.teacherBtn.addEventListener('click', toggleTeacherMode);
    els.teachingBtn.addEventListener('click', requestTeaching);
    els.sparringBtn.addEventListener('click', requestSparring);
    els.lifeNetToggle.addEventListener('click', toggleLifeNet);
    els.lifeNetQuickBtn.addEventListener('click', toggleLifeNet);
    els.weightsToggle.addEventListener('click', function () {
      state.showWeights = !state.showWeights;
      writeStorage('yiyu.weights', state.showWeights ? 1 : 0);
      renderWeightsPanel();
    });

    els.learnerReset.addEventListener('click', function () {
      if (!state.resetArmed) {
        state.resetArmed = true;
        els.learnerReset.textContent = '再点一次确认';
        window.clearTimeout(state.resetTimer);
        state.resetTimer = window.setTimeout(function () {
          state.resetArmed = false;
          els.learnerReset.textContent = '清空记忆';
        }, 2600);
        return;
      }
      window.clearTimeout(state.resetTimer);
      state.resetArmed = false;
      state.trainingProfile = Learner.createProfile();
      state.trainingRecords = [];
      state.lastTrainingReview = null;
      state.lastTrainingMove = null;
      saveTrainingProfile();
      els.learnerReset.textContent = '清空记忆';
      resetGame(state.boardSize, true);
      toast('小隅的记忆清空了，它又变回 25 级');
    });

    els.hintBtn.addEventListener('click', requestHint);
    els.undoBtn.addEventListener('click', undoRound);
    els.passBtn.addEventListener('click', playerPass);
    els.newBtn.addEventListener('click', openNewDialog);
    els.adviceClose.addEventListener('click', closeAdvice);
    els.adviceList.addEventListener('click', function (event) {
      const item = event.target.closest ? event.target.closest('.advice-item') : null;
      if (!item) return;
      const move = Number(item.dataset.move);
      if (move >= 0) playerMove(move);
    });
    els.confirmScoreBtn.addEventListener('click', finishScoring);

    els.soundBtn.addEventListener('click', function () {
      setSound(!state.sound);
    });

    els.resultNew.addEventListener('click', function () {
      const replay = state.selfPlayDemo;
      const teaching = isTeachingGame();
      const sparring = state.sparringDemo;
      closeDialog(els.resultDialog);
      if (teaching) startTeachingNow();
      else if (sparring) startSparringNow();
      else if (replay) startSelfPlayNow();
      else newGame(false);
    });
    els.resultReview.addEventListener('click', function () {
      closeDialog(els.resultDialog);
      undoRound();
    });
    els.resultBrowse.addEventListener('click', function () {
      closeDialog(els.resultDialog);
    });
    els.resultClose.addEventListener('click', function () {
      closeDialog(els.resultDialog);
    });

    els.newCancel.addEventListener('click', function () {
      state.pendingSize = 0;
      state.pendingTraining = null;
      state.pendingSelfPlay = false;
      state.pendingTeaching = false;
      state.pendingSparring = false;
      closeDialog(els.newDialog);
    });
    els.newDialog.addEventListener('close', function () {
      state.pendingSize = 0;
      state.pendingTraining = null;
      state.pendingSelfPlay = false;
      state.pendingTeaching = false;
      state.pendingSparring = false;
    });
    els.newConfirm.addEventListener('click', function () {
      const size = state.pendingSize;
      const training = state.pendingTraining;
      const selfPlay = state.pendingSelfPlay;
      const teaching = state.pendingTeaching;
      const sparring = state.pendingSparring;
      state.pendingSize = 0;
      state.pendingTraining = null;
      state.pendingSelfPlay = false;
      state.pendingTeaching = false;
      state.pendingSparring = false;
      closeDialog(els.newDialog);
      if (teaching) startTeachingNow();
      else if (sparring) startSparringNow();
      else if (selfPlay) startSelfPlayNow();
      else if (training !== null) applyTrainingMode(training);
      else if (size === 9 || size === 13 || size === 19) resetGame(size, false);
      else newGame(false);
    });

    [els.helpDialog, els.resultDialog, els.newDialog].forEach(function (dialog) {
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) dialog.close();
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (els.helpDialog.open || els.resultDialog.open || els.newDialog.open || (els.kifuDialog && els.kifuDialog.open)) return;
      const key = event.key.toLowerCase();
      if (state.tsumegoMode) {
        if (key === 'h') {
          event.preventDefault();
          tsumegoHint();
        } else if (key === 'z') {
          event.preventDefault();
          tsumegoUndo();
        } else if (key === 'escape') {
          event.preventDefault();
          exitTsumego();
        }
        return;
      }
      if (state.reviewMode) {
        if (key === 'arrowleft') {
          event.preventDefault();
          goToReview(state.reviewIndex - 1);
        } else if (key === 'arrowright') {
          event.preventDefault();
          goToReview(state.reviewIndex + 1);
        } else if (key === 'home') {
          event.preventDefault();
          goToReview(0);
        } else if (key === 'end') {
          event.preventDefault();
          goToReview(state.reviewTotal);
        } else if (key === 'escape') {
          event.preventDefault();
          exitReview();
        }
        return;
      }
      if (key === 'h') {
        event.preventDefault();
        requestHint();
      } else if (key === 'z') {
        event.preventDefault();
        undoRound();
      } else if (key === 'p') {
        event.preventDefault();
        playerPass();
      } else if (key === 'n') {
        event.preventDefault();
        openNewDialog();
      } else if (key === 'escape' && (state.recs.length || state.hintLoading)) {
        event.preventDefault();
        closeAdvice();
      } else if (key === '?') {
        event.preventDefault();
        if (typeof els.helpDialog.showModal === 'function') els.helpDialog.showModal();
      }
    });
  }

  /* ---------- 初始化 ---------- */

  function init() {
    buildIntersections();
    setupCollapsibleCards();
    bindEvents();
    state.worker = createWorker();
    setSound(state.sound, true);
    render();
    loadTsumegoPacks();
    fetchKataGoStatus();
    window.requestAnimationFrame(measureBoard);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function () {
        window.requestAnimationFrame(measureBoard);
      });
      ro.observe(els.board);
    } else {
      window.addEventListener('resize', measureBoard);
    }
    window.setTimeout(measureBoard, 80);
    window.setTimeout(measureBoard, 400);
  }

  init();
})();
