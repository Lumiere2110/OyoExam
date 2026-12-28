/* 書き込み・栞・学習設定の保存（IndexedDB + localStorage） */
(function () {
  const DB_NAME = 'oyoexam';
  const STORE = 'kv';
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }

  function tx(mode, fn) {
    return open().then(db => new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const st = t.objectStore(STORE);
      const out = fn(st);
      t.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
      t.onerror = () => reject(t.error);
    }));
  }

  window.Store = {
    get: key => tx('readonly', st => st.get(key)),
    set: (key, val) => tx('readwrite', st => st.put(val, key)),
    del: key => tx('readwrite', st => st.delete(key)),
    all() {
      return open().then(db => new Promise((resolve, reject) => {
        const out = {};
        const t = db.transaction(STORE, 'readonly');
        const req = t.objectStore(STORE).openCursor();
        req.onsuccess = () => {
          const c = req.result;
          if (c) { out[c.key] = c.value; c.continue(); } else resolve(out);
        };
        req.onerror = () => reject(req.error);
      }));
    },
    clear: () => tx('readwrite', st => st.clear()),
  };

  /* 軽量設定・学習進捗は localStorage へ永続化 */
  const PREF_KEY = 'oyoexam:prefs';
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { prefs = {}; }
  window.Prefs = {
    get: (k, d) => (k in prefs ? prefs[k] : d),
    set(k, v) {
      prefs[k] = v;
      try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
    },
  };
})();
