// Stands in for Ibo's Go side, so its real popup page runs in a demo: answers are prepared for
// the sentences of the post, and the review follows the app's own rules (core/learn).
// The page around the popup talks to it through window.ibo.
(() => {
  // `?lang=en` runs the popup in English. As in the app, a check then explains itself in English and
  // restates the sentence instead of translating it; translations are into Chinese either way.
  const locale = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh-CN";
  const t = (zh, en) => (locale === "en" ? en : zh);

  const LATENCY = { translation: 900, grammar: 3000, refine: 1700 };

  const quote = { text: "Life’s shit but I’m loving it.", meaning: "日子过得一团糟，可我还挺喜欢的。" };
  const draft = "How I can imporve my English?";
  const spoken = { text: "How can I improve my spoken English?", meaning: "我该如何提高英语口语？", restated: "What can I do to speak English better?" };
  const best = { text: "The best way to learn a language is to use it every day.", meaning: "学习一门语言最好的办法，是每天都用它。" };

  // The highlighted runs are what the app's text.CorrectionSegments returns for these sentences.
  const plain = (Text) => ({ Text, Changed: false });
  const changed = (Text) => ({ Text, Changed: true });
  const issues = [
    { Original: "I can", Replacement: "can I", Explanation: t("直接提问时，can 要放在主语 I 前面。", "In a direct question, can comes before the subject I.") },
    { Original: "imporve", Replacement: "improve", Explanation: t("拼写错误，r 和 o 的位置写反了。", "Spelling: the r and the o were swapped.") },
  ];
  const checked = (text, meaning, diff, list) => ({
    text,
    diff,
    grammar: { Status: "checked", CorrectedText: text, Meaning: meaning, Issues: list },
  });
  const corrected = checked(
    "How can I improve my English?",
    t("我该如何提高英语水平？", "What can I do to get better at English in general?"),
    [plain("How can "), changed("I improve"), plain(" my English?")],
    issues,
  );
  const clarified = checked(
    spoken.text,
    t(spoken.meaning, spoken.restated),
    [plain("How can "), changed("I improve"), plain(" my "), changed("spoken"), plain(" English?")],
    [...issues, { Original: "my English", Replacement: "my spoken English", Explanation: t("补上 spoken，明确指英语口语。", "Adds spoken, so it asks about speaking.") }],
  );

  const word = (text, ipa, gloss) => ({ text, ipa, gloss });
  const chunk = (role, text, meaning, explanation, words) => ({ role, text, meaning, explanation, words });
  spoken.structure = {
    chunks: [
      chunk("adverbial", "How", "如何", "疑问副词，询问方式。", [word("How", "haʊ", "如何")]),
      chunk("predicate", "can", "能", "情态动词提到主语前，构成疑问句。", [word("can", "kæn", "能")]),
      chunk("subject", "I", "我", "句子的主语。", [word("I", "aɪ", "我")]),
      chunk("predicate", "improve", "提高", "谓语动词，与 can 一起构成谓语。", [word("improve", "ˌɪmˈpruv", "提高")]),
      chunk("object", "my spoken English", "我的英语口语", "improve 的宾语。", [
        word("my", "maɪ", "我的"),
        word("spoken", "ˈspoʊkən", "口头的"),
        word("English", "ˈɪŋɡlɪʃ", "英语"),
      ]),
    ],
  };

  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const listeners = {};
  const emit = (name, payload) => (listeners[name] || []).forEach((listener) => listener(payload));

  // ── Workspace ─────────────────────────────────────────────────────────
  const state = { engine: "edge", aiProvider: "deepseek", split: false, locale, theme: "system", pinned: false, limit: 4000 };

  async function run(source, mode, refinement) {
    const text = source.trim();
    const engine = mode === "grammar" ? "deepseek" : state.engine;
    await wait(refinement ? LATENCY.refine : LATENCY[mode]);
    if (mode === "grammar" && text === draft) return { mode, engine, ...(refinement ? clarified : corrected) };
    const known = [quote, spoken, best].find((s) => s.text === text);
    if (mode === "translation" && known) return { mode, engine, text: known.meaning };
    if (mode === "grammar" && known) return { mode, engine, ...checked(text, t(known.meaning, known.restated ?? text), [plain(text)], []) };
    return { mode, error: t("演示里没有准备这句话的结果。", "The demo has no result prepared for this sentence.") };
  }

  // Reads with the browser's own voice; no audio is returned, so the page only waits for the end.
  function speak(text) {
    if (!window.speechSynthesis) return [];
    speechSynthesis.cancel();
    return new Promise((done) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = /[\u4e00-\u9fff]/.test(text) ? "zh-CN" : "en-GB";
      utterance.onend = utterance.onerror = () => done([]);
      speechSynthesis.speak(utterance);
    });
  }

  // ── Notebook ──────────────────────────────────────────────────────────
  const saved = new Map(); // text → scene note
  const learnState = () => ({ writable: true, status: "ready", count: saved.size });

  function add(result, source) {
    const existed = saved.has(source);
    if (!existed) saved.set(source, "");
    setTimeout(() => emit("learn:changed", learnState()));
    return {
      message: existed ? t("已在词汇本中", "Already in notebook") : t("已加入词汇本", "Added to notebook"),
      undo: existed ? "" : source,
      entry: source,
      askNote: true,
      note: saved.get(source),
    };
  }

  function remove(source) {
    saved.delete(source);
    setTimeout(() => emit("learn:changed", learnState()));
    return { message: t("已从词汇本移除", "Removed from notebook") };
  }

  // ── Review ────────────────────────────────────────────────────────────
  const titles = {
    translation: t("中译英", "Chinese to English"),
    dictation: t("听写", "Dictation"),
    correction: t("改错", "Correction"),
    building: t("连词成句", "Sentence building"),
  };
  const gradeNames = { again: t("再来一次", "Again"), hard: t("有点吃力", "Hard"), good: t("记住了", "Good"), easy: t("很熟练", "Easy") };
  const entries = [
    { ...spoken, note: t("想问 AI 的一句话", "Something I wanted to ask an AI") },
    { ...quote, note: t("看《克拉克森的农场》时遇到的", "From Clarkson’s Farm") },
    best,
  ];
  const accepts = {
    translation: () => true,
    dictation: () => true,
    correction: (e) => e.text === spoken.text,
    building: (e) => e.text === spoken.text,
  };
  const building = [
    { text: "my spoken English", prompt: "我的英语口语" },
    { text: "How can", prompt: "如何能" },
    { text: "How can I", prompt: "我如何能" },
    { text: "How can I improve", prompt: "我该如何提高" },
  ];

  const tokens = (text) => text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*|[^\p{L}\p{N}\s]+/gu) || [];
  const isWord = (token) => /^[\p{L}\p{N}]/u.test(token);
  const normalize = (text) => text.toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

  let exercise = "translation";
  let runs = 0;
  let session;

  function start() {
    session = { queue: entries.filter(accepts[exercise]), position: 0, combo: 0, grades: [] };
    runs++;
    begin();
  }
  function begin(retrying = false) {
    const entry = session.queue[session.position];
    if (!entry) {
      session.phase = "finished";
      return;
    }
    const whole = { text: entry.text, prompt: exercise === "correction" ? draft : entry.meaning };
    Object.assign(session, {
      entry, retrying, phase: "answering", paused: false,
      steps: exercise === "building" ? [...building, whole] : [whole],
      step: 0, confirmed: 0, typed: "", mistakes: 0, edits: 0, hints: 0, revealed: false,
      edited: false, missed: false, started: Date.now(),
    });
  }
  const words = () => tokens(session.steps[session.step].text).filter(isWord);

  function type(value) {
    if (value.length < session.typed.length && !session.edited && !session.missed) {
      session.edits++;
      session.edited = true;
    }
    session.typed = value;
  }
  function confirm() {
    if (!session.typed.trim()) return;
    if (normalize(session.typed) !== normalize(words()[session.confirmed])) {
      session.missed = true;
      session.mistakes++;
      return;
    }
    Object.assign(session, { confirmed: session.confirmed + 1, typed: "", edited: false, missed: false });
    if (session.confirmed < words().length) return;
    if (session.step + 1 < session.steps.length) Object.assign(session, { step: session.step + 1, confirmed: 0 });
    else finish();
  }
  function hint() {
    const target = words()[session.confirmed];
    let keep = 0;
    while (keep < session.typed.length && session.typed[keep].toLowerCase() === target[keep]?.toLowerCase()) keep++;
    session.hints++;
    session.edited = true;
    session.typed = target.slice(0, keep + 1);
  }
  function reveal() {
    session.revealed = true;
    session.step = session.steps.length - 1;
    session.confirmed = words().length;
    session.typed = "";
    finish();
  }
  function finish() {
    const total = session.steps.reduce((sum, step) => sum + tokens(step.text).filter(isWord).length, 0);
    const { revealed, hints, mistakes, edits, started } = session;
    session.grade =
      revealed || hints || mistakes >= 2 ? "again"
      : mistakes === 1 || edits >= 2 ? "hard"
      : edits === 0 && Date.now() - started <= Math.max(4000, total * 900) ? "easy"
      : "good";
    session.phase = "answered";
    if (session.retrying) return;
    session.combo = session.grade === "again" ? 0 : session.combo + 1;
    session.grades.push(session.grade);
  }
  function next() {
    session.position++;
    begin();
  }

  function slots(text) {
    const out = [];
    let index = 0;
    for (const token of tokens(text)) {
      const last = out[out.length - 1];
      if (isWord(token)) out.push({ text: token, index: index++ });
      else if (last && !last.punctuation) last.trailing = (last.trailing || "") + token;
      else out.push({ text: token, punctuation: true, index: -1 });
    }
    return out;
  }
  function gradeText() {
    if (session.retrying) return t("再练一遍", "Practice");
    if (session.grade === "again") return t("再来一次", "Try again");
    const name = { easy: "Perfect", good: "Great", hard: "Good" }[session.grade];
    return session.combo > 1 ? `${name} × ${session.combo}` : name;
  }
  function sessionView() {
    const s = session;
    const common = { run: runs, position: Math.min(s.position + 1, s.queue.length), total: s.queue.length, phase: s.phase };
    if (s.phase === "finished") {
      const summary = Object.entries(gradeNames).map(([grade, title]) => ({ grade, title, count: s.grades.filter((g) => g === grade).length }));
      return { ...common, slots: [], summary, typed: "", mistakes: 0 };
    }
    const step = s.steps[s.step];
    const answered = s.phase === "answered" && {
      grade: s.grade, gradeText: gradeText(), answer: s.steps[s.steps.length - 1].text, structure: s.entry.structure,
    };
    return {
      ...common, paused: s.paused, retrying: s.retrying, stepIndex: s.step, stepCount: s.steps.length,
      prompt: exercise === "dictation" ? "" : step.prompt, entryID: s.entry.text, text: s.entry.text, note: s.entry.note, groupName: t("默认", "Default"),
      slots: slots(step.text), confirmed: s.confirmed, words: words().length, typed: s.typed, mistakes: s.mistakes, ...answered,
    };
  }
  const reviewView = () => ({
    exercises: Object.entries(titles).map(([mode, title]) => ({ mode, title, selected: mode === exercise })),
    exercise, exerciseName: titles[exercise], scope: "all", scopeName: t("词汇本", "The notebook"), allCount: entries.length,
    groups: [{ id: "", name: t("默认", "Default"), count: entries.length }],
    state: "reviewing", showNote: true, speakAfterAnswer: false, session: sessionView(),
  });

  const answering = (action) => () => session.phase === "answering" && !session.paused && action();
  const review = {
    State() {},
    Start: start,
    ChooseExercise(mode) {
      exercise = mode;
      start();
    },
    ChooseScope: start,
    Typed: type,
    Primary() {
      if (session.paused) {
        session.started += Date.now() - session.pausedAt;
        session.paused = false;
      } else if (session.phase === "answering") confirm();
      else if (session.phase === "answered") next();
    },
    Hint: answering(hint),
    RevealOrRetry() {
      if (session.phase === "answered") begin(true);
      else answering(reveal)();
    },
    Skip: answering(() => {
      reveal();
      next();
    }),
    MarkLearned() {
      if (session.phase !== "finished") next();
    },
    Pause: answering(() => Object.assign(session, { paused: true, pausedAt: Date.now() })),
  };
  start();

  // ── The page's calls ──────────────────────────────────────────────────
  const calls = {
    "Workspace.State": () => ({ ...state }),
    "Workspace.SetEngine": (engine) => ({ ...Object.assign(state, { engine }) }),
    "Workspace.SetSplit": (split) => ({ ...Object.assign(state, { split }) }),
    "Workspace.Pin": (pinned) => ({ ...Object.assign(state, { pinned }) }),
    "Workspace.Run": run,
    "Workspace.Copy": (text) => navigator.clipboard?.writeText(text),
    "Workspace.SpeechChunks": speak,
    "Workspace.StopAudio": () => window.speechSynthesis?.cancel(),
    "Learn.State": learnState,
    "Learn.Marks": (result, source) => ({ whole: { saveable: !!result.text, saved: saved.has(source) }, sentences: [] }),
    "Learn.Toggle": (result, source) => (saved.has(source) ? remove(source) : add(result, source)),
    "Learn.Add": add,
    "Learn.Undo": remove,
    "Learn.SetNote": (entry, note) => void saved.set(entry, note),
    "Review.Mode": () => (location.hash === "#learn" ? "learn" : "tool"),
  };

  const ibo = (window.ibo = {
    emit,
    /** Set by the page around the popup: Fit(height), Hide() and Replace(origin, text). */
    host: null,
    height: 0,
    /** True once the reader uses the popup, which may then take the focus. */
    live: false,
    reset() {
      Object.assign(state, { engine: "edge", split: false, pinned: false });
      saved.clear();
      exercise = "translation";
      start();
      emit("settings:changed");
      emit("learn:changed", learnState());
    },
  });

  window.mygo = {
    preferences: { reduceTransparency: true },
    on: (name, listener) => (listeners[name] ||= []).push(listener),
    async call(name, ...args) {
      const [service, method] = name.split(".");
      if (service === "Review" && review[method]) {
        review[method](...args);
        return reviewView();
      }
      if (calls[name]) return calls[name](...args);
      if (method === "Fit") ibo.height = args[0];
      return ibo.host?.[method]?.(...args) ?? null;
    },
  };

  // The post shows the Mac's shortcuts.
  Object.defineProperty(navigator, "platform", { get: () => "MacIntel" });

  // The popup focuses its fields by itself, which must not pull the reader's page to it.
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () {
    if (ibo.live) focus.call(this, { preventScroll: true });
  };
})();
