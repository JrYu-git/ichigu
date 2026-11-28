/* 一隅 · 围棋 — AI 后台线程（9 / 13 / 19 路） */
importScripts('engine.js', 'learner.js');

self.onmessage = function (event) {
  const data = event.data || {};
  const id = data.id;
  try {
    const board = Uint8Array.from(data.board || []);
    if (data.type === 'move') {
      const result = Go.chooseMove(
        board,
        data.turn,
        data.koPoint,
        data.passes,
        data.lastMove,
        data.moveNumber,
        data.rank
      );
      self.postMessage({ id: id, type: 'move', result: result });
    } else if (data.type === 'train-move' || data.type === 'selfplay-move' || data.type === 'teaching-move') {
      const result = GoLearner.chooseMove(
        board,
        data.turn,
        data.koPoint,
        data.passes,
        data.lastMove,
        data.moveNumber,
        data.profile
      );
      self.postMessage({ id: id, type: data.type, result: result });
    } else if (data.type === 'recommend') {
      const result = Go.recommend(
        board,
        data.turn,
        data.koPoint,
        data.passes,
        data.lastMove,
        data.moveNumber
      );
      self.postMessage({ id: id, type: 'recommend', result: result });
    } else {
      self.postMessage({ id: id, type: 'error', message: '未知的请求类型' });
    }
  } catch (error) {
    self.postMessage({
      id: id,
      type: 'error',
      message: (error && error.message) || String(error),
    });
  }
};
