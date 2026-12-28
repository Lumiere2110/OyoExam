/* 学習進捗（読了ページ・確認問題の結果）を localStorage で永続化 */
(function () {
  const KEY = 'oyoexam:progress:v1';
  let state = { read: {}, quizzes: {} };

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && typeof raw === 'object') {
        state = {
          read: raw.read && typeof raw.read === 'object' ? raw.read : {},
          quizzes: raw.quizzes && typeof raw.quizzes === 'object' ? raw.quizzes : {},
        };
      }
    } catch (e) {
      state = { read: {}, quizzes: {} };
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  load();

  window.Progress = {
    isRead(pageId) {
      return Boolean(state.read[pageId]);
    },
    toggleRead(pageId) {
      if (state.read[pageId]) delete state.read[pageId];
      else state.read[pageId] = Date.now();
      save();
      return Boolean(state.read[pageId]);
    },
    markRead(pageId) {
      if (!state.read[pageId]) {
        state.read[pageId] = Date.now();
        save();
      }
    },
    getQuiz(quizId) {
      return state.quizzes[quizId] || null;
    },
    setQuiz(quizId, result) {
      state.quizzes[quizId] = Object.assign({ at: Date.now() }, result);
      save();
    },
    clearQuiz(quizId) {
      delete state.quizzes[quizId];
      save();
    },
    summary(pages, quizIds) {
      const readCount = pages.filter(p => Boolean(state.read[p.id])).length;
      let correctCount = 0;
      let answeredCount = 0;
      for (const qid of quizIds) {
        const r = state.quizzes[qid];
        if (r) {
          answeredCount++;
          if (r.status === 'correct') correctCount++;
        }
      }
      return {
        readCount,
        totalPages: pages.length,
        readPct: pages.length ? Math.round((readCount / pages.length) * 100) : 0,
        correctCount,
        answeredCount,
        totalQuizzes: quizIds.length,
      };
    },
    exportData() {
      return JSON.parse(JSON.stringify(state));
    },
    importData(data) {
      if (!data || typeof data !== 'object') return;
      state = {
        read: data.read && typeof data.read === 'object' ? data.read : {},
        quizzes: data.quizzes && typeof data.quizzes === 'object' ? data.quizzes : {},
      };
      save();
    },
    clearAll() {
      state = { read: {}, quizzes: {} };
      save();
    },
  };
})();
