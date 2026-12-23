// The translation popup. Go owns requests, settings and cancellation; this
// page only edits the source and shows results.
const $ = (id) => document.getElementById(id);
const call = (name, ...args) => mygo.call("Workspace." + name, ...args);
const callLearn = (name, ...args) => mygo.call("Learn." + name, ...args);

const strings = {
  "zh-CN": {
    unsupported: "英文检查仅支持英文文本。",
    copyCorrection: "复制纠正结果",
    readCorrection: "朗读纠正结果",
    save: "加入词汇本",
    unsave: "从词汇本移除",
    addScene: "添加场景",
    sceneLabel: "记一句场景（可选）",
    scenePlaceholder: "老友记 S01E03，Ross 在咖啡馆",
    translation: "翻译",
    grammar: "检查",
    deepseek: "AI 服务",
    check: "检查英文",
    checking: "正在检查…",
    replace: "替换",
    replaced: "已替换",
    replaceSelection: "在原应用中替换选中文本",
    replaceInput: "用修改结果替换原文",
    undo: "撤销",
    undoHelp: "恢复修改前的原文",
    refine: "继续检查",
    refining: "正在根据补充重新检查",
    clarify: "补充原意",
    clarifyPlaceholder: "补充你想表达的意思，例如：我想说……",
    clarifyLimit: "补充次数已达上限，请修改原文后重新检查",
    clarifications: "你的补充",
    keepsApplied: "输入保留上次已应用结果，新候选尚未应用。",
    read: "朗读",
    stopRead: "停止朗读",
    missingMeaning: "回译未提供，请核对纠正正文",
    unchanged: "没有发现需要修改的问题",
    selectedChanges: "说明列举重点修改",
    tooLongCorrection: "纠正结果超过输入上限，仍可复制、朗读或继续检查。",
    failed: "操作失败，请重试。",
    placeholder: "输入或粘贴文本，按回车翻译",
    translate: "翻译",
    stop: "停止",
    pending: "正在翻译…",
    noResult: "尚未获得结果",
    stale: "原文已修改",
    stopped: "已停止",
    retry: "重试",
    openSettings: "打开设置",
    edge: "微软翻译",
    google: "Google",
    customAI: "自定义 AI",
    sourceLabel: "原文",
    translationLabel: "译文",
    using: "正在使用 ",
    failedStatus: "处理失败",
    copyText: "复制文本",
    readText: "朗读文本",
    widen: "加宽窗口",
    narrow: "收窄窗口",
    drag: "拖动窗口",
    split: "拆句：逐句翻译",
    splitOff: "关闭拆句",
    pin: "固定",
    unpin: "取消固定",
    close: "隐藏窗口",
    copy: "复制译文",
    copied: "已复制",
    tooLong: "超过 4000 个字符，请缩短后重试。",
    errorDetails: "错误详情",
    copyDiagnostics: "复制诊断摘要",
    diagnosticsExpired: "内存中的诊断事件已过期或不可用。",
    diagnosticsNote: "诊断仅保留在本次运行的内存中，复制不会上传。",
  },
  en: {
    unsupported: "Grammar checking supports English text.",
    copyCorrection: "Copy correction",
    readCorrection: "Read correction aloud",
    save: "Add to notebook",
    unsave: "Remove from notebook",
    addScene: "Add Scene",
    sceneLabel: "Where did you meet it? (optional)",
    scenePlaceholder: "Friends S01E03, Ross at the café",
    translation: "Translate",
    grammar: "Check",
    deepseek: "AI Service",
    check: "Check English",
    checking: "Checking…",
    replace: "Replace",
    replaced: "Replaced",
    replaceSelection: "Replace the selection in the source app",
    replaceInput: "Replace the source text with the correction",
    undo: "Undo",
    undoHelp: "Restore the original source text",
    refine: "Refine",
    refining: "Re-checking with your clarification",
    clarify: "Intended meaning",
    clarifyPlaceholder: "Say what you meant, e.g. \u201cI meant\u2026\u201d",
    clarifyLimit: "Clarification limit reached. Edit the source to start over.",
    clarifications: "YOUR CLARIFICATIONS",
    keepsApplied:
      "The input keeps the previously applied correction. The new candidate has not been applied.",
    read: "Read aloud",
    stopRead: "Stop reading",
    missingMeaning: "Meaning was not provided; review the correction.",
    unchanged: "No changes needed.",
    selectedChanges: "Explanations cover selected changes",
    tooLongCorrection:
      "The correction exceeds the input limit. You can still copy, listen, or refine it.",
    failed: "The action failed. Please retry.",
    placeholder: "Type or paste text, then press Return",
    translate: "Translate",
    stop: "Stop",
    pending: "Translating…",
    noResult: "No result received",
    stale: "Source changed",
    stopped: "Stopped",
    retry: "Retry",
    openSettings: "Open Settings",
    edge: "Microsoft Translator",
    google: "Google",
    customAI: "Custom AI",
    sourceLabel: "SOURCE",
    translationLabel: "TRANSLATION",
    using: "Using ",
    failedStatus: "Failed",
    copyText: "Copy text",
    readText: "Read aloud",
    widen: "Widen window",
    narrow: "Narrow window",
    drag: "Drag window",
    split: "Split: translate sentence by sentence",
    splitOff: "Turn off sentence split",
    pin: "Pin",
    unpin: "Unpin",
    close: "Hide window",
    copy: "Copy translation",
    copied: "Copied",
    tooLong: "More than 4000 characters. Shorten the text and retry.",
    errorDetails: "Error details",
    copyDiagnostics: "Copy diagnostics",
    diagnosticsExpired: "These in-memory events have expired or are unavailable.",
    diagnosticsNote: "Diagnostics are kept only in this process. Copying does not upload them.",
  },
};
const icons = {
  edge: "assets/MicrosoftTranslator.png",
  google: "assets/GoogleTranslate.png",
  deepseek: "assets/DeepSeek.png",
};

// The AI slot is DeepSeek, or a custom service with a generic sparkle, as in
// the macOS EngineMenu.
const customAI = (engine) => engine === "deepseek" && state.aiProvider === "custom";
function engineName(engine) {
  if (engine === "deepseek") return customAI(engine) ? t.customAI : "DeepSeek";
  return t[engine] || "";
}

let state = {
  engine: "edge",
  split: false,
  locale: "zh-CN",
  pinned: false,
  limit: 4000,
};
let t = strings["zh-CN"];
let running = 0; // the id of the request in flight, 0 for none
let nextID = 0;
let shown = null; // { source, result } of the last success
let noticeAction = null;
// The failed operation the notice offers details of.
let noticeDiagnostic = "";
// Each mode's last failure, which switching back to it shows again.
const failures = new Map();
let mode = "translation";
const results = new Map();
let reading = 0;
let audio = null;
let finishAudio = null;
// "stopped" or "failed" after the last request, shown in the response heading.
let lastStatus = null;
// Whether the widen button last asked for 880px; the user may also drag
// the window to any width.
let expanded = false;
// The app selection the source was read from, { id, text }, while the source
// still equals it; a check's correction can be written back over it.
let origin = null;
// Why the last write-back failed, shown above the check bar.
let replaceError = null;
let replacing = false;
// The id of the running request when it refines with a clarification.
let refiningID = 0;
const mac = /Mac/.test(navigator.platform);
// "tool" or "learn": the popup's mode (ADR 0014), kept by Go.
let appMode = "tool";
const windows = /Win/.test(navigator.platform);
// After a selection is checked from its shortcut, the clarification field
// takes the focus once the result is in, so a wrong guess can be corrected
// at once; until then the focus waits on the result, away from the source.
let focusAfterCheck = false;
// The text field that last had the focus, which the window gives it back.
let lastField = "source";
// The running check's word-by-word focus preview.
let focusTimer = 0;
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const maxClarifications = 8;

// setHidden toggles the hidden attribute. SVG elements have no hidden
// property: assigning one only adds a JavaScript field.
const setHidden = (el, on) => el.toggleAttribute("hidden", !!on);

// UTF-16 length, the unit of every limit.
const length = (s) => s.length;

function render() {
  t = strings[state.locale] || strings["zh-CN"];
  document.documentElement.lang = state.locale;
  $("source").placeholder = t.placeholder;
  // Checks always use the AI service, so the engine shows it in check mode.
  const engine = mode === "grammar" ? "deepseek" : state.engine;
  $("engine-icon").hidden = customAI(engine);
  setHidden($("ai-icon"), !customAI(engine));
  $("engine-icon").src = icons[engine];
  for (const button of document.querySelectorAll(".mode")) {
    const on = button.dataset.mode === mode;
    const title = button.dataset.mode === "grammar" ? t.grammar : t.translation;
    const digit = button.dataset.mode === "grammar" ? "2" : "1";
    const key = (mac ? "⌥" : windows ? "Shift+Alt+" : "Alt+") + digit;
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", title);
    button.querySelector(".kbd").textContent = key;
    button.title = `${title} (${key})`;
  }
  $("engine").disabled = mode === "grammar";
  $("split").disabled = mode === "grammar";
  $("source-label").textContent = t.sourceLabel;
  $("response-label").textContent = mode === "grammar" ? t.grammar : t.translationLabel;
  setHidden($("widen-out"), expanded);
  setHidden($("widen-in"), !expanded);
  $("widen").title = expanded ? t.narrow : t.widen;
  $("widen").setAttribute("aria-label", $("widen").title);
  $("copy-source").title = t.copyText;
  $("copy-source").setAttribute("aria-label", t.copyText);
  $("replace-label").textContent = t.replace;
  $("replace-kbd").textContent = mac ? "⌘↩" : "Ctrl+↩";
  $("replaced-text").textContent = t.replaced;
  $("undo").textContent = t.undo;
  $("undo").title = t.undoHelp;
  $("refine").title = t.refine;
  $("refine").setAttribute("aria-label", t.refine);
  $("refining").title = t.refining;
  $("refining").setAttribute("aria-label", t.refining);
  $("clarification").setAttribute("aria-label", t.clarify);
  readingUI();
  $("engine").title = engineName(engine);
  $("engine").setAttribute("aria-label", engineName(engine));
  $("split").setAttribute("aria-pressed", String(state.split));
  $("split").title = state.split ? t.splitOff : t.split;
  $("pin").setAttribute("aria-pressed", String(state.pinned));
  $("pin").title = state.pinned ? t.unpin : t.pin;
  $("close").title = t.close;
  $("close").setAttribute("aria-label", t.close);
  $("copy").title = mode === "grammar" ? t.copyCorrection : t.copy;
  $("copy").setAttribute("aria-label", $("copy").title);
  updateSource();
}

// The speaker icons turn into stop squares while reading.
function readingUI() {
  for (const id of ["read-source", "read-result"]) {
    const button = $(id);
    setHidden(button.querySelector(".speaker"), !!reading);
    setHidden(button.querySelector(".stopper"), !reading);
    const label = reading
      ? t.stopRead
      : id === "read-result" && mode === "grammar"
        ? t.readCorrection
        : t.readText;
    button.title = label;
    button.setAttribute("aria-label", label);
  }
}

function updateSource() {
  const text = $("source").value;
  const n = length(text);
  const format = (v) => v.toLocaleString("en-US");
  $("count").textContent = `${format(n)} / ${format(state.limit)}`;
  $("count").style.color = n > state.limit ? "var(--red-11)" : "";
  const submit = $("submit");
  $("submit-label").textContent = running ? t.stop : mode === "grammar" ? t.grammar : t.translation;
  setHidden($("submit-return"), !!running);
  setHidden($("submit-stop"), !running);
  submit.disabled = !running && (text.trim() === "" || n > state.limit);
  const engine = mode === "grammar" ? "deepseek" : state.engine;
  $("using").hidden = !running;
  $("using-text").textContent = t.using + engineName(engine) + "…";
  const stale = shown && (shown.stale || shown.binding !== text);
  $("result").classList.toggle("stale", !!stale && !running);
  $("response-meta").textContent =
    stale && !running
      ? t.stale
      : lastStatus === "stopped" && !running
        ? t.stopped
        : lastStatus === "failed" && !running
          ? t.failedStatus
          : shown
            ? engineName(shown.result.engine)
            : running
              ? engineName(engine)
              : "";
  // A check's copy and read-aloud move into the heading, as on macOS.
  const inHeading = mode === "grammar" && !!shown?.result.text;
  const actions = inHeading ? $("heading-actions") : $("result-bar");
  if ($("copy").parentElement !== actions) actions.append($("copy"), $("read-result"), $("save-result"));
  $("result-bar").hidden = inHeading || !shown?.result.text;
  grammarBar(!!stale);
}

// The macOS TaskSnapshot rules, for the shown check.
function canAccept() {
  const g = shown?.result.grammar;
  const corrected = g?.CorrectedText;
  return (
    g?.Status === "checked" &&
    corrected != null &&
    corrected !== shown.source &&
    corrected.trim() !== "" &&
    length(corrected) <= state.limit
  );
}
const isStale = () => !shown || shown.stale || shown.binding !== $("source").value;
// Whether the correction can be written back over the selection it was read
// from.
function canReplaceSelection() {
  if (mode !== "grammar" || running || replacing || isStale() || !origin) return false;
  if (shown.source !== origin.text || !canAccept() || shown.applied) return false;
  return preservingEdges(origin.text, shown.result.text) !== origin.text;
}
// Whether Replace (⌘↩) applies: to the source app's selection when the
// source came from one, otherwise to the source field.
function canReplace() {
  if (origin) return canReplaceSelection();
  return mode === "grammar" && !running && !isStale() && canAccept() && !shown.applied;
}
// The selection's own edge whitespace around the trimmed correction, as
// selection.PreservingEdges does.
function preservingEdges(original, correction) {
  const leading = original.match(/^\s*/)[0];
  const trailing = leading === original ? original : original.match(/\s*$/)[0];
  return leading + correction.trim() + trailing;
}
function canRefine() {
  return (
    !running &&
    !isStale() &&
    !!$("clarification").value.trim() &&
    (shown?.history?.length || 0) < maxClarifications
  );
}

function grammarBar(stale) {
  const g = shown?.result.grammar;
  const supported = g?.Status !== "unsupported-language";
  $("grammar-bar").hidden = mode !== "grammar" || !g || (!supported && !shown.hasApplied);
  if ($("grammar-bar").hidden) return;
  $("replace-error").hidden = !replaceError;
  $("replace-error-text").textContent = replaceError || "";
  // An unsupported check keeps the field's space, so the buttons stay right.
  $("clarify").style.visibility = supported ? "" : "hidden";
  const limited = (shown.history?.length || 0) >= maxClarifications;
  const field = $("clarification");
  field.placeholder = limited ? t.clarifyLimit : t.clarifyPlaceholder;
  field.disabled = limited || stale || !!running;
  const refiningNow = !!running && running === refiningID;
  $("refine").hidden = refiningNow;
  $("refining").hidden = !refiningNow;
  $("refine").disabled = !canRefine();
  $("replaced").hidden = !shown.applied;
  $("replace").hidden = shown.applied || !canAccept();
  $("replace").disabled = !canReplace();
  $("replace").title = origin ? t.replaceSelection : t.replaceInput;
  // Undo belongs to the last applied correction; one written to the source
  // app is undone there.
  $("undo").hidden = !shown.hasApplied || shown.replacedInSource;
  $("undo").disabled = stale || !!running;
}

function notice(message, actionLabel, action, diagnosticID = "") {
  $("notice").hidden = !message;
  $("notice-text").textContent = message || "";
  $("notice-action").hidden = !actionLabel;
  $("notice-action").textContent = actionLabel || "";
  noticeAction = action || null;
  noticeDiagnostic = message ? diagnosticID : "";
  $("notice-details").hidden = !noticeDiagnostic;
  $("notice-details").textContent = t.errorDetails;
  closeDetails();
}

function showResult(result) {
  const box = $("result");
  box.replaceChildren();
  if (result.grammar) {
    const g = result.grammar;
    for (const part of result.diff || []) {
      const span = document.createElement("span");
      span.textContent = part.Text;
      if (part.Changed) span.className = "changed";
      box.append(span);
    }
    const meaning = document.createElement("p");
    meaning.className = "meaning";
    meaning.textContent = g.CorrectedText
      ? g.Meaning || t.missingMeaning
      : g.Tip || t.unsupported;
    box.append(meaning);
    if (g.Issues?.length) {
      const note = document.createElement("p");
      note.className = "meta";
      note.textContent = t.selectedChanges;
      box.append(note);
      for (const issue of g.Issues) {
        const row = document.createElement("p");
        row.className = "issue";
        row.textContent = `${issue.Original} → ${issue.Replacement}\n${issue.Explanation}`;
        box.append(row);
      }
    } else if (g.CorrectedText === shown?.source) {
      const note = document.createElement("p");
      note.className = "meta";
      note.textContent = t.unchanged;
      box.append(note);
    }
    // Why the bar's replace or undo state differs from what the result
    // suggests.
    const notes = [];
    if (g.CorrectedText?.length > state.limit) notes.push(t.tooLongCorrection);
    if (shown?.hasApplied && !shown.applied && !isStale()) notes.push(t.keepsApplied);
    for (const text of notes) {
      const note = document.createElement("p");
      note.className = "meta";
      note.textContent = text;
      box.append(note);
    }
    if (shown?.history?.length) {
      const list = document.createElement("div");
      list.className = "clarifications";
      const title = document.createElement("p");
      title.className = "title";
      title.textContent = t.clarifications;
      list.append(title);
      for (const text of shown.history) {
        const row = document.createElement("p");
        row.textContent = text;
        list.append(row);
      }
      box.append(list);
    }
  } else if (result.sentences && result.sentences.length) {
    for (const s of result.sentences) {
      const row = document.createElement("div");
      row.className = "sentence";
      const source = document.createElement("div");
      source.textContent = s.source;
      const translation = document.createElement("div");
      translation.className = "translation";
      translation.textContent = s.translation;
      const speak = $("read-source").cloneNode(true);
      speak.removeAttribute("id");
      setHidden(speak.querySelector(".stopper"), true);
      setHidden(speak.querySelector(".speaker"), false);
      speak.title = t.readText;
      speak.setAttribute("aria-label", t.readText);
      speak.addEventListener("click", () => read(s.source));
      const heart = $("heart-template").content.firstElementChild.cloneNode(true);
      const index = result.sentences.indexOf(s);
      heart.addEventListener("click", () => toggleHeart(heart, index));
      // The sentence and its translation, with the speaker and ♡ at the
      // row's right end, as on macOS.
      const texts = document.createElement("div");
      texts.className = "texts";
      texts.append(source, translation);
      row.append(texts, speak, heart);
      box.append(row);
    }
  } else {
    box.textContent = result.text;
  }
  refreshMarks();
}

// ── Notebook ──────────────────────────────────────────────────────────
// ♡ adds the result or a split sentence to the notebook, or removes it
// when already saved; ⌘D adds the whole result. Go builds the entry and
// says what happened; the page shows the ♡ state, a notice and the scene
// field.

let learnState = { writable: false };
let toastTimer = 0;
let toastUndo = "";
let toastScene = null; // { entry, note, anchor } offered by the notice
let sceneEntry = "";

const isSaved = (m) => !!m?.saved;
function setHeart(button, mark) {
  button.hidden = !mark?.saveable;
  button.disabled = !learnState.writable;
  button.classList.toggle("saved", isSaved(mark));
  button.setAttribute("aria-pressed", String(isSaved(mark)));
  const label = isSaved(mark) ? t.unsave : t.save;
  button.title = label;
  button.setAttribute("aria-label", label);
}

// refreshMarks fills the ♡ of the shown result and its sentences.
async function refreshMarks() {
  const task = shown;
  const hearts = [...document.querySelectorAll(".sentence .heart")];
  if (!task?.result || task.result.error) {
    setHeart($("save-result"), null);
    return;
  }
  let marks = null;
  try {
    marks = await callLearn("Marks", task.result, task.source);
  } catch {}
  if (shown !== task) return;
  setHeart($("save-result"), marks?.whole);
  hearts.forEach((heart, i) => setHeart(heart, marks?.sentences?.[i]));
}

async function toggleHeart(button, sentence) {
  const task = shown;
  if (!task || button.disabled) return;
  let outcome;
  try {
    outcome = await callLearn("Toggle", task.result, task.source, sentence);
  } catch {
    outcome = { message: t.failed };
  }
  notebookNotice(outcome, button);
}

// addResult is ⌘D: the whole shown result, counted again when saved.
async function addResult() {
  const task = shown;
  if (!task?.result || task.result.error) return;
  let outcome;
  try {
    outcome = await callLearn("Add", task.result, task.source);
  } catch {
    outcome = { message: t.failed };
  }
  notebookNotice(outcome, $("save-result").hidden ? $("result") : $("save-result"));
}

function notebookNotice(outcome, anchor) {
  if (!outcome?.message) return;
  if (sceneEntry && sceneEntry !== outcome.entry) closeScene();
  const offer = outcome.offerNote && outcome.entry ? { entry: outcome.entry, note: outcome.note || "", anchor } : null;
  toast(outcome.message, outcome.undo || "", offer);
  if (outcome.askNote && outcome.entry) openScene(outcome.entry, outcome.note || "", anchor);
}

function toast(message, undo, scene) {
  clearTimeout(toastTimer);
  toastUndo = undo;
  toastScene = scene;
  $("toast-text").textContent = message;
  $("toast-undo").textContent = t.undo;
  $("toast-undo").hidden = !undo;
  $("toast-scene").textContent = t.addScene;
  $("toast-scene").hidden = !scene;
  $("toast").hidden = false;
  toastTimer = setTimeout(hideToast, 2000);
}
function hideToast() {
  clearTimeout(toastTimer);
  $("toast").hidden = true;
  toastUndo = "";
  toastScene = null;
}
$("toast-undo").addEventListener("click", () => {
  const undo = toastUndo;
  hideToast();
  closeScene();
  if (undo) callLearn("Undo", undo);
});
$("toast-scene").addEventListener("click", () => {
  const scene = toastScene;
  hideToast();
  if (scene) openScene(scene.entry, scene.note, scene.anchor);
});

// openScene asks where the text was met, beside the ♡ just pressed: above
// it in the lower half of the window, below it otherwise.
function openScene(entry, note, anchor) {
  sceneEntry = entry;
  const box = $("scene");
  $("scene-label").textContent = t.sceneLabel;
  const input = $("scene-input");
  input.placeholder = t.scenePlaceholder;
  input.value = note;
  box.hidden = false;
  const r = anchor.getBoundingClientRect();
  const width = box.offsetWidth;
  const height = box.offsetHeight;
  const left = Math.min(Math.max(8, r.right - width), innerWidth - width - 8);
  const below = r.bottom + 6;
  const top = r.top > innerHeight / 2 || below + height > innerHeight - 8 ? r.top - height - 6 : below;
  box.style.left = `${left}px`;
  box.style.top = `${Math.max(8, top)}px`;
  input.focus();
}
function closeScene() {
  sceneEntry = "";
  $("scene").hidden = true;
}
$("scene-input").addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === "Enter") {
    e.preventDefault();
    e.stopPropagation();
    const entry = sceneEntry;
    const note = $("scene-input").value;
    closeScene();
    if (entry) callLearn("SetNote", entry, note);
  } else if (e.key === "Escape") {
    // Skip the note: the entry is already saved. The popup stays open.
    e.preventDefault();
    e.stopPropagation();
    closeScene();
  }
});
// Clicking elsewhere skips the note too.
document.addEventListener("pointerdown", (e) => {
  if (sceneEntry && !$("scene").contains(e.target)) closeScene();
});
$("save-result").addEventListener("click", () => toggleHeart($("save-result"), -1));

mygo.on("learn:changed", (state) => {
  learnState = state || learnState;
  refreshMarks();
});
callLearn("State")
  .then((state) => {
    learnState = state || learnState;
    refreshMarks();
  })
  .catch(() => {});

async function translate(refining = false) {
  refining = refining === true;
  stopReading();
  setShimmer(false);
  const previous = shown;
  if (
    refining &&
    (!previous ||
      previous.stale ||
      previous.binding !== $("source").value ||
      previous.history.length >= 8 ||
      !$("clarification").value.trim())
  )
    return;
  const clarification = $("clarification").value.trim();
  const text = refining ? previous.source : $("source").value;
  const binding = $("source").value;
  const taskMode = mode;
  const refinement = refining
    ? {
        PreviousCorrectedText: previous.result.text,
        Clarifications: [...previous.history, clarification],
      }
    : null;
  if (text.trim() === "") return;
  if (length(text) > state.limit) {
    $("response").hidden = false;
    notice(t.tooLong);
    return;
  }
  const id = ++nextID;
  running = id;
  failures.delete(taskMode);
  refiningID = refining ? id : 0;
  lastStatus = null;
  replaceError = null;
  $("response").hidden = false;
  notice(null);
  if (!shown && taskMode === "grammar") {
    focusPreview(text);
  } else if (!shown) {
    const pending = document.createElement("span");
    pending.className = "pending";
    pending.textContent = mode === "grammar" ? t.checking : t.pending;
    const skeleton = document.createElement("div");
    skeleton.className = "skeleton";
    skeleton.setAttribute("aria-hidden", "true");
    skeleton.append(document.createElement("span"), document.createElement("span"));
    $("result").replaceChildren(pending, skeleton);
  }
  updateSource();
  let result;
  try {
    result = await call("Run", text, taskMode, refinement);
  } catch {
    result = { error: t.failed };
  }
  if (id !== running) return; // replaced by a newer request
  running = 0;
  setShimmer(false);
  stopFocusPreview();
  if (result.cancelled) {
    lastStatus = "stopped";
    keepPreview();
  } else if (result.error) {
    lastStatus = "failed";
    const failure = { result, refining };
    failures.set(taskMode, failure);
    showFailure(failure);
    keepPreview();
  } else {
    shown = {
      source: text,
      binding,
      result,
      history: refining ? refinement.Clarifications : [],
      applied: false,
      hasApplied: refining && previous.hasApplied,
      replacedInSource: false,
    };
    if (refining) {
      $("clarification").value = "";
      if (
        previous.applied &&
        result.text &&
        result.text.length <= state.limit
      ) {
        $("source").value = result.text;
        shown.binding = result.text;
        shown.applied = result.text !== text;
        shown.hasApplied = shown.applied;
      }
    }
    results.set(taskMode, shown);
    showResult(result);
  }
  updateSource();
  if (focusAfterCheck || refining) {
    focusAfterCheck = false;
    const field = $("clarification");
    if (!$("grammar-bar").hidden && !field.disabled && $("clarify").style.visibility !== "hidden") {
      lastField = "clarification";
      field.focus();
    } else if (document.activeElement === $("result")) {
      lastField = "source";
      $("source").focus();
    }
  }
}

// showFailure shows a failed request's message, its retry or settings
// action and, when it has diagnostics, Error details.
function showFailure({ result, refining }) {
  notice(
    result.error,
    result.needsSettings ? t.openSettings : t.retry,
    result.needsSettings ? () => call("OpenSettings") : () => translate(refining),
    result.diagnosticID || "",
  );
}

function closeDetails() {
  $("details").hidden = true;
  $("notice-details").setAttribute("aria-expanded", "false");
}

// toggleDetails opens the failed operation's diagnostics under the notice.
async function toggleDetails() {
  if (!$("details").hidden) {
    closeDetails();
    return;
  }
  const id = noticeDiagnostic;
  if (!id) return;
  $("details-id").textContent = `ID: ${id}`;
  $("details-note").textContent = t.diagnosticsNote;
  $("copy-diagnostics").textContent = t.copyDiagnostics;
  let diagnostics;
  try {
    diagnostics = await call("Diagnostics", id);
  } catch {
    diagnostics = { available: false };
  }
  if (id !== noticeDiagnostic) return; // another failure replaced it
  const available = !!diagnostics?.available;
  $("details-summary").textContent = available ? diagnostics.summary : "";
  $("details-summary").hidden = !available;
  $("copy-diagnostics").hidden = !available;
  $("details-expired").hidden = available;
  $("details-expired").textContent = t.diagnosticsExpired;
  $("details").hidden = false;
  $("notice-details").setAttribute("aria-expanded", "true");
}
$("notice-details").addEventListener("click", toggleDetails);
$("copy-diagnostics").addEventListener("click", async () => {
  // Copied only on this click; nothing is uploaded.
  await call("Copy", $("details-summary").textContent);
  $("copy-diagnostics").textContent = t.copied;
  setTimeout(() => ($("copy-diagnostics").textContent = t.copyDiagnostics), 1500);
});

// restoreFocus gives the focus back when the window gets it.
function restoreFocus() {
  if (appMode === "learn") {
    $("review-input").focus();
    return;
  }
  if (focusAfterCheck && running) {
    $("result").focus({ preventScroll: true });
    return;
  }
  const field = $(lastField);
  const usable =
    !field.disabled &&
    !field.closest("[hidden]") &&
    !(lastField === "clarification" && $("clarify").style.visibility === "hidden");
  (usable ? field : $("source")).focus();
}

// setShimmer flows a rainbow through a translation that a new engine or
// sentence split is about to replace, as on macOS.
function setShimmer(on) {
  const box = $("result");
  for (const el of [box, ...box.querySelectorAll(".shimmer")]) el.classList.remove("shimmer");
  if (!on) return;
  const sentences = box.querySelectorAll(".texts > div");
  for (const el of sentences.length ? sentences : [box]) el.classList.add("shimmer");
}

// focusPreview shows the text being checked with one word in focus at a
// time and the rest softly blurred, after the macOS GrammarFocusPreview:
// each word holds for 650 ms, then the focus moves on over 350 ms.
function focusPreview(text) {
  stopFocusPreview();
  const box = $("result");
  const preview = document.createElement("div");
  preview.className = "focus-preview";
  const segmenter = Intl.Segmenter ? new Intl.Segmenter("en", { granularity: "word" }) : null;
  const parts = segmenter
    ? [...segmenter.segment(text)].map((s) => ({ text: s.segment, word: s.isWordLike }))
    : text.split(/(\s+)/).filter(Boolean).map((s) => ({ text: s, word: /\S/.test(s) }));
  const words = [];
  for (const part of parts) {
    const span = document.createElement("span");
    span.textContent = part.text;
    span.className = part.word ? "w" : "n";
    if (part.word) words.push(span);
    preview.append(span);
  }
  const frame = document.createElement("span");
  frame.className = "focus-frame";
  frame.setAttribute("aria-hidden", "true");
  for (const corner of ["tl", "tr", "bl", "br"]) {
    const mark = document.createElement("i");
    mark.className = corner;
    frame.append(mark);
  }
  box.replaceChildren(preview, frame);
  if (!words.length || reduceMotion()) {
    preview.classList.add("still");
    frame.hidden = true;
    return;
  }
  let index = 0;
  let lastTop = null;
  const place = (animate) => {
    words.forEach((word, i) => word.classList.toggle("on", i === index));
    const r = words[index].getClientRects()[0];
    if (!r) return;
    const base = box.getBoundingClientRect();
    const top = r.top - base.top + box.scrollTop;
    // A word on another line fades in where it is instead of travelling.
    const sameLine = lastTop !== null && Math.abs(top - lastTop) <= r.height * 2;
    frame.classList.toggle("animate", animate && sameLine);
    frame.style.transform = `translate(${r.left - base.left - 2}px, ${top - 1.5}px)`;
    frame.style.width = `${r.width + 4}px`;
    frame.style.height = `${r.height + 3}px`;
    if (animate && !sameLine) {
      frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-in-out" });
    }
    lastTop = top;
  };
  place(false);
  const tick = () => {
    index = (index + 1) % words.length;
    place(true);
    focusTimer = setTimeout(tick, 1000);
  };
  focusTimer = setTimeout(tick, 650);
}

// keepPreview leaves a stopped or failed first request's preview in place,
// as on macOS: a check keeps the text it was checking, now plain, and a
// translation's waiting placeholder says that no result came.
function keepPreview() {
  if (shown) return;
  stopFocusPreview();
  const box = $("result");
  if (box.querySelector(".focus-preview")) return;
  const note = document.createElement("span");
  note.className = "pending";
  note.textContent = t.noResult;
  box.replaceChildren(note);
}

// stopFocusPreview leaves the checked text plain.
function stopFocusPreview() {
  clearTimeout(focusTimer);
  focusTimer = 0;
  const preview = $("result").querySelector(".focus-preview");
  if (!preview) return;
  preview.classList.add("still");
  $("result").querySelector(".focus-frame")?.remove();
}

function stop() {
  if (!running) return;
  running = 0;
  focusAfterCheck = false;
  setShimmer(false);
  keepPreview();
  lastStatus = "stopped";
  call("Stop");
  updateSource();
}

// Source text from a shortcut.
mygo.on("workspace:source", (src) => {
  if (src.error) {
    if (src.mode) {
      stop();
      stopReading();
      mode = src.mode;
      shown = results.get(mode) || null;
      if (shown) showResult(shown.result);
      render();
    }
    $("response").hidden = false;
    notice(src.error, src.needsPermission ? t.openSettings : null, () =>
      call("OpenAccessibility"),
    );
    return;
  }
  stop();
  stopReading();
  mode = src.mode || "translation";
  results.clear();
  failures.clear();
  $("source").value = src.text;
  origin = src.origin ? { id: src.origin, text: src.text } : null;
  replaceError = null;
  $("clarification").value = "";
  shown = null;
  render();
  updateSource();
  focusAfterCheck = mode === "grammar" && !!src.translate;
  lastField = "source";
  if (src.translate) translate();
  restoreFocus();
});

$("source").addEventListener("input", () => {
  stop();
  stopReading();
  // Editing detaches the source from the selection it was read from, and
  // ends the failures of the old text.
  if (origin && origin.text !== $("source").value) origin = null;
  replaceError = null;
  failures.clear();
  notice(null);
  for (const result of results.values()) result.stale = true;
  if (shown) shown.stale = true;
  if (!$("source").value) {
    results.clear();
    shown = null;
    $("response").hidden = true;
  }
  updateSource();
});
$("source").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.shiftKey || e.metaKey || e.ctrlKey) return;
  // keyCode 229 covers WebKit, which reports isComposing false on the Enter
  // that commits a candidate.
  if (e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  if (!running) translate();
});
$("submit").addEventListener("click", () => (running ? stop() : translate()));
$("notice-action").addEventListener(
  "click",
  () => noticeAction && noticeAction(),
);
$("close").addEventListener("click", () => {
  stop();
  stopReading();
  call("Hide");
});
$("pin").addEventListener("click", async () => {
  state = await call("Pin", !state.pinned);
  render();
});
$("split").addEventListener("click", async () => {
  state = await call("SetSplit", !state.split);
  render();
  if ($("source").value.trim()) replaceTranslation();
});
$("copy").addEventListener("click", async () => {
  if (!shown) return;
  await call("Copy", shown.result.text);
  $("copy").title = t.copied;
  setTimeout(() => ($("copy").title = mode === "grammar" ? t.copyCorrection : t.copy), 1500);
});

// replaceTranslation translates again after an engine or split change,
// keeping the old translation in view with the rainbow until the new one
// arrives.
function replaceTranslation() {
  translate();
  if (running && shown && mode === "translation") setShimmer(true);
}

// Engine menu.
const menu = $("engine-menu");
function openMenu(open) {
  menu.hidden = !open;
  $("engine").setAttribute("aria-expanded", String(open));
  if (!open) return;
  menu.replaceChildren();
  for (const engine of ["edge", "google", "deepseek"]) {
    const item = document.createElement("button");
    item.setAttribute("role", "menuitemradio");
    item.setAttribute("aria-checked", String(engine === state.engine));
    let icon;
    if (customAI(engine)) {
      icon = $("ai-icon").cloneNode(true);
      icon.removeAttribute("id");
      setHidden(icon, false);
    } else {
      icon = document.createElement("img");
      icon.src = icons[engine];
      icon.alt = "";
    }
    const label = document.createElement("span");
    label.textContent = engineName(engine);
    item.append(icon, label);
    if (engine === state.engine) {
      const check = document.createElement("span");
      check.className = "check";
      check.textContent = "✓";
      item.append(check);
    }
    item.addEventListener("click", async () => {
      openMenu(false);
      if (engine === state.engine) return;
      state = await call("SetEngine", engine);
      render();
      if ($("source").value.trim()) replaceTranslation();
    });
    menu.append(item);
  }
}
$("engine").addEventListener("click", (e) => {
  e.stopPropagation();
  openMenu(menu.hidden);
});
document.addEventListener("click", () => openMenu(false));

// Interface settings changed in the settings window.
// The desktop's Reduce Transparency makes the surface opaque, at once.
const applyPreferences = (p) =>
  document.documentElement.classList.toggle("opaque", !!p?.reduceTransparency);
applyPreferences(mygo.preferences);
mygo.on("mygo:preferences", applyPreferences);

mygo.on("settings:changed", async () => {
  state = await call("State");
  render();
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === ",") {
    e.preventDefault();
    call("OpenSettings");
    return;
  }
  if (e.key !== "Escape") return;
  if (!menu.hidden) {
    openMenu(false);
    return;
  }
  stop();
  stopReading();
  call("Hide");
});
window.addEventListener("focus", restoreFocus);
for (const id of ["source", "clarification"]) {
  $(id).addEventListener("focus", () => (lastField = id));
}

call("State").then((s) => {
  state = s;
  render();
  $("source").focus();
});
render();

// setMode switches between translate and check. It keeps the source, its
// selection and the focus, and never submits.
function setMode(next) {
  if (next === mode) return;
  stop();
  stopReading();
  mode = next;
  shown = results.get(mode) || null;
  notice(null);
  // A mode that failed shows its own failure and diagnostics again.
  const failure = failures.get(mode);
  if (failure) showFailure(failure);
  $("response").hidden = !shown;
  $("clarification").value = "";
  if (shown) showResult(shown.result);
  render();
}
for (const button of document.querySelectorAll(".mode")) {
  button.addEventListener("click", () => setMode(button.dataset.mode));
}
// The window takes the page's height: Go cannot fit a window the user may
// not resize, so the page tells it whenever its height changes.
let toldHeight = 0;
new ResizeObserver(() => {
  const height = Math.ceil(document.body.getBoundingClientRect().height);
  if (height === toldHeight) return;
  toldHeight = height;
  call("Fit", height);
}).observe(document.body);

$("widen").addEventListener("click", () => {
  expanded = !expanded;
  call("SetWide", expanded);
  render();
});
$("copy-source").addEventListener("click", () => {
  if ($("source").value.trim()) call("Copy", $("source").value);
});
// Windows uses Shift+Alt+1/2; macOS uses Option+1/2. Handle the matching
// chord before text input and let other modifier combinations pass through.
window.addEventListener(
  "keydown",
  (e) => {
    if (appMode !== "tool") return;
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey !== windows || e.isComposing) return;
    const next = { Digit1: "translation", Digit2: "grammar" }[e.code];
    if (!next) return;
    e.preventDefault();
    e.stopPropagation();
    setMode(next);
  },
  true,
);
$("clarification").addEventListener("input", updateSource);
$("clarification").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.shiftKey || e.metaKey || e.ctrlKey) return;
  if (e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  if (canRefine()) translate(true);
});
$("refine").addEventListener("click", () => canRefine() && translate(true));

// acceptCorrection puts the correction into the source field.
function acceptCorrection() {
  $("source").value = shown.result.text;
  shown.binding = shown.result.text;
  shown.applied = true;
  shown.hasApplied = true;
  showResult(shown.result);
  updateSource();
}

// replace writes the correction over the source app's selection when the
// source came from one, otherwise into the source field. Go hides the
// popup meanwhile and brings it back on failure.
async function replace() {
  if (!canReplace()) return;
  if (!origin) {
    acceptCorrection();
    return;
  }
  const from = origin;
  const task = shown;
  replaceError = null;
  replacing = true;
  updateSource();
  let result;
  try {
    result = await call("Replace", from.id, task.result.text);
  } catch {
    result = { error: t.failed };
  }
  replacing = false;
  if (origin === from && shown === task) {
    if (result?.replaced) {
      // The source app now holds the correction, so the input follows it.
      acceptCorrection();
      origin = null;
      task.replacedInSource = true;
    } else if (result?.error) {
      replaceError = result.error;
    }
  }
  updateSource();
}
$("replace").addEventListener("click", replace);

// ⌘D (Ctrl+D) adds the shown result to the notebook.
window.addEventListener(
  "keydown",
  (e) => {
    if (appMode !== "tool") return;
    if (e.code !== "KeyD" || !(mac ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    addResult();
  },
  true,
);

// ⌘↩ (Ctrl+↩) replaces when a correction can be replaced, and otherwise
// submits, as the macOS workspace does.
window.addEventListener(
  "keydown",
  (e) => {
    if (appMode !== "tool") return;
    if (e.key !== "Enter" || !(mac ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey) return;
    if (e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    e.stopPropagation();
    if (replacing) return;
    if (canReplace()) replace();
    else if (!running && !$("submit").disabled) translate();
  },
  true,
);
$("undo").addEventListener("click", () => {
  if ($("undo").disabled) return;
  $("source").value = shown.source;
  shown.binding = shown.source;
  shown.applied = false;
  shown.hasApplied = false;
  showResult(shown.result);
  updateSource();
});
function stopReading() {
  if (!reading && !audio) return;
  reading = 0;
  if (audio) {
    audio.pause();
    audio = null;
  }
  if (finishAudio) {
    finishAudio();
    finishAudio = null;
  }
  call("StopAudio");
  readingUI();
}
async function read(value) {
  if (reading) {
    stopReading();
    return;
  }
  const id = ++nextID;
  reading = id;
  readingUI();
  try {
    const chunks = await call("SpeechChunks", value);
    const language = await call("SpeechLanguage", value);
    for (const chunk of chunks) {
      if (reading !== id) return;
      const data = await call("Audio", chunk, language);
      if (reading !== id) return;
      audio = new Audio("data:audio/mpeg;base64," + data);
      await new Promise((resolve, reject) => {
        finishAudio = resolve;
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });
      finishAudio = null;
    }
  } catch {
    if (reading === id) {
      $("response").hidden = false;
      notice(t.failed);
    }
  } finally {
    if (reading === id) stopReading();
  }
}
$("read-source").addEventListener("click", () => read($("source").value));
$("read-result").addEventListener(
  "click",
  () => shown && read(shown.result.text),
);
// WebView blur can be part of activating the popup, especially after a
// Windows global shortcut. Only native hiding dismisses its work.
mygo.on("workspace:hidden", () => {
  if (appMode === "learn") callReview("Pause").then(applyReview).catch(() => {});
  stop();
  stopReading();
  hideToast();
  closeScene();
});


// ── Learn mode (ADR 0014) ─────────────────────────────────────────────
// The popup reviews the notebook: the prompt above, the exercises in the
// toolbar, the answer below. Go runs the session (core/learn) and returns
// what to show after every key; this page only renders it.

const callReview = (name, ...args) => mygo.call("Review." + name, ...args);
const learnStrings = {
  "zh-CN": {
    learn: "学习",
    chinese: "中文",
    dictation: "听写",
    correction: "改错",
    building: (i, n) => `连词成句  第 ${i} / ${n} 步`,
    answer: "作答",
    spaceConfirms: "空格确认一个词",
    submit: "提交",
    next: "下一题",
    resume: "继续",
    noExercises: "没有开启的题型",
    noExercisesDetail: "在“设置 → 学习”中开启题型。",
    empty: (name) => `“${name}”是空的`,
    emptyDetail: "换一个分组，或在工具模式中点 ♡ 加入句子。",
    done: (name) => `今天的“${name}”已经完成`,
    doneDetail: "换一个题型或分组继续。",
    finished: "本轮完成",
    paused: "已暂停，按空格继续。",
    anotherRun: "再来一轮",
    all: "全部",
    scope: "复习范围",
    play: "朗读",
    readAloud: "朗读（⌃J）",
    listenAgain: "再听一遍（⌃J）",
    hint: "提示",
    chunks: "语块说明",
    learned: "已掌握",
    showAnswer: "显示答案",
    tryAgain: "重答",
    answerInput: "答案输入",
    scene: (note) => `场景：${note}`,
    roles: { subject: "主语", predicate: "谓语", object: "宾语", complement: "补语", attributive: "定语", adverbial: "状语", appositive: "同位语", connector: "连接成分" },
    other: "其他",
  },
  en: {
    learn: "Learn",
    chinese: "Chinese",
    dictation: "Dictation",
    correction: "Correction",
    building: (i, n) => `Sentence building  step ${i} of ${n}`,
    answer: "Answer",
    spaceConfirms: "Space confirms a word",
    submit: "Submit",
    next: "Next",
    resume: "Continue",
    noExercises: "No exercises are turned on",
    noExercisesDetail: "Turn them on in Settings → Learn.",
    empty: (name) => `“${name}” is empty`,
    emptyDetail: "Choose another group, or tap ♡ in Tool mode to add sentences.",
    done: (name) => `Today's ${name} is done`,
    doneDetail: "Choose another exercise or group to continue.",
    finished: "Run complete",
    paused: "Paused. Press Space to continue.",
    anotherRun: "Another run",
    all: "All",
    scope: "What to review",
    play: "Play",
    readAloud: "Read aloud (⌃J)",
    listenAgain: "Listen again (⌃J)",
    hint: "Hint",
    chunks: "Chunks",
    learned: "Learned",
    showAnswer: "Show answer",
    tryAgain: "Try again",
    answerInput: "Answer input",
    scene: (note) => `Scene: ${note}`,
    roles: null,
    other: "Other",
  },
};
const lt = () => learnStrings[state.locale] || learnStrings["zh-CN"];

let review = null; // the last ReviewView
let chunkIndex = 0;
let seenItem = ""; // run/position/step last shown, for dictation's first play
let seenAnswer = ""; // run/position last answered, for speaking after
let wrongShown = 0; // mistakes when the current slot last turned red
let reviewBusy = Promise.resolve();
let reviewPending = 0;

// Review calls run one at a time, in order: every key is one call. The
// input follows Go's answer only once no call is pending, so fast typing
// never loses a letter to an older reply.
function reviewCall(name, ...args) {
  reviewPending++;
  reviewBusy = reviewBusy.then(() =>
    callReview(name, ...args)
      .then((view) => {
        reviewPending--;
        applyReview(view);
      })
      .catch(() => reviewPending--),
  );
  return reviewBusy;
}

function showMode(mode) {
  appMode = mode === "learn" ? "learn" : "tool";
  const learn = appMode === "learn";
  $("tool-face").hidden = learn;
  $("learn-face").hidden = !learn;
  for (const id of ["split", "widen"]) $(id).hidden = learn;
  document.querySelector(".menu-anchor").hidden = learn;
  $("review-scope").hidden = !learn;
  $("review-speak").hidden = !learn;
  $("progress").hidden = !learn;
  hideToast();
  closeScene();
  if (learn) {
    stop();
    stopReading();
    callReview("State").then(applyReview).catch(() => {});
    $("review-input").focus();
  } else {
    restoreFocus();
  }
}

function applyReview(view) {
  if (!view) return;
  const previous = review;
  review = view;
  const session = view.session;
  // A new item: dictation plays it once; the explanation starts on the verb.
  const item = session ? `${session.run}/${session.position}/${session.stepIndex}` : "";
  if (session && session.phase === "answering" && item !== seenItem) {
    seenItem = item;
    wrongShown = session.mistakes;
    if (view.exercise === "dictation" && appMode === "learn") speakEntry();
  }
  const answeredKey = session && session.phase === "answered" ? `${session.run}/${session.position}/${session.retrying}` : "";
  if (answeredKey && answeredKey !== seenAnswer) {
    seenAnswer = answeredKey;
    const chunks = session.structure?.chunks || [];
    chunkIndex = Math.max(0, chunks.findIndex((c) => c.role === "predicate"));
    if (view.speakAfterAnswer && appMode === "learn") speakEntry();
  }
  if (previous?.session && session && session.mistakes === previous.session.mistakes && session.typed !== previous.session.typed) {
    wrongShown = session.mistakes;
  }
  const input = $("review-input");
  if (reviewPending === 0 && !composing && session && input.value !== session.typed) input.value = session.typed;
  if (!session || session.phase !== "answering") input.value = "";
  renderLearn();
}

function speakEntry() {
  const text = review?.session?.text;
  if (!text) return;
  stopReading();
  read(text);
}

function renderLearn() {
  const v = review;
  if (!v) return;
  const s = v.session;
  const L = lt();
  // Header: progress, scope menu, read-aloud.
  $("progress").textContent = s && s.phase !== "finished" ? `${s.position} / ${s.total}` : "";
  const scope = $("review-scope");
  scope.replaceChildren();
  const add = (value, label) => {
    const o = document.createElement("option");
    o.value = value;
    o.textContent = label;
    scope.append(o);
  };
  add("all", `${L.all}  ${v.allCount}`);
  for (const g of v.groups || []) add(g.id || "default", `${g.name}  ${g.count}`);
  scope.value = v.scope;
  scope.title = L.scope;
  $("review-speak").disabled = !s?.text;
  $("review-speak").title = L.readAloud;
  $("review-speak").setAttribute("aria-label", L.play);

  // Prompt.
  const titles = { translation: L.chinese, dictation: L.dictation, correction: L.correction };
  $("prompt-title").textContent = !s
    ? L.learn
    : v.exercise === "building"
      ? L.building(s.stepIndex + 1, s.stepCount)
      : titles[v.exercise] || L.learn;
  $("prompt-group").textContent = s && s.phase !== "finished" ? s.groupName || "" : "";
  const prompt = $("prompt");
  prompt.replaceChildren();
  const title = (text) => {
    const node = document.createElement("div");
    node.className = "title";
    node.textContent = text;
    return node;
  };
  if (v.state === "noExercises") prompt.append(title(L.noExercises));
  else if (v.state === "emptyScope") prompt.append(title(L.empty(v.scopeName)));
  else if (v.state === "doneForToday") prompt.append(title(L.done(v.exerciseName)));
  else if (s?.phase === "finished") prompt.append(title(L.finished));
  else if (s && v.exercise === "dictation") {
    const play = document.createElement("button");
    play.className = "play";
    play.title = L.listenAgain;
    play.setAttribute("aria-label", L.listenAgain);
    play.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z" /></svg>';
    play.addEventListener("click", speakEntry);
    prompt.append(play);
  } else if (s) {
    const text = document.createElement("div");
    text.className = "text" + (v.exercise === "correction" ? " wrong" : "");
    text.textContent = s.prompt;
    prompt.append(text);
  }
  const note = $("prompt-note");
  const showNote = v.showNote && s?.note && s.phase !== "finished";
  note.textContent = showNote ? s.note : "";
  note.title = showNote ? s.note : "";
  note.setAttribute("aria-label", showNote ? L.scene(s.note) : "");

  // Toolbar: the enabled exercises, then Submit / Next / Continue.
  const exercises = $("exercises");
  exercises.replaceChildren();
  (v.exercises || []).forEach((e, i) => {
    const button = document.createElement("button");
    button.className = "mode";
    button.setAttribute("aria-pressed", String(e.selected));
    const key = (mac ? "⌥" : windows ? "Shift+Alt+" : "Alt+") + (i + 1);
    const name = document.createElement("span");
    name.className = "title";
    name.textContent = e.title;
    const kbd = document.createElement("span");
    kbd.className = "kbd";
    kbd.textContent = key;
    button.append(name, kbd);
    button.title = `${e.title} (${key})`;
    button.addEventListener("click", () => reviewCall("ChooseExercise", e.mode));
    exercises.append(button);
  });
  const primary = $("review-primary");
  $("review-primary-label").textContent = !s ? L.submit : s.paused ? L.resume : s.phase === "answering" ? L.submit : L.next;
  primary.disabled = !s || s.phase === "finished";

  // Answer.
  $("answer-title").textContent = L.answer;
  $("answer-hint").textContent = s?.phase === "answering" && !s.paused ? L.spaceConfirms : "";
  const answer = $("answer");
  answer.replaceChildren();
  const detail = (text) => {
    const node = document.createElement("p");
    node.className = "detail";
    node.textContent = text;
    return node;
  };
  if (v.state === "noExercises") answer.append(detail(L.noExercisesDetail));
  else if (v.state === "emptyScope") answer.append(detail(L.emptyDetail));
  else if (v.state === "doneForToday") answer.append(detail(L.doneDetail));
  else if (s?.paused) answer.append(detail(L.paused));
  else if (s?.phase === "finished") answer.append(summaryView(s));
  else if (s?.phase === "answered") answer.append(answeredView(s));
  else if (s) answer.append(slotsView(s));
  $("review-input").setAttribute("aria-label", L.answerInput);
  renderKeyHints();
}

function slotsView(s) {
  const host = document.createElement("div");
  host.className = "slots";
  host.setAttribute(
    "aria-label",
    state.locale === "en"
      ? `${s.confirmed} of ${s.words} words done, typing: ${s.typed}`
      : `已完成 ${s.confirmed} / ${s.words} 个单词，正在输入：${s.typed}`,
  );
  for (const slot of s.slots) {
    const node = document.createElement("span");
    if (slot.punctuation) {
      node.className = "slot punctuation";
      node.textContent = slot.text;
      host.append(node);
      continue;
    }
    const current = slot.index === s.confirmed;
    node.className = "slot" + (slot.index < s.confirmed ? " done" : current ? " current" : "");
    // A wrong word stays red until it is edited.
    if (current && s.mistakes !== wrongShown) node.classList.add("wrong");
    const word = document.createElement("span");
    word.className = "word";
    const ghost = document.createElement("span");
    ghost.className = "ghost";
    ghost.textContent = slot.text;
    word.append(ghost);
    if (current) {
      const typed = document.createElement("span");
      typed.className = "typed";
      typed.textContent = s.typed;
      word.append(typed);
    }
    node.append(word);
    if (slot.trailing) {
      const trailing = document.createElement("span");
      trailing.className = "trailing";
      trailing.textContent = slot.trailing;
      node.append(trailing);
    }
    host.append(node);
  }
  return host;
}

const learnRoleName = (role) => {
  const roles = lt().roles;
  return roles ? roles[role] || lt().other : role.charAt(0).toUpperCase() + role.slice(1);
};

function answeredView(s) {
  const host = document.createElement("div");
  host.className = "answered";
  const chunks = s.structure?.chunks || [];
  if (chunks.length) {
    const flow = document.createElement("div");
    flow.className = "chunks compact";
    chunks.forEach((chunk, ci) => {
      const box = document.createElement("div");
      box.className = "chunk" + (ci === chunkIndex ? " selected" : "");
      box.dataset.role = chunk.role;
      box.setAttribute("aria-label", `${learnRoleName(chunk.role)}：${chunk.text}，${chunk.meaning}`);
      const role = document.createElement("span");
      role.className = "role";
      role.textContent = learnRoleName(chunk.role);
      role.title = chunk.explanation;
      box.append(role);
      for (const w of chunk.words) {
        const word = document.createElement("button");
        word.className = "word";
        const ipa = document.createElement("span");
        ipa.className = "ipa" + (w.aiPhonetics ? " ai" : "");
        ipa.textContent = w.ipa ? `/${w.ipa}/` : " ";
        const text = document.createElement("span");
        text.className = "text";
        text.textContent = w.text;
        const bar = document.createElement("span");
        bar.className = "bar";
        const gloss = document.createElement("span");
        gloss.className = "gloss";
        gloss.textContent = w.gloss;
        word.append(ipa, text, bar, gloss);
        word.addEventListener("click", (e) => {
          e.stopPropagation();
          stopReading();
          read(w.text);
        });
        box.append(word);
      }
      box.addEventListener("click", () => {
        chunkIndex = ci;
        renderLearn();
      });
      flow.append(box);
    });
    host.append(flow);
    const selected = chunks[chunkIndex];
    if (selected) {
      const line = document.createElement("div");
      line.className = "explanation";
      const name = document.createElement("span");
      name.className = "role-name";
      name.textContent = learnRoleName(selected.role);
      const text = document.createElement("span");
      text.textContent = selected.explanation;
      line.append(name, text);
      host.append(line);
    }
  } else {
    const text = document.createElement("div");
    text.className = "sentence-text";
    text.textContent = s.answer || s.text;
    host.append(text);
  }
  const grade = document.createElement("div");
  grade.className = "grade" + (s.grade === "again" ? " again" : "");
  grade.setAttribute("role", "status");
  grade.textContent = s.gradeText;
  host.append(grade);
  return host;
}

function summaryView(s) {
  const host = document.createElement("div");
  host.className = "summary";
  const counts = document.createElement("div");
  counts.className = "counts";
  for (const g of s.summary || []) {
    const item = document.createElement("div");
    item.className = "count";
    const number = document.createElement("span");
    number.className = "number";
    number.textContent = String(g.count);
    const label = document.createElement("span");
    label.className = "label";
    label.textContent = g.title;
    item.append(number, label);
    counts.append(item);
  }
  const again = document.createElement("button");
  again.className = "secondary small";
  again.textContent = lt().anotherRun;
  again.addEventListener("click", () => reviewCall("Start"));
  host.append(counts, again);
  return host;
}

function renderKeyHints() {
  const host = $("key-hints");
  host.replaceChildren();
  const s = review?.session;
  if (!s || s.phase === "finished") return;
  const L = lt();
  const answering = s.phase === "answering";
  const hint = (keys, label, action) => {
    const button = document.createElement("button");
    button.className = "key-hint";
    const caps = document.createElement("span");
    caps.className = "keys";
    for (const key of keys) {
      const kbd = document.createElement("kbd");
      kbd.textContent = key;
      caps.append(kbd);
    }
    const text = document.createElement("span");
    text.textContent = label;
    button.append(caps, text);
    button.setAttribute("aria-label", `${label}，${keys.join(" ")}`);
    button.addEventListener("click", () => {
      action();
      $("review-input").focus();
    });
    host.append(button);
  };
  hint(["⌃", "J"], L.play, speakEntry);
  if (answering) hint(["Tab"], L.hint, () => reviewCall("Hint"));
  else if (s.structure?.chunks?.length) hint(["←", "→"], L.chunks, () => moveChunk(1));
  hint(["⌃", "M"], L.learned, () => reviewCall("MarkLearned"));
  hint(["⌃", ";"], answering ? L.showAnswer : L.tryAgain, () => reviewCall("RevealOrRetry"));
}

function moveChunk(step) {
  const chunks = review?.session?.phase === "answered" ? review.session.structure?.chunks || [] : [];
  if (!chunks.length) return false;
  chunkIndex = (chunkIndex + step + chunks.length) % chunks.length;
  renderLearn();
  return true;
}

// Typing goes to the hidden input, which keeps input methods working.
let composing = false;
$("review-input").addEventListener("compositionstart", () => (composing = true));
$("review-input").addEventListener("compositionend", () => {
  composing = false;
  reviewCall("Typed", $("review-input").value.replace(/\s+/g, ""));
});
$("review-input").addEventListener("input", (e) => {
  if (composing || e.isComposing) return;
  const value = $("review-input").value.replace(/\s+/g, "");
  if (value !== $("review-input").value) $("review-input").value = value;
  reviewCall("Typed", value);
});
$("answer").addEventListener("click", () => $("review-input").focus());
$("review-primary").addEventListener("click", () => {
  reviewCall("Primary");
  $("review-input").focus();
});
$("review-speak").addEventListener("click", speakEntry);
$("review-scope").addEventListener("change", () => reviewCall("ChooseScope", $("review-scope").value));

// Learn mode's keys, before text input: ⌥1–⌥4 exercises (Shift+Alt on
// Windows), Space or Return to confirm and go on, Tab for a hint, ⌃J to
// read, ⌃M learned, ⌃; answer or try again, ⌘→ skip, ← → explanations.
window.addEventListener(
  "keydown",
  (e) => {
    if (appMode !== "learn" || e.isComposing || e.keyCode === 229) return;
    if (document.activeElement === $("review-scope")) return;
    const primary = mac ? e.metaKey : e.ctrlKey;
    let handled = true;
    const digit = /^Digit([1-4])$/.exec(e.code);
    if (digit && e.altKey && !e.ctrlKey && !e.metaKey && e.shiftKey === windows) {
      const exercise = review?.exercises?.[Number(digit[1]) - 1];
      if (exercise) reviewCall("ChooseExercise", exercise.mode);
    } else if (e.ctrlKey && !e.metaKey && e.code === "KeyJ") speakEntry();
    else if (e.ctrlKey && !e.metaKey && e.code === "KeyM") reviewCall("MarkLearned");
    else if (e.ctrlKey && !e.metaKey && e.code === "Semicolon") reviewCall("RevealOrRetry");
    else if (primary && e.key === "ArrowRight") reviewCall("Skip");
    else if (e.key === "Tab" && !e.shiftKey) reviewCall("Hint");
    else if ((e.key === " " || e.key === "Enter") && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (document.activeElement?.matches("button") && e.key === " " && document.activeElement !== $("review-primary")) {
        handled = false; // Space presses a focused button
      } else reviewCall("Primary");
    } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !primary && !e.altKey) {
      handled = moveChunk(e.key === "ArrowLeft" ? -1 : 1);
    } else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true,
);

// The clock stops while the popup is in the background: after a moment
// away, since showing the popup moves focus briefly too.
let blurTimer = 0;
window.addEventListener("blur", () => {
  clearTimeout(blurTimer);
  blurTimer = setTimeout(() => {
    if (appMode === "learn" && !document.hasFocus()) reviewCall("Pause");
  }, 200);
});
window.addEventListener("focus", () => clearTimeout(blurTimer));

mygo.on("app:mode", showMode);
mygo.on("learn:changed", () => {
  if (appMode === "learn") reviewCall("State");
});
callReview("Mode")
  .then((mode) => {
    if (mode === "learn") showMode(mode);
  })
  .catch(() => {});
