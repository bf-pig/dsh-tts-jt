window.__ModuleLoader__.load({ id: "ds-tts-jt", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/state.ts
var state = {
  phase: "idle",
  activeOwner: "",
  activeKind: "",
  activeSynthesisId: "",
  progress: "",
  lastError: "",
  toasts: [],
  dialogOpen: false,
  dialogText: "",
  dialogVoice: "",
  dialogMode: "",
  config: null,
  voices: [],
  currentVoiceId: "",
  status: null,
  demoUrl: ""
};
var listeners = /* @__PURE__ */ new Set();
var toastSeq = 0;
var toastTimers = /* @__PURE__ */ new Set();
function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function getSnapshot() {
  return state;
}
function emit() {
  for (const listener of listeners) listener();
}
function setState(patch) {
  state = { ...state, ...patch };
  emit();
}
function addToast(text, level = "info") {
  toastSeq += 1;
  const toast = { id: toastSeq, text, level };
  setState({ toasts: [...state.toasts, toast] });
  const timer = window.setTimeout(() => {
    toastTimers.delete(timer);
    setState({ toasts: state.toasts.filter((item) => item.id !== toast.id) });
  }, level === "error" ? 9e3 : 5e3);
  toastTimers.add(timer);
}
function clearToastTimers() {
  for (const timer of toastTimers) window.clearTimeout(timer);
  toastTimers.clear();
}
var inputRefs = { sessionId: "" };

// src/client/ui.tsx
var import_react = require("react");

// src/protocol.ts
var KNOWN_DS_VOICES = [
  { id: "mira", name: "\u8D1D\u58F3", gender: "female", description: "\u767E\u53D8\u6D3B\u6CFC" },
  { id: "echo", name: "\u767D\u6D6A", gender: "male", description: "\u660E\u6717\u575A\u5B9A" },
  { id: "stella", name: "\u6D77\u661F", gender: "female", description: "\u4FCF\u76AE\u751C\u7F8E" },
  { id: "tide", name: "\u6697\u6F6E", gender: "male", description: "\u4F4E\u6C89\u6D51\u539A" }
];

// src/routes-shared.ts
var API_PREFIX = "/api/ds-tts";
var SYNTHESIZE_PATH = `${API_PREFIX}/synthesize`;
var AUDIO_PATH = `${API_PREFIX}/audio`;
var EXPORT_PATH = `${API_PREFIX}/export`;
var VOICES_PATH = `${API_PREFIX}/voices`;
var VOICE_PATH = `${API_PREFIX}/voice`;
var STATUS_PATH = `${API_PREFIX}/status`;
var CONFIG_PATH = `${API_PREFIX}/config`;
var CANCEL_PATH = `${API_PREFIX}/cancel`;

// src/client/api.ts
async function jsonFetch(path, init = {}) {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers ?? {} }
  });
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`ds-tts-jt \u8DEF\u7531\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF08HTTP ${response.status.toString()}\uFF09`);
  }
}
async function synthesize(body) {
  return await jsonFetch(SYNTHESIZE_PATH, { method: "POST", body: JSON.stringify(body) });
}
async function exportAudio(body) {
  return await jsonFetch(EXPORT_PATH, { method: "POST", body: JSON.stringify(body) });
}
async function fetchVoices(force = false) {
  return await jsonFetch(`${VOICES_PATH}${force ? "?force=1" : ""}`);
}
async function setVoice(voiceId) {
  return await jsonFetch(VOICE_PATH, { method: "POST", body: JSON.stringify({ voiceId }) });
}
async function fetchStatus(probe = false) {
  return await jsonFetch(`${STATUS_PATH}${probe ? "?probe=1" : ""}`);
}
async function fetchConfig() {
  return await jsonFetch(CONFIG_PATH);
}
async function patchConfig(patch) {
  return await jsonFetch(CONFIG_PATH, {
    method: "PUT",
    body: JSON.stringify(patch)
  });
}
async function cancelSynthesis(id) {
  return await jsonFetch(CANCEL_PATH, { method: "POST", body: JSON.stringify(id === void 0 ? {} : { id }) });
}

// src/client/player.ts
var Player = class {
  constructor() {
    __publicField(this, "audio");
    __publicField(this, "callbacks", {});
    __publicField(this, "currentUrl", "");
  }
  /**
   * 播放一个 URL（自动停掉上一个）。
   * @param url - 同源音频 URL。
   * @param callbacks - 回调。
   * @returns 是否成功开始播放。
   */
  async play(url, callbacks = {}) {
    this.stop();
    this.callbacks = callbacks;
    this.currentUrl = url;
    const audio = new Audio(url);
    this.audio = audio;
    audio.addEventListener("ended", () => {
      if (this.audio !== audio) return;
      this.callbacks.onStateChange?.(false);
      this.callbacks.onEnded?.();
      this.audio = void 0;
      this.currentUrl = "";
    });
    audio.addEventListener("error", () => {
      if (this.audio !== audio) return;
      this.callbacks.onError?.("\u97F3\u9891\u64AD\u653E\u5931\u8D25\uFF08\u6587\u4EF6\u53EF\u80FD\u5DF2\u88AB\u6E05\u7406\uFF09");
      this.callbacks.onStateChange?.(false);
      this.audio = void 0;
      this.currentUrl = "";
    });
    try {
      await audio.play();
      this.callbacks.onStateChange?.(true);
      return true;
    } catch (error) {
      this.callbacks.onError?.(`\u65E0\u6CD5\u64AD\u653E\u97F3\u9891\uFF1A${error instanceof Error ? error.message : String(error)}`);
      this.audio = void 0;
      this.currentUrl = "";
      return false;
    }
  }
  /** 停掉当前播放。 */
  stop() {
    const audio = this.audio;
    this.audio = void 0;
    this.currentUrl = "";
    if (audio !== void 0) {
      try {
        audio.pause();
        audio.src = "";
      } catch {
      }
    }
    this.callbacks.onStateChange?.(false);
  }
  /** 当前是否在播放。 */
  get isPlaying() {
    return this.audio !== void 0 && !this.audio.paused && this.currentUrl !== "";
  }
  /** 直接播放一个公开试听地址（DS CDN，不需要合成）。 */
  async playUrl(url, callbacks = {}) {
    return await this.play(url, callbacks);
  }
};
var player = new Player();
function downloadAudio(url, fileName) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

// src/client/actions.ts
function reportFailure(result) {
  const extra = result.detail === void 0 || result.detail === "" ? "" : `\uFF08${result.detail}\uFF09`;
  addToast(`${result.error}${extra}`, "error");
  setState({ phase: "error", progress: "", activeOwner: "", activeKind: "", lastError: result.error });
}
function progressText(regenerate) {
  return regenerate ? "\u91CD\u65B0\u751F\u6210\u4E2D\u2026\uFF08\u4F1A\u5408\u6210\u65B0\u7684\u4E00\u7248\uFF09" : "\u6295\u9012\u4E2D\u2026\uFF08\u9996\u6B21\u4F1A\u6162\u4E00\u4E9B\uFF09";
}
async function makeAudio(text, options = {}) {
  const trimmed = text.trim();
  if (trimmed === "") {
    addToast("\u6CA1\u6709\u53EF\u6717\u8BFB\u7684\u6B63\u6587", "error");
    return void 0;
  }
  const regenerate = options.regenerate === true;
  const owner = options.owner ?? "dialog";
  setState({
    phase: "submitting",
    activeOwner: owner,
    activeKind: options.kind ?? "speak",
    progress: progressText(regenerate),
    lastError: ""
  });
  let result;
  try {
    result = await synthesize({
      text: trimmed,
      ...options.voice !== void 0 && options.voice !== "" ? { voice: options.voice } : {},
      ...options.mode !== void 0 ? { mode: options.mode } : {},
      ...regenerate ? { regenerate: true } : {},
      ...inputRefs.sessionId !== "" ? { sessionId: inputRefs.sessionId } : {}
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    addToast(`\u8BF7\u6C42 ds-tts-jt \u5931\u8D25\uFF1A${message}`, "error");
    setState({ phase: "error", progress: "", activeOwner: "", activeKind: "", lastError: message });
    return void 0;
  }
  if (!result.ok) {
    reportFailure(result);
    return void 0;
  }
  if (result.truncated) addToast("\u5185\u5BB9\u8F83\u957F\uFF0C\u672C\u6B21\u53EA\u6717\u8BFB\u4E86\u524D\u4E00\u90E8\u5206\uFF08\u53EF\u5728\u8BBE\u7F6E\u91CC\u8C03\u5927\u4E0A\u9650\uFF09");
  if (result.regenerated) addToast("\u5DF2\u91CD\u65B0\u751F\u6210\u4E00\u7248\u65B0\u97F3\u9891");
  return result;
}
async function speak(text, owner, options = {}) {
  const made = await makeAudio(text, { ...options, owner, kind: options.regenerate === true ? "regen" : "speak" });
  if (made === void 0) return;
  setState({ phase: "submitting", activeOwner: owner, activeKind: made.regenerated ? "regen" : "speak", activeSynthesisId: made.id, progress: "\u51C6\u5907\u64AD\u653E\u2026" });
  const kind = made.regenerated ? "regen" : "speak";
  const started = await player.play(made.url, {
    onEnded: () => {
      setState({ phase: "idle", activeOwner: "", activeKind: "", activeSynthesisId: "", progress: "" });
    },
    onError: (message) => {
      addToast(message, "error");
      setState({ phase: "error", activeOwner: "", activeKind: "", activeSynthesisId: "", progress: "", lastError: message });
    }
  });
  if (started) {
    setState({
      phase: "playing",
      activeOwner: owner,
      activeKind: kind,
      activeSynthesisId: made.id,
      progress: `\u64AD\u653E\u4E2D \xB7 ${made.voice} \xB7 ${made.seconds > 0 ? `${made.seconds.toFixed(1)} \u79D2` : made.ext}${made.regenerated ? " \xB7 \u65B0\u751F\u6210" : ""}`
    });
  }
}
async function downloadText(text, nameHint, options = {}) {
  const made = await makeAudio(text, { ...options, owner: "download", kind: "speak" });
  if (made === void 0) return;
  downloadAudio(made.url, `${nameHint}-${made.id}.${made.ext}`);
  addToast(`\u5DF2\u5F00\u59CB\u4E0B\u8F7D ${made.ext.toUpperCase()}\uFF08${(made.bytes / 1024).toFixed(1)} KB\uFF09`);
  setState({ phase: "idle", activeOwner: "", activeKind: "", progress: "" });
}
async function saveToWorkspace(text, options = {}) {
  if (inputRefs.sessionId === "") {
    addToast("\u8FD8\u6CA1\u6709\u4F1A\u8BDD\u4E0A\u4E0B\u6587\uFF0C\u65E0\u6CD5\u5B9A\u4F4D\u5DE5\u4F5C\u533A", "error");
    return;
  }
  const made = await makeAudio(text, { ...options, owner: "save", kind: "speak" });
  if (made === void 0) return;
  const result = await exportAudio({ id: made.id, ext: made.ext, sessionId: inputRefs.sessionId });
  if (result.ok) {
    addToast(`\u5DF2\u5B58\u5230\u5DE5\u4F5C\u533A\uFF1A${result.path}`);
  } else {
    addToast(`${result.error}${result.detail === void 0 ? "" : `\uFF08${result.detail}\uFF09`}`, "error");
  }
  setState({ phase: "idle", activeOwner: "", activeKind: "", progress: "" });
}
function stopAll() {
  player.stop();
  void cancelSynthesis().catch(() => void 0);
  setState({ phase: "idle", activeOwner: "", activeKind: "", activeSynthesisId: "", progress: "", lastError: "" });
}

// src/client/icons.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var OFFICIAL_16 = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.31831,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true
};
function FallbackStop() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...OFFICIAL_16, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "4.2", y: "4.2", width: "7.6", height: "7.6", rx: "1.2", fill: "currentColor", stroke: "none" }) });
}
function FallbackLoading() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...OFFICIAL_16, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.2a5.8 5.8 0 1 1-5.8 5.8" }) });
}
function FallbackClose() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...OFFICIAL_16, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2" }) });
}
function FallbackRefresh() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...OFFICIAL_16, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.5 8a5.5 5.5 0 1 1-1.7-3.98" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.6 2.6v3.2h-3.2" })
  ] });
}
function FallbackDownload() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...OFFICIAL_16, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.8v7" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.4 7.2L8 9.8l2.6-2.6" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.2 12.6h9.6" })
  ] });
}
function SpeakerGlyph(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "path",
      {
        d: "M9.31006 14.8936C9.30005 14.9767 9.26249 15.2257 9.03858 15.4171C8.95084 15.492 8.84784 15.5468 8.73682 15.5782C8.45324 15.6584 8.22543 15.5514 8.15088 15.5137C8.07158 15.4737 7.98931 15.4174 7.95068 15.3917L3.15479 12.1944H2.86572C2.50642 12.1944 2.18033 12.195 1.91358 12.1661C1.63391 12.1357 1.33732 12.0666 1.0669 11.8702C0.922729 11.7654 0.795709 11.6383 0.690919 11.4942C0.494309 11.2236 0.424376 10.9264 0.394044 10.6466C0.365138 10.3798 0.365724 10.0538 0.365724 9.69441V6.29206C0.365723 5.933 0.365196 5.60754 0.394044 5.34089C0.42437 5.06099 0.494281 4.76388 0.690919 4.49323C0.795763 4.34895 0.922602 4.22209 1.0669 4.11726C1.33741 3.92073 1.6338 3.85073 1.91358 3.82038C2.18033 3.79148 2.50642 3.79206 2.86572 3.79206H3.71826L7.91065 0.647532C7.95088 0.617359 8.03247 0.555178 8.11084 0.509836C8.18041 0.469607 8.41182 0.341459 8.71045 0.41511C8.79681 0.436447 8.87927 0.471498 8.95361 0.519602L9.0249 0.57136L9.10498 0.647532C9.27169 0.829111 9.30067 1.03833 9.30908 1.10847C9.31986 1.19842 9.31885 1.30131 9.31885 1.35163V14.6593C9.31885 14.7057 9.32069 14.8054 9.31006 14.8936ZM1.76611 9.69441C1.76611 10.0846 1.76686 10.3213 1.78565 10.4952C1.79436 10.5757 1.805 10.6216 1.81299 10.6466C1.81667 10.658 1.81947 10.6644 1.8208 10.6671C1.8219 10.6693 1.82275 10.671 1.82275 10.671C1.84121 10.6964 1.86377 10.7189 1.88916 10.7374C1.88916 10.7374 1.8908 10.7382 1.89307 10.7393C1.89569 10.7406 1.90216 10.7435 1.91358 10.7471C1.93852 10.7551 1.98446 10.7658 2.06494 10.7745C2.23879 10.7933 2.47538 10.795 2.86572 10.795H3.57959L7.91943 13.6876V2.3907L4.18408 5.19245H2.86572C2.47542 5.19245 2.23878 5.19317 2.06494 5.21198C1.98446 5.2207 1.93852 5.23134 1.91358 5.23933C1.90209 5.24302 1.8957 5.24584 1.89307 5.24714C1.89068 5.24833 1.88916 5.25007 1.88916 5.25007C1.86389 5.26851 1.84114 5.29117 1.82275 5.31648L1.8208 5.31941C1.8195 5.32203 1.81666 5.3285 1.81299 5.33991C1.805 5.36486 1.79436 5.4108 1.78565 5.49128C1.76682 5.66512 1.76611 5.90173 1.76611 6.29206V9.69441Z",
        fill: "currentColor"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "path",
      {
        d: "M11.2036 4.90008C12.9119 6.60839 12.9118 9.37826 11.2036 11.0866L10.2133 10.0964C11.3748 8.93476 11.3749 7.05189 10.2133 5.89032L11.2036 4.90008Z",
        fill: "currentColor"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "path",
      {
        d: "M13.4306 2.67302C16.3689 5.61129 16.3688 10.3753 13.4306 13.3136L12.4404 12.3234C14.8319 9.93183 14.8319 6.0548 12.4404 3.66326L13.4306 2.67302Z",
        fill: "currentColor"
      }
    )
  ] });
}
function PlayingBars(props) {
  const bars = [
    { x: 1, begin: "0s" },
    { x: 5, begin: "-1.2s" },
    { x: 9, begin: "-0.8s" },
    { x: 13, begin: "-0.4s" }
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", ...props, children: bars.map((bar) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("rect", { x: bar.x, y: "1", width: "2", height: "14", rx: "1", fill: "currentColor", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "animate",
      {
        attributeName: "height",
        values: "14;4;14",
        keyTimes: "0;0.5;1",
        calcMode: "spline",
        keySplines: "0.42 0 0.58 1;0.42 0 0.58 1",
        dur: "1.6s",
        begin: bar.begin,
        repeatCount: "indefinite"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "animate",
      {
        attributeName: "y",
        values: "1;6;1",
        keyTimes: "0;0.5;1",
        calcMode: "spline",
        keySplines: "0.42 0 0.58 1;0.42 0 0.58 1",
        dur: "1.6s",
        begin: bar.begin,
        repeatCount: "indefinite"
      }
    )
  ] }, bar.x)) });
}
var IconStop = FallbackStop;
var IconLoading = FallbackLoading;
var IconDownload = FallbackDownload;
var IconRefresh = FallbackRefresh;
var IconClose = FallbackClose;
function SaveGlyph(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...OFFICIAL_16, ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.3 3.3h6l3.4 3.4v6H3.3z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.9 3.3v3.3h3.8V3.3" })
  ] });
}

// src/client/transcript.ts
function assistantTextOf(snapshot, messageId) {
  for (const node of snapshot.legacy.nodes) {
    if (node.kind !== "assistant") continue;
    if (node.messageId === void 0 || String(node.messageId) !== messageId) continue;
    const parts = [];
    for (const block of node.blocks) {
      if (block.kind === "text") parts.push(block.text);
    }
    return parts.join("\n\n");
  }
  return "";
}
function useAssistantText(useChat, messageId) {
  return useChat((snapshot) => assistantTextOf(snapshot, messageId));
}

// src/client/ui.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function SpeakAction(props) {
  const text = useAssistantText(props.useChat, String(props.messageId));
  const state2 = (0, import_react.useSyncExternalStore)(subscribe, getSnapshot);
  const mine = state2.activeOwner === String(props.messageId);
  const busy = mine && state2.activeKind === "speak" && state2.phase === "submitting";
  const playing = mine && state2.activeKind === "speak" && state2.phase === "playing";
  const otherBusy = mine && state2.activeKind === "regen" && state2.phase === "submitting";
  const disabled = text.trim() === "" || otherBusy;
  const onClick = () => {
    if (busy || playing) {
      stopAll();
      return;
    }
    inputRefs.sessionId = props.sessionId === void 0 ? inputRefs.sessionId : String(props.sessionId);
    void speak(text, String(props.messageId), {});
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      className: `ds-tts-icon-btn${playing ? " ds-tts-icon-btn--on" : ""}`,
      onClick,
      disabled,
      title: text.trim() === "" ? "\u8FD9\u6761\u6D88\u606F\u6CA1\u6709\u53EF\u6717\u8BFB\u7684\u6B63\u6587" : otherBusy ? "\u53E6\u4E00\u4E2A\u6717\u8BFB\u64CD\u4F5C\u6B63\u5728\u8FDB\u884C\uFF0C\u8BF7\u7A0D\u5019" : playing ? "\u505C\u6B62\u6717\u8BFB" : busy ? "\u6B63\u5728\u5408\u6210\u2026\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : "\u7528 DeepSeek \u5B98\u65B9\u97F3\u8272\u6717\u8BFB",
      "aria-label": playing ? "\u505C\u6B62\u6717\u8BFB" : "\u6717\u8BFB",
      "aria-pressed": playing,
      children: busy ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-spin", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconLoading, {}) }) : playing ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(PlayingBars, {}) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SpeakerGlyph, {})
    }
  );
}
function RegenerateAction(props) {
  const text = useAssistantText(props.useChat, String(props.messageId));
  const state2 = (0, import_react.useSyncExternalStore)(subscribe, getSnapshot);
  const mine = state2.activeOwner === String(props.messageId);
  const busy = mine && state2.activeKind === "regen" && state2.phase === "submitting";
  const otherBusy = mine && state2.activeKind === "speak" && state2.phase === "submitting";
  const disabled = text.trim() === "" || otherBusy;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      className: "ds-tts-icon-btn",
      disabled,
      title: text.trim() === "" ? "\u8FD9\u6761\u6D88\u606F\u6CA1\u6709\u53EF\u6717\u8BFB\u7684\u6B63\u6587" : otherBusy ? "\u53E6\u4E00\u4E2A\u6717\u8BFB\u64CD\u4F5C\u6B63\u5728\u8FDB\u884C\uFF0C\u8BF7\u7A0D\u5019" : "\u91CD\u65B0\u751F\u6210\u4E00\u7248\u65B0\u97F3\u9891\uFF08DS \u6BCF\u6B21\u5408\u6210\u7684\u58F0\u97F3\u53EF\u80FD\u4E0D\u540C\uFF09",
      "aria-label": "\u91CD\u65B0\u751F\u6210",
      onClick: () => {
        inputRefs.sessionId = props.sessionId === void 0 ? inputRefs.sessionId : String(props.sessionId);
        void speak(text, String(props.messageId), { regenerate: true });
      },
      children: busy ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-spin", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconLoading, {}) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconRefresh, {})
    }
  );
}
function DownloadAction(props) {
  const text = useAssistantText(props.useChat, String(props.messageId));
  const disabled = text.trim() === "";
  const mirror = () => {
    inputRefs.sessionId = props.sessionId === void 0 ? inputRefs.sessionId : String(props.sessionId);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "ds-tts-icon-pair", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: "ds-tts-icon-btn",
        disabled,
        title: disabled ? "\u8FD9\u6761\u6D88\u606F\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6B63\u6587" : "\u5BFC\u51FA\u97F3\u9891\u5E76\u4E0B\u8F7D",
        "aria-label": "\u5BFC\u51FA\u97F3\u9891",
        onClick: () => {
          mirror();
          void downloadText(text, "ds-tts-jt", {});
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconDownload, {})
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: "ds-tts-icon-btn",
        disabled,
        title: disabled ? "\u8FD9\u6761\u6D88\u606F\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6B63\u6587" : "\u5BFC\u51FA\u5230\u5F53\u524D\u4F1A\u8BDD\u5DE5\u4F5C\u533A .dsh/tts/",
        "aria-label": "\u5B58\u5230\u5DE5\u4F5C\u533A",
        onClick: () => {
          mirror();
          void saveToWorkspace(text, {});
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SaveGlyph, {})
      }
    )
  ] });
}
function ComposerAskButton(props) {
  if (props.sessionId !== void 0) inputRefs.sessionId = String(props.sessionId);
  const state2 = (0, import_react.useSyncExternalStore)(subscribe, getSnapshot);
  const busy = state2.phase === "submitting";
  const playing = state2.phase === "playing";
  const onClick = () => {
    if (busy || playing) {
      stopAll();
      return;
    }
    setState({ dialogOpen: true });
  };
  const title = busy ? "\u6B63\u5728\u5408\u6210\u2026\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : playing ? "\u6B63\u5728\u6717\u8BFB\uFF08\u70B9\u51FB\u505C\u6B62\uFF09" : "\u6717\u8BFB\u4EFB\u610F\u6587\u5B57\uFF08DeepSeek \u5B98\u65B9\u97F3\u8272\uFF09";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      type: "button",
      className: `ds-tts-icon-btn${playing ? " ds-tts-icon-btn--on" : ""}`,
      title,
      "aria-label": title,
      "aria-pressed": playing,
      onClick,
      children: busy ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-spin", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconLoading, {}) }) : playing ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(PlayingBars, {}) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SpeakerGlyph, {})
    }
  );
}
function voiceOptions(voices) {
  if (voices.length > 0) {
    return voices.map((voice) => ({ id: voice.id, label: `${voice.name}\uFF08${voice.id}\uFF09${voice.description === "" ? "" : ` \xB7 ${voice.description}`}` }));
  }
  return KNOWN_DS_VOICES.map((voice) => ({ id: voice.id, label: `${voice.name}\uFF08${voice.id}\uFF09\xB7 ${voice.description}` }));
}
function Overlay() {
  const state2 = (0, import_react.useSyncExternalStore)(subscribe, getSnapshot);
  const [voices, setVoices] = (0, import_react.useState)([]);
  const busy = state2.phase === "submitting";
  (0, import_react.useEffect)(() => {
    if (!state2.dialogOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") setState({ dialogOpen: false });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state2.dialogOpen]);
  (0, import_react.useEffect)(() => {
    if (!state2.dialogOpen || voices.length > 0) return;
    let cancelled = false;
    void fetchVoices().then((result) => {
      if (cancelled) return;
      if (result.ok) setVoices(result.voices);
    });
    return () => {
      cancelled = true;
    };
  }, [state2.dialogOpen, voices.length]);
  const showBar = state2.phase === "submitting" || state2.phase === "playing";
  const charCount = state2.dialogText.trim().length;
  const maxChars = state2.config?.maxChars ?? 2e3;
  const selectedVoiceId = state2.dialogVoice !== "" ? state2.dialogVoice : state2.config?.voice ?? "mira";
  const estimateSeconds = charCount === 0 ? 0 : Math.max(1, Math.round(charCount / 5.4));
  const voiceArg = state2.dialogVoice === "" ? void 0 : state2.dialogVoice;
  const modeArg = state2.dialogMode === "user" || state2.dialogMode === "echo" || state2.dialogMode === "auto" ? state2.dialogMode : void 0;
  const demoUrl = (() => {
    const fromServer = voices.find((voice) => voice.id === selectedVoiceId);
    const urls = fromServer?.demoUrls;
    if (urls !== void 0) {
      const picked = urls.zh ?? Object.values(urls)[0];
      if (picked !== void 0 && picked !== "") return picked;
    }
    return "";
  })();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-layer", children: [
    showBar ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-bar", role: "status", "aria-live": "polite", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `ds-tts-bar-icon${state2.phase === "submitting" ? " ds-tts-bar-icon--spin" : ""}`, children: state2.phase === "submitting" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconLoading, {}) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconStop, {}) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-bar-text", children: state2.progress === "" ? "\u5904\u7406\u4E2D\u2026" : state2.progress }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "ds-tts-bar-stop", onClick: stopAll, "aria-label": "\u505C\u6B62", title: "\u505C\u6B62", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconStop, {}),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u505C\u6B62" })
      ] })
    ] }) : null,
    state2.dialogOpen ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-modal-backdrop", onClick: () => setState({ dialogOpen: false }), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "div",
      {
        className: "ds-tts-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "\u6717\u8BFB\u6587\u5B57",
        onClick: (event) => event.stopPropagation(),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-modal-glyph", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SpeakerGlyph, {}) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-modal-title", children: "\u6717\u8BFB\u6587\u5B57" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "ds-tts-icon-btn",
                onClick: () => setState({ dialogOpen: false }),
                "aria-label": "\u5173\u95ED",
                title: "\u5173\u95ED",
                children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClose, {})
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-body", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-main", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "textarea",
                {
                  className: "ds-tts-textarea",
                  placeholder: "\u5728\u8FD9\u91CC\u8F93\u5165\u6216\u7C98\u8D34\u8981\u6717\u8BFB\u7684\u6587\u5B57\u2026",
                  "aria-label": "\u8981\u6717\u8BFB\u7684\u6587\u5B57",
                  autoFocus: true,
                  value: state2.dialogText,
                  onChange: (event) => setState({ dialogText: event.target.value }),
                  rows: 7
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                  charCount,
                  " \u5B57"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                  "\u4E0A\u9650 ",
                  maxChars
                ] })
              ] }),
              state2.phase === "submitting" && state2.activeOwner === "dialog" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-status", role: "status", "aria-live": "polite", children: state2.progress === "" ? "\u5904\u7406\u4E2D\u2026" : state2.progress }) : null,
              state2.lastError !== "" && !busy ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-status ds-tts-status--error", role: "alert", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: state2.lastError }),
                charCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "ds-tts-btn ds-tts-btn--quiet",
                    onClick: () => {
                      void speak(state2.dialogText, "dialog", { voice: voiceArg, mode: modeArg });
                    },
                    children: "\u91CD\u8BD5"
                  }
                ) : null
              ] }) : null
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("aside", { className: "ds-tts-modal-side", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u97F3\u8272" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "select",
                  {
                    className: "ds-tts-select",
                    value: state2.dialogVoice,
                    onChange: (event) => setState({ dialogVoice: event.target.value }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: "", children: [
                        "\u8DDF\u968F\u8BBE\u7F6E\uFF08",
                        state2.config?.voice ?? "mira",
                        "\uFF09"
                      ] }),
                      voiceOptions(voices).map((option) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: option.id, children: option.label }, option.id))
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u6295\u9012\u6A21\u5F0F" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "select",
                  {
                    className: "ds-tts-select",
                    value: state2.dialogMode,
                    onChange: (event) => setState({ dialogMode: event.target.value }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: "", children: [
                        "\u8DDF\u968F\u8BBE\u7F6E\uFF08",
                        state2.config?.mode ?? "echo",
                        "\uFF09"
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "echo", children: "echo\uFF08\u9ED8\u8BA4\uFF09" }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "auto", children: "auto" }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "user", children: "user" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-hint", children: [
                "\u9884\u8BA1\u7EA6 ",
                estimateSeconds,
                " \u79D2 \xB7 \u9700\u8981\u4E13\u7528\u6D4F\u89C8\u5668\u5728\u8FD0\u884C"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  type: "button",
                  className: "ds-tts-btn",
                  disabled: demoUrl === "",
                  title: demoUrl === "" ? "\u8FD9\u4E2A\u97F3\u8272\u6CA1\u6709\u516C\u5F00\u8BD5\u542C\u5730\u5740" : "\u64AD\u653E\u5B98\u65B9 CDN \u7684\u97F3\u8272\u8BD5\u542C",
                  onClick: () => {
                    if (demoUrl === "") return;
                    void player.playUrl(demoUrl, { onError: (message) => addToast(message, "error") });
                  },
                  children: "\u8BD5\u542C\u97F3\u8272"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-foot", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "ds-tts-btn ds-tts-btn--quiet",
                disabled: busy || charCount === 0,
                onClick: () => {
                  void saveToWorkspace(state2.dialogText, { voice: voiceArg, mode: modeArg });
                },
                children: "\u5B58\u5230\u5DE5\u4F5C\u533A"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-spacer" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "ds-tts-btn",
                disabled: busy || charCount === 0,
                title: "\u518D\u5408\u6210\u4E00\u7248\u65B0\u97F3\u9891\uFF08DS \u6BCF\u6B21\u5408\u6210\u7684\u58F0\u97F3\u53EF\u80FD\u4E0D\u540C\uFF09",
                onClick: () => {
                  void speak(state2.dialogText, "dialog", { voice: voiceArg, mode: modeArg, regenerate: true });
                },
                children: "\u91CD\u65B0\u751F\u6210"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "ds-tts-btn",
                disabled: busy || charCount === 0,
                onClick: () => {
                  void downloadText(state2.dialogText, "ds-tts-jt", { voice: voiceArg, mode: modeArg });
                },
                children: "\u4E0B\u8F7D"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "ds-tts-btn ds-tts-btn--primary",
                disabled: busy || charCount === 0,
                onClick: () => {
                  void speak(state2.dialogText, "dialog", { voice: voiceArg, mode: modeArg });
                },
                children: "\u6717\u8BFB"
              }
            )
          ] })
        ]
      }
    ) }) : null,
    state2.toasts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-toasts", "aria-live": "polite", children: state2.toasts.map((toast) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        className: `ds-tts-toast${toast.level === "error" ? " ds-tts-toast--error" : ""}`,
        role: toast.level === "error" ? "alert" : "status",
        children: toast.text
      },
      toast.id
    )) }) : null
  ] });
}
function SettingsRow() {
  const state2 = (0, import_react.useSyncExternalStore)(subscribe, getSnapshot);
  const [voices, setVoices] = (0, import_react.useState)([]);
  const [draftPath, setDraftPath] = (0, import_react.useState)("");
  const [busy, setBusy] = (0, import_react.useState)("");
  const [statusText, setStatusText] = (0, import_react.useState)("");
  const [loadError, setLoadError] = (0, import_react.useState)("");
  const [reloadKey, setReloadKey] = (0, import_react.useState)(0);
  (0, import_react.useEffect)(() => {
    let cancelled = false;
    void (async () => {
      try {
        const config2 = await fetchConfig();
        if (cancelled) return;
        if (config2.ok) {
          setState({ config: config2.config });
          setDraftPath(config2.config.browserPath);
          setLoadError("");
        } else {
          setLoadError("\u8BFB\u53D6\u914D\u7F6E\u5931\u8D25");
        }
        const list = await fetchVoices();
        if (!cancelled && list.ok) {
          setVoices(list.voices);
          setState({ voices: list.voices, currentVoiceId: list.currentVoiceId ?? "" });
        }
        const result = await fetchStatus();
        if (!cancelled) setState({ status: result });
      } catch (error) {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);
  const config = state2.config;
  const update = async (patch) => {
    const result = await patchConfig(patch);
    if (result.ok && result.config !== void 0) {
      setState({ config: result.config });
      return true;
    }
    addToast(result.error ?? "\u914D\u7F6E\u5199\u5165\u5931\u8D25", "error");
    return false;
  };
  if (config === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-settings", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        "\u8BED\u97F3\u6717\u8BFB\uFF08ds-tts-jt\uFF09\uFF1A",
        loadError === "" ? "\u6B63\u5728\u8BFB\u53D6\u914D\u7F6E\u2026" : `\u8BFB\u53D6\u914D\u7F6E\u5931\u8D25\uFF1A${loadError}`
      ] }),
      loadError === "" ? null : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "ds-tts-btn",
          onClick: () => {
            setLoadError("");
            setReloadKey((value) => value + 1);
          },
          children: "\u91CD\u8BD5"
        }
      ) })
    ] });
  }
  const demoUrl = (() => {
    const id = config.voice;
    const voice = voices.find((item) => item.id === id) ?? KNOWN_DS_VOICES.find((item) => item.id === id);
    if (voice === void 0 || !("demoUrls" in voice)) return "";
    const urls = voice.demoUrls;
    return urls.zh ?? Object.values(urls)[0] ?? "";
  })();
  const status = state2.status;
  const dsStateText = (() => {
    if (status === null) return "\u672A\u68C0\u6D4B";
    if (!status.browser.connected) return "\u6D4F\u89C8\u5668\u672A\u8FDE\u901A";
    if (!status.ds.pageFound) return "\u672A\u6253\u5F00 DS \u9875\u9762";
    return status.ds.loggedIn ? "\u5DF2\u767B\u5F55 DS" : "\u5DF2\u6253\u5F00\u9875\u9762\u4F46\u672A\u767B\u5F55";
  })();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-settings", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-settings-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u8BED\u97F3\u6717\u8BFB\uFF08ds-tts-jt \xB7 DeepSeek \u5B98\u65B9\u97F3\u8272\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "ds-tts-hint", children: dsStateText })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-label", children: [
        "\u97F3\u8272",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "select",
          {
            className: "ds-tts-select",
            value: config.voice,
            onChange: (event) => {
              const voiceId = event.target.value;
              void update({ voice: voiceId });
            },
            children: voiceOptions(voices).map((option) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: option.id, children: option.label }, option.id))
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "ds-tts-btn",
          disabled: demoUrl === "",
          onClick: () => {
            if (demoUrl === "") return;
            void player.playUrl(demoUrl, { onError: (message) => addToast(message, "error") });
          },
          children: "\u8BD5\u542C"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "ds-tts-btn",
          disabled: busy !== "",
          onClick: () => {
            setBusy("voice");
            void setVoice(config.voice).then((result) => {
              addToast(result.ok ? `${config.voice} \u5DF2\u8BBE\u4E3A DS \u8D26\u53F7\u97F3\u8272` : result.error, result.ok ? "info" : "error");
            }).finally(() => setBusy(""));
          },
          title: "\u5B98\u65B9\u63A5\u53E3\u662F\u8D26\u53F7\u7EA7\u8BBE\u7F6E\uFF1A\u8FD9\u4F1A\u628A DS \u8D26\u53F7\u91CC\u7684\u300C\u6717\u8BFB\u97F3\u8272\u300D\u4E5F\u6539\u6210\u540C\u4E00\u4E2A",
          children: "\u540C\u6B65\u5230 DS \u8D26\u53F7"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-hint", children: "\u300C\u540C\u6B65\u5230 DS \u8D26\u53F7\u300D\u4F1A\u4FEE\u6539 DeepSeek \u8D26\u53F7\u7EA7\u7684\u6717\u8BFB\u97F3\u8272\uFF1B\u53EA\u6539\u8D26\u53F7\u8BBE\u7F6E\uFF0C\u4E0D\u5F71\u54CD\u672C\u63D2\u4EF6\u7684\u672C\u5730\u97F3\u8272\u9009\u62E9\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-label", children: [
        "\u683C\u5F0F",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { className: "ds-tts-select", value: config.format, onChange: (event) => void update({ format: event.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "pcm", children: "WAV\uFF08\u65E0\u635F\uFF0C\u63A8\u8350\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "opus", children: "Opus\uFF08\u4F53\u79EF\u5C0F\uFF09" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-label", children: [
        "\u6295\u9012\u6A21\u5F0F",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { className: "ds-tts-select", value: config.mode, onChange: (event) => void update({ mode: event.target.value }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "auto", children: "auto\uFF08\u5148\u8BD5 user\uFF0C\u5931\u8D25\u964D\u7EA7 echo\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "user", children: "user\uFF08\u8BFB\u4F60\u81EA\u5DF1\u7684\u8BDD\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "echo", children: "echo\uFF08\u8BFB\u6A21\u578B\u56DE\u663E\uFF09" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-label", children: [
        "\u4E0A\u9650",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            className: "ds-tts-input ds-tts-input--num",
            type: "number",
            min: 50,
            max: 2e4,
            defaultValue: config.maxChars,
            onBlur: (event) => {
              const value = Number(event.target.value);
              if (!Number.isFinite(value) || value < 50 || value > 2e4) {
                addToast("\u4E0A\u9650\u9700\u5728 50\u201320000 \u4E4B\u95F4", "error");
                event.target.value = String(config.maxChars);
                return;
              }
              const next = Math.round(value);
              if (next !== config.maxChars) void update({ maxChars: next });
            },
            onKeyDown: (event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }
          },
          config.maxChars
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-check", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: config.echoVerify, onChange: (event) => void update({ echoVerify: event.target.checked }) }),
        "\u6821\u9A8C\u56DE\u663E\uFF08echo \u6A21\u5F0F\u4E0B\u6BD4\u5BF9\u6A21\u578B\u662F\u5426\u539F\u6837\u590D\u8FF0\uFF09"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-check", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: config.cacheEnabled, onChange: (event) => void update({ cacheEnabled: event.target.checked }) }),
        "\u542F\u7528\u7F13\u5B58\uFF08\u540C\u6587\u672C\u79D2\u56DE\uFF09"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-modal-row", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "ds-tts-label ds-tts-label--grow", children: [
      "\u6D4F\u89C8\u5668\u8DEF\u5F84",
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "input",
        {
          className: "ds-tts-input",
          value: draftPath,
          placeholder: "\u7559\u7A7A\u81EA\u52A8\u63A2\u6D4B Edge / Chrome",
          onChange: (event) => setDraftPath(event.target.value),
          onBlur: () => {
            if (draftPath !== config.browserPath) void update({ browserPath: draftPath });
          }
        }
      )
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "ds-tts-modal-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "ds-tts-btn",
          disabled: busy !== "",
          onClick: () => {
            setBusy("probe");
            void fetchStatus(true).then((result) => {
              setState({ status: result });
              const probe = result.ds.lastProbe;
              setStatusText(
                [
                  `\u6D4F\u89C8\u5668\uFF1A${result.browser.connected ? `\u5DF2\u8FDE\u901A\uFF08${result.browser.browserVersion}\uFF09` : "\u672A\u8FDE\u901A"}`,
                  `DS \u9875\u9762\uFF1A${result.ds.pageFound ? result.browser.pageUrl || "\u5DF2\u6253\u5F00" : "\u672A\u6253\u5F00"}`,
                  `DS \u767B\u5F55\uFF1A${result.ds.pageFound ? result.ds.loggedIn ? "\u5DF2\u767B\u5F55" : "\u672A\u767B\u5F55" : "(\u9700\u5148\u6253\u5F00\u9875\u9762)"}`,
                  `\u670D\u52A1\u7AEF\u653E\u884C\uFF1A${result.ds.allowed === null ? "\u672A\u63A2\u6D4B" : result.ds.allowed ? "\u662F" : "\u5426"}`,
                  probe === null ? "" : `\u6700\u8FD1\u63A2\u6D4B\uFF1A${probe.msg}`,
                  `\u6295\u9012\u6A21\u5F0F\uFF1A${result.config.mode}\uFF08\u5DF2\u9A8C user=${result.ds.userModeSupported === null ? "\u672A\u77E5" : String(result.ds.userModeSupported)}\uFF09`,
                  `\u4E13\u7528\u4F1A\u8BDD\uFF1A${result.ds.chatSessionId === "" ? "(\u672A\u5EFA\u7ACB)" : result.ds.chatSessionId}`,
                  `\u7F13\u5B58\uFF1A${result.cache.files} \u4E2A / ${(result.cache.bytes / 1024 / 1024).toFixed(1)} MB`
                ].filter((line) => line !== "").join(" \xB7 ")
              );
            }).catch((error) => setStatusText(error instanceof Error ? error.message : String(error))).finally(() => setBusy(""));
          },
          children: "\u72B6\u6001\u81EA\u67E5"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "ds-tts-btn",
          disabled: busy !== "",
          title: "\u6E05\u6389\u4E13\u7528\u4F1A\u8BDD\u8BB0\u5F55\uFF0C\u4E0B\u6B21\u6717\u8BFB\u4F1A\u65B0\u5EFA\u4E00\u4E2A DS \u4F1A\u8BDD\uFF08\u7528\u4E8E\u4F1A\u8BDD\u592A\u957F\u65F6\u91CD\u5F00\uFF09",
          onClick: () => {
            void update({ chatSessionId: "" }).then((ok) => {
              if (ok) addToast("\u5DF2\u91CD\u7F6E\u4E13\u7528\u4F1A\u8BDD\uFF0C\u4E0B\u6B21\u6717\u8BFB\u4F1A\u65B0\u5EFA");
            });
          },
          children: "\u91CD\u5EFA\u6717\u8BFB\u4F1A\u8BDD"
        }
      )
    ] }),
    statusText === "" ? null : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-status", children: statusText }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "ds-tts-hint", children: "\u9996\u6B21\u4F7F\u7528\u9700\u8981\u5728\u4E13\u7528\u6D4F\u89C8\u5668\u91CC\u767B\u5F55\u4E00\u6B21 chat.deepseek.com\uFF08\u9ED8\u8BA4\u7531 ds-tts-jt \u81EA\u52A8\u62C9\u8D77\uFF09\uFF1B\u4E4B\u540E\u6717\u8BFB/\u5BFC\u51FA\u5168\u81EA\u52A8\u3002" })
  ] });
}
var CSS = `
.ds-tts-layer { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; }
.ds-tts-layer > * { pointer-events: auto; }
/* \u4E0E\u5B98\u65B9\u52A8\u4F5C\u884C\u540C\u51E0\u4F55\uFF1A\u5B98\u65B9 .xzv4MW_actions \u662F height\u224828px\u3001gap 8px\uFF0C\u56FE\u6807 16px \u63CF\u8FB9\u4F53\u7CFB */
.ds-tts-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: none; background: transparent; color: var(--dsw-alias-label-secondary, #61666b); cursor: pointer; border-radius: 6px; }
.ds-tts-icon-btn:hover:not(:disabled) { background: var(--dsw-specific-tip, rgba(0,0,0,.06)); color: var(--dsw-alias-label-primary, #0f1115); }
.ds-tts-icon-btn:disabled { opacity: .35; cursor: default; }
/* \u6717\u8BFB\u4E2D\u7528\u5B98\u65B9\u5355\u8272 brand \u8868\u793A"\u6B63\u5728\u51FA\u58F0"\uFF0C\u4E0D\u518D\u7528\u5F69\u8272 */
.ds-tts-icon-btn--on { color: var(--dsw-alias-brand-primary, #0f1115); }
.ds-tts-icon-pair { display: inline-flex; align-items: center; gap: 2px; }
.ds-tts-spin { display: inline-flex; align-items: center; justify-content: center; animation: ds-tts-spin 1s linear infinite; }
@keyframes ds-tts-spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
.ds-tts-bar { position: fixed; left: 50%; bottom: 96px; transform: translateX(-50%); z-index: 1100; display: flex; align-items: center; gap: 10px; padding: 6px 12px; border-radius: 999px; background: var(--dsw-alias-label-primary, #0f1115); color: var(--dsw-alias-bg-base, #fff); font-size: 12px; box-shadow: 0 6px 22px rgba(0,0,0,.28); max-width: 78vw; }
.ds-tts-bar-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; }
.ds-tts-bar-icon--spin { animation: ds-tts-spin 1s linear infinite; }
.ds-tts-bar-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ds-tts-bar-stop { display: inline-flex; align-items: center; gap: 4px; border: 1px solid currentColor; background: transparent; color: inherit; border-radius: 999px; padding: 2px 10px; font-size: 12px; cursor: pointer; opacity: .85; }
.ds-tts-bar-stop:hover { opacity: 1; }
.ds-tts-toasts { position: fixed; left: 50%; bottom: 150px; transform: translateX(-50%); z-index: 1200; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.ds-tts-toast { background: var(--dsw-alias-label-primary, #0f1115); color: var(--dsw-alias-bg-base, #fff); border-radius: 8px; padding: 8px 14px; font-size: 13px; max-width: 74vw; box-shadow: 0 4px 16px rgba(0,0,0,.24); word-break: break-all; }
.ds-tts-toast--error { background: #8c1d24; color: #fff; }
/* \u906E\u7F69\uFF1A\u5B98\u65B9\u5199\u6CD5\uFF08--dsw-alias-bg-mask-1 + --dsw-mask-blur\uFF09\u3002\u4E4B\u524D\u6211\u624B\u6413 rgba \u4E14\u9762\u677F\u7528\u4E86\u4E0D\u5B58\u5728\u7684\u4EE4\u724C\u3002 */
.ds-tts-modal-backdrop { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, .24)); backdrop-filter: var(--dsw-mask-blur, blur(2px)); }
/* \u9762\u677F\uFF1A\u5B98\u65B9\u5F39\u5C42\u7528 bg-layer-2 + elevation-prominent\u3002
   \u26A0\uFE0F \u5173\u952E\u6559\u8BAD\uFF1A--dsw-alias-bg-elevated \u5728\u5B98\u65B9 357 \u4E2A\u4EE4\u724C\u91CC\u5E76\u4E0D\u5B58\u5728\uFF0C\u7528\u5B83\u4F1A\u8BA9\u56DE\u9000\u94FE\u843D\u5230
   bg-base\uFF08\u9875\u9762\u5E95\u8272\uFF09\u2192 \u9762\u677F\u4E0E\u9875\u9762\u540C\u8272\uFF0C\u770B\u8D77\u6765\u50CF"\u6CA1\u6709\u9762\u677F\u3001\u7CCA\u5728\u4E00\u8D77"\u3002 */
.ds-tts-modal { width: min(660px, 94vw); background: var(--dsw-alias-bg-layer-2, #fff); color: var(--dsw-alias-label-primary, #0f1115); border: 0; border-radius: 16px; box-shadow: var(--dsw-elevation-prominent, 0 0 0 .5px rgba(0, 0, 0, .16)), 0 18px 48px rgba(0, 0, 0, .24); display: flex; flex-direction: column; overflow: hidden; }
/* \u4EE4\u724C\u4E07\u4E00\u7F3A\u5931\u4E5F\u4E0D\u81F3\u4E8E\u770B\u4E0D\u6E05\uFF1A\u6309\u5B98\u65B9\u4E3B\u9898\u9009\u62E9\u5668\u7ED9\u6697\u8272\u515C\u5E95 */
body[data-ds-dark-theme] .ds-tts-modal { background: var(--dsw-alias-bg-layer-2, #23232a); color: var(--dsw-alias-label-primary, #f9fafb); }
/* \u5934\u90E8\uFF1A\u56FE\u6807 + \u6807\u9898 + \u5173\u95ED */
.ds-tts-modal-head { display: flex; align-items: center; gap: 9px; padding: 13px 14px; border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)); }
.ds-tts-modal-glyph { display: inline-flex; color: var(--dsw-alias-label-secondary, #61666b); }
.ds-tts-modal-title { font-size: 13.5px; font-weight: 600; }
.ds-tts-modal-head .ds-tts-icon-btn { margin-left: auto; }
/* \u53CC\u680F\u4E3B\u4F53\uFF1A\u5DE6\u7F16\u8F91\u3001\u53F3\u53C2\u6570\uFF08\u8BC4\u5BA1\u56DE\u6267 modal-b\uFF09 */
.ds-tts-modal-body { display: flex; gap: 0; align-items: stretch; }
.ds-tts-modal-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: 14px; }
.ds-tts-modal-side { width: 210px; flex: none; border-left: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)); padding: 14px; display: flex; flex-direction: column; gap: 11px; }
@media (max-width: 560px) { .ds-tts-modal-body { flex-direction: column } .ds-tts-modal-side { width: auto; border-left: none; border-top: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)) } }
.ds-tts-field { display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--dsw-alias-label-secondary, #61666b); }
/* \u8BBE\u7F6E\u884C\u6CBF\u7528\u7684\u6A2A\u6392\u6807\u7B7E\uFF08\u5F39\u7A97\u7528\u7AD6\u6392\u7684 .ds-tts-field\uFF09 */
.ds-tts-modal-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.ds-tts-label { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-secondary, #61666b); }
.ds-tts-label--grow { flex: 1; }
.ds-tts-modal-meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--dsw-alias-label-tertiary, #81858c); }
.ds-tts-textarea { width: 100%; box-sizing: border-box; resize: vertical; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)); background: transparent; color: inherit; padding: 10px 11px; font-size: 13px; line-height: 1.7; font-family: inherit; }
.ds-tts-textarea:focus { outline: none; border-color: var(--dsw-alias-label-primary, #0f1115); }
/* \u5E95\u90E8\uFF1A\u4E3B\u884C\u52A8\u552F\u4E00\u5B9E\u5E95\uFF0C\u5176\u4F59 ghost / quiet */
.ds-tts-modal-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 12px 14px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)); }
.ds-tts-spacer { flex: 1; }
.ds-tts-select, .ds-tts-input { width: 100%; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)); background: transparent; color: inherit; padding: 5px 7px; font-size: 12px; font-family: inherit; }
.ds-tts-input { min-width: 220px; }
.ds-tts-input--num { min-width: 84px; width: 84px; }
.ds-tts-btn { border-radius: 9px; border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.10)); background: transparent; color: var(--dsw-alias-label-secondary, #61666b); padding: 7px 14px; font-size: 12.5px; cursor: pointer; white-space: nowrap; }
.ds-tts-btn:hover:not(:disabled) { background: var(--dsw-specific-tip, rgba(0,0,0,.06)); color: var(--dsw-alias-label-primary, #0f1115); }
.ds-tts-btn:disabled { opacity: .45; cursor: default; }
.ds-tts-btn--primary { background: var(--dsw-alias-brand-primary, #0f1115); border-color: transparent; color: var(--dsw-alias-bg-base, #fff); font-weight: 600; }
.ds-tts-btn--primary:hover:not(:disabled) { background: var(--dsw-alias-brand-primary, #0f1115); color: var(--dsw-alias-bg-base, #fff); opacity: .88; }
.ds-tts-btn--quiet { border-color: transparent; padding-left: 6px; padding-right: 6px; }
.ds-tts-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-secondary, #61666b); }
.ds-tts-settings { display: flex; flex-direction: column; gap: 8px; padding: 8px 0; font-size: 13px; }
.ds-tts-settings-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-weight: 600; }
.ds-tts-hint { font-size: 11px; color: var(--dsw-alias-label-tertiary, #81858c); }
.ds-tts-status { font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #61666b); word-break: break-all; border-left: 2px solid var(--dsw-alias-brand-primary, #0f1115); padding-left: 8px; }
.ds-tts-status--error { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-left-color: var(--dsw-alias-label-primary, #0f1115); }
@media (prefers-reduced-motion: reduce) { .ds-tts-spin, .ds-tts-bar-icon--spin { animation: none; } }
`;

// src/client/index.ts
var inject = ["slots"];
function apply(ctx) {
  ctx.effect(() => {
    const style = document.createElement("style");
    style.dataset.plugin = "ds-tts-jt";
    style.textContent = CSS;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, "ds-tts-jt: styles");
  ctx.effect(() => clearToastTimers, "ds-tts-jt: toast timers");
  ctx.slots.inject(
    "conversation.chat.assistant-actions",
    () => ctx.slots.register({ name: "conversation.chat.assistant-actions", id: "ds-tts-jt-speak", order: 50 }, SpeakAction)
  );
  ctx.slots.inject(
    "conversation.chat.assistant-actions",
    () => ctx.slots.register({ name: "conversation.chat.assistant-actions", id: "ds-tts-jt-download", order: 51 }, DownloadAction)
  );
  ctx.slots.inject(
    "conversation.chat.assistant-actions",
    () => ctx.slots.register({ name: "conversation.chat.assistant-actions", id: "ds-tts-jt-regen", order: 52 }, RegenerateAction)
  );
  ctx.slots.inject(
    "conversation.input.left",
    () => ctx.slots.register({ name: "conversation.input.left", id: "ds-tts-jt-ask", order: 92 }, ComposerAskButton)
  );
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({ name: "shell.overlay", id: "ds-tts-jt-overlay", order: 92 }, Overlay));
  ctx.slots.inject(
    "settings.general.item",
    () => ctx.slots.register({ name: "settings.general.item", id: "ds-tts-jt-settings", order: 92 }, SettingsRow)
  );
}
return module.exports; } });
//# sourceMappingURL=client.js.map
