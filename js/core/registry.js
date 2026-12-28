/*
  デジタル教科書 データレジストリ
  - 科目(subject) → 部(part) → 章(chapter) → 節(section) → ページ(page) の階層を管理
  - 用語辞書(glossary) と 重要事項(keyPoints) を自動集約し、教材追加だけでページが増える構成にする
*/
(function () {
  const subjects = new Map();
  let activeSubjectId = null;

  function ensureSubject(id) {
    const s = subjects.get(id);
    if (!s) throw new Error('科目が見つかりません: ' + id);
    return s;
  }

  function findChapter(subject, chapterId) {
    for (const part of subject.parts) {
      for (const ch of part.chapters) {
        if (ch.id === chapterId) return ch;
      }
    }
    return null;
  }

  function findSection(subject, sectionId) {
    for (const part of subject.parts) {
      for (const ch of part.chapters) {
        for (const sec of (ch.sections || [])) {
          if (sec.id === sectionId) return { chapter: ch, section: sec };
        }
      }
    }
    return null;
  }

  const Textbook = {
    registerSubject(def) {
      const subject = Object.assign({ glossary: {}, parts: [] }, def);
      subjects.set(subject.id, subject);
      if (!activeSubjectId) activeSubjectId = subject.id;
      return subject;
    },

    setActiveSubject(id) {
      ensureSubject(id);
      activeSubjectId = id;
    },

    getActiveSubject() {
      return subjects.get(activeSubjectId) || null;
    },

    listSubjects() {
      return Array.from(subjects.values());
    },

    registerGlossary(subjectId, terms) {
      const subject = ensureSubject(subjectId);
      for (const t of terms) {
        subject.glossary[t.id] = t;
      }
    },

    getTerm(termId, subjectId) {
      const subject = subjects.get(subjectId || activeSubjectId);
      return subject ? subject.glossary[termId] || null : null;
    },

    addChapterIntro(subjectId, chapterId, page) {
      const subject = ensureSubject(subjectId);
      const ch = findChapter(subject, chapterId);
      if (!ch) {
        console.warn('章が見つかりません: ' + chapterId);
        return;
      }
      ch.intro = page;
    },

    addSectionPages(subjectId, sectionId, pages) {
      const subject = ensureSubject(subjectId);
      const found = findSection(subject, sectionId);
      if (!found) {
        console.warn('節が見つかりません: ' + sectionId);
        return;
      }
      found.section.pages = (found.section.pages || []).concat(pages);
    },

    collectPages(subjectId) {
      const subject = subjects.get(subjectId || activeSubjectId);
      if (!subject) return [];
      const list = [];
      let num = 0;
      for (const part of subject.parts) {
        for (const ch of part.chapters) {
          ch.part = part;
          if (ch.intro) {
            list.push(Object.assign({ kind: 'content', chapter: ch, section: null, num: ++num }, ch.intro));
          }
          for (const sec of (ch.sections || [])) {
            sec.chapter = ch;
            for (const pg of (sec.pages || [])) {
              list.push(Object.assign({ kind: 'content', chapter: ch, section: sec, num: ++num }, pg));
            }
          }
        }
      }
      return list;
    },

    collectKeyPoints(subjectId) {
      const pages = this.collectPages(subjectId);
      const out = [];
      for (const pg of pages) {
        for (const kp of (pg.keyPoints || [])) {
          out.push(Object.assign({ pageId: pg.id, pageNum: pg.num, chapter: pg.chapter, section: pg.section }, kp));
        }
      }
      return out;
    },
  };

  window.Textbook = Textbook;
})();
