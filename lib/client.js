window.__ModuleLoader__.load({
	id: "dsh-novel-panel",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  TAB_KIND: () => TAB_KIND,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/icons.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function svg(size, children, strokeWidth = 1.8) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false", children });
}
var BookIcon = ({ size = 16 }) => svg(size, [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" }, "a"),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 7h8" }, "b")
]);
var EditIcon = ({ size = 13 }) => svg(size, [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 20h9" }, "a"),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" }, "b")
]);
var PlusIcon = ({ size = 13 }) => svg(size, [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 5v14" }, "a"),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 12h14" }, "b")
]);
var RefreshIcon = ({ size = 13 }) => svg(size, [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }, "a"),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 3v5h5" }, "b"),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" }, "c"),
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 16h5v5" }, "d")
]);
var StopIcon = ({ size = 13 }) => svg(size, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 7h10v10H7z" }));
var ChevronIcon = ({ size = 13, up = false }) => svg(size, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: up ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6" }));
var FolderIcon = ({ size = 14 }) => svg(
  size,
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" })
);

// src/client/Panel.tsx
var import_react8 = require("react");

// src/client/api.ts
var import_react = require("react");

// src/shared/protocol.ts
var PANEL_PREFIX = "/novel-panel";
function valueAt(list, chapter) {
  let found;
  for (const entry of list) if (entry.c <= chapter) found = entry;
  return found;
}

// src/client/api.ts
async function call(path, body) {
  const response = await fetch(
    PANEL_PREFIX + path,
    body === void 0 ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
  );
  let parsed;
  try {
    parsed = await response.json();
  } catch {
    throw new Error(`\u6545\u4E8B\u9762\u677F\u6CA1\u6709\u54CD\u5E94\uFF08HTTP ${response.status}\uFF09`);
  }
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.value;
}
var api = {
  state: (session) => call(`/state?session=${encodeURIComponent(session)}`),
  probe: (session) => call(`/probe?session=${encodeURIComponent(session)}`),
  books: () => call("/books"),
  browse: (path) => call(path !== void 0 && path !== "" ? `/browse?path=${encodeURIComponent(path)}` : "/browse"),
  select: (session, root) => call("/select", { session, root }),
  models: () => call("/models"),
  bind: (session, candidate) => call("/bind", { session, candidate }),
  edit: (req) => call("/edit", req),
  analyze: (root, chapters) => call("/analyze", { root, chapters }),
  cancel: (root) => call("/cancel", { root }),
  route: (root, route) => call("/route", { root, route })
};
var entries = /* @__PURE__ */ new Map();
function entryOf(session) {
  let entry = entries.get(session);
  if (entry === void 0) {
    entry = { version: 0, seq: 0, listeners: /* @__PURE__ */ new Set(), users: 0, inflight: false };
    entries.set(session, entry);
  }
  return entry;
}
function notify(entry) {
  entry.version += 1;
  for (const listener of entry.listeners) listener();
}
function pollInterval(state) {
  if (state?.kind === "book" && (state.state.analysis.running || state.state.bootstrapping === true)) return 4e3;
  return 2e4;
}
async function poll(session) {
  const entry = entryOf(session);
  if (entry.timer !== void 0) clearTimeout(entry.timer);
  entry.timer = void 0;
  if (entry.users === 0) return;
  if (!entry.inflight && (typeof document === "undefined" || !document.hidden)) {
    entry.inflight = true;
    const seqBefore = entry.seq;
    try {
      const next = await api.state(session);
      if (entry.seq === seqBefore) {
        entry.state = next;
        entry.error = void 0;
      }
    } catch (error) {
      if (entry.seq === seqBefore) {
        entry.error = error instanceof Error ? error.message : String(error);
      }
    } finally {
      entry.inflight = false;
    }
    notify(entry);
    if (entry.seq !== seqBefore && entry.users > 0) {
      if (entry.timer === void 0) entry.timer = setTimeout(() => void poll(session), 30);
      return;
    }
  }
  if (entry.users > 0) entry.timer = setTimeout(() => void poll(session), pollInterval(entry.state));
}
function refreshSoon(session) {
  const entry = entries.get(session);
  if (entry === void 0 || entry.users === 0) return;
  if (entry.timer !== void 0) clearTimeout(entry.timer);
  entry.timer = setTimeout(() => void poll(session), 30);
}
function setPanelState(session, next) {
  const entry = entries.get(session);
  if (entry === void 0) return;
  entry.seq += 1;
  entry.state = next;
  entry.error = void 0;
  notify(entry);
}
function patchStoryState(session, root, nextStory) {
  const entry = entries.get(session);
  if (entry?.state?.kind !== "book" || entry.state.state.book.root !== root) return;
  entry.seq += 1;
  entry.state = { ...entry.state, state: nextStory };
  entry.error = void 0;
  notify(entry);
}
function patchAnalysisState(session, root, nextAnalysis) {
  const entry = entries.get(session);
  if (entry?.state?.kind !== "book" || entry.state.state.book.root !== root) return;
  entry.seq += 1;
  entry.state = { ...entry.state, state: { ...entry.state.state, analysis: nextAnalysis } };
  entry.error = void 0;
  notify(entry);
}
async function selectBook(session, root) {
  const next = await api.select(session, root);
  setPanelState(session, next);
  refreshSoon(session);
  return next;
}
async function bindBook(session, candidate) {
  const next = await api.bind(session, candidate);
  setPanelState(session, next);
  refreshSoon(session);
  return next;
}
async function applyEdit(session, req) {
  const next = await api.edit(req);
  patchStoryState(session, req.root, next);
  refreshSoon(session);
  return next;
}
async function startAnalyze(session, root, chapters) {
  const next = await api.analyze(root, chapters);
  patchAnalysisState(session, root, next);
  refreshSoon(session);
  return next;
}
async function cancelAnalyze(session, root) {
  const next = await api.cancel(root);
  patchAnalysisState(session, root, next);
  refreshSoon(session);
  return next;
}
async function setAnalyzeRoute(session, root, route) {
  const next = await api.route(root, route);
  patchAnalysisState(session, root, next);
  refreshSoon(session);
  return next;
}
function useStory(sessionId) {
  (0, import_react.useEffect)(() => {
    if (sessionId === void 0 || sessionId === "") return void 0;
    const entry = entryOf(sessionId);
    entry.users += 1;
    if (entry.users === 1) void poll(sessionId);
    const onFocus = () => refreshSoon(sessionId);
    const onVisible = () => {
      if (!document.hidden) refreshSoon(sessionId);
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      entry.users -= 1;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      if (entry.users === 0 && entry.timer !== void 0) {
        clearTimeout(entry.timer);
        entry.timer = void 0;
      }
    };
  }, [sessionId]);
  (0, import_react.useSyncExternalStore)(
    (listener) => {
      if (sessionId === void 0 || sessionId === "") return () => {
      };
      const entry = entryOf(sessionId);
      entry.listeners.add(listener);
      return () => entry.listeners.delete(listener);
    },
    () => sessionId === void 0 || sessionId === "" ? 0 : entries.get(sessionId)?.version ?? 0
  );
  const snapshot = sessionId === void 0 || sessionId === "" ? void 0 : entries.get(sessionId);
  return {
    ...snapshot?.state !== void 0 ? { state: snapshot.state } : {},
    ...snapshot?.error !== void 0 ? { error: snapshot.error } : {},
    refresh: () => {
      if (sessionId !== void 0 && sessionId !== "") refreshSoon(sessionId);
    }
  };
}
var modelsCache;
function loadModels(force = false) {
  if (!force && modelsCache !== void 0 && Date.now() - modelsCache.at < 6e4) return modelsCache.value;
  const value = api.models().catch((error) => {
    modelsCache = void 0;
    throw error;
  });
  modelsCache = { at: Date.now(), value };
  return value;
}

// src/client/Bind.tsx
var import_react2 = require("react");

// src/client/parts.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var TABS = [
  ["home", "\u603B\u89C8"],
  ["people", "\u4EBA\u7269"],
  ["rel", "\u5173\u7CFB"],
  ["outline", "\u5927\u7EB2"],
  ["time", "\u65F6\u95F4\u7EBF"],
  ["mile", "\u91CC\u7A0B\u7891"],
  ["style", "\u6587\u98CE"],
  ["issue", "\u95EE\u9898"]
];
function wanWords(chars) {
  return (chars / 1e4).toFixed(1);
}
function chapterAt(chapters, n) {
  return chapters.find((ch) => ch.n === n);
}
function SourceTag({ source, lock, fresh }) {
  if (lock === true) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "np-lock", children: "\u9501\u5B9A" });
  if (fresh === true) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "np-src fresh", children: "AI \xB7 \u65B0" });
  const cls = source === "AI" ? "ai" : source === "\u624B\u5199" ? "hand" : "";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `np-src ${cls}`, children: source });
}

// src/client/Bind.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function lastSegment(path) {
  const clean = path.replace(/[\\/]+$/, "");
  if (clean === "") return path;
  const idx = Math.max(clean.lastIndexOf("/"), clean.lastIndexOf("\\"));
  return idx >= 0 ? clean.slice(idx + 1) || clean : clean;
}
function BindView({
  sessionId,
  cwd,
  folder,
  candidates,
  books,
  onOpenBrowser,
  onError
}) {
  const [busyKey, setBusyKey] = (0, import_react2.useState)(void 0);
  const handleBind = (candidate) => {
    setBusyKey(candidate.root);
    void bindBook(sessionId, candidate).catch((error) => onError(error instanceof Error ? error.message : String(error))).finally(() => setBusyKey(void 0));
  };
  const handleOpenBook = (root) => {
    setBusyKey(root);
    void selectBook(sessionId, root).catch((error) => onError(error instanceof Error ? error.message : String(error))).finally(() => setBusyKey(void 0));
  };
  const hasFolder = folder !== void 0 && folder !== "";
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-bind-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-bind-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { children: "\u6545\u4E8B\u9762\u677F" }),
      hasFolder ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "np-note", style: { marginTop: 4 }, children: [
        "\u5F53\u524D\u9009\u62E9\uFF1A",
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: folder })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "np-muted", children: [
          "\u5F53\u524D\u5DE5\u4F5C\u533A\u8FD8\u6CA1\u6709\u7ED1\u5B9A\u5C0F\u8BF4\u3002",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("br", {}),
          candidates.length > 0 ? "\u9009\u4E0B\u9762\u627E\u5230\u7684\u6587\u4EF6\u5939\u7ED1\u5B9A\u540E\uFF0C\u9762\u677F\u4F1A\u8BFB\u53D6\u5927\u7EB2\u3001\u8BBE\u5B9A\u548C\u7AE0\u8282\u3002" : "\u53EF\u4EE5\u9009\u62E9\u5DF2\u7ED1\u5B9A\u7684\u5C0F\u8BF4\uFF0C\u6216\u6253\u5F00\u5C0F\u8BF4\u6240\u5728\u7684\u6587\u4EF6\u5939\u3002"
        ] }),
        cwd !== void 0 && cwd !== "" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("p", { className: "np-note", style: { marginTop: 6 }, children: [
          "\u5F53\u524D\u8DEF\u5F84\uFF1A",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: cwd })
        ] }) : null
      ] })
    ] }),
    books.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "np-lab", children: "\u5DF2\u7ED1\u5B9A\u7684\u5C0F\u8BF4" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "np-bound-list", children: books.map((b) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "button",
        {
          type: "button",
          className: "np-bound-card",
          disabled: busyKey !== void 0,
          onClick: () => handleOpenBook(b.root),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-bound-top", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-bound-title", children: b.title }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-pop-genre", children: b.genre || "\u672A\u8BBE" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-bound-go", children: busyKey === b.root ? "\u6B63\u5728\u6253\u5F00\u2026" : "\u6253\u5F00" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-bound-meta", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
                b.chapters,
                " \u7AE0 \xB7 ",
                wanWords(b.words),
                " \u4E07\u5B57"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
                "\u5DF2\u5206\u6790 ",
                b.analyzed,
                "/",
                b.chapters
              ] })
            ] })
          ]
        },
        b.root
      )) })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "np-lab", children: hasFolder ? `\u5728\u300C${lastSegment(folder)}\u300D\u91CC\u627E\u5230\u7684` : "\u5728\u5F53\u524D\u5DE5\u4F5C\u533A\u91CC\u627E\u5230\u7684" }),
      candidates.length === 0 ? hasFolder ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "np-explain", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u8FD9\u4E2A\u6587\u4EF6\u5939\u91CC\u6CA1\u627E\u5230\u7AE0\u8282\u6587\u4EF6\uFF08\u81F3\u5C11\u4E09\u4E2A\u300C\u7B2CX\u7AE0\u300D\u8FD9\u6837\u547D\u540D\u7684\u6587\u4EF6\uFF09\u3002" }) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-explain", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u8FD8\u6CA1\u6709\u53D1\u73B0\u5305\u542B\u7AE0\u8282\u7684\u6587\u4EF6\u5939\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u4F60\u53EF\u4EE5\u70B9\u51FB\u4E0B\u65B9\u300C\u6253\u5F00\u5176\u4ED6\u6587\u4EF6\u5939\u2026\u300D\u9009\u62E9\u5C0F\u8BF4\u76EE\u5F55\uFF0C\u6216\u76F4\u63A5\u5728\u4E2D\u95F4\u5BF9\u8BDD\u6846\u5BF9 AI \u8BF4\u300C\u7ED1\u5B9A\u8FD9\u672C\u4E66\u300D\u3002" })
      ] }) : candidates.map((cand) => {
        const busy = busyKey === cand.root;
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-cand", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-cand-top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h4", { children: cand.title }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "np-btn primary sm",
                disabled: busyKey !== void 0,
                onClick: () => handleBind(cand),
                children: busy ? "\u6B63\u5728\u7ED1\u5B9A\u2026" : "\u7ED1\u5B9A\u8FD9\u672C\u4E66"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "np-cand-meta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
              "\u7AE0\u8282\u76EE\u5F55\uFF1A",
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: cand.chapterDir }),
              " \xB7 ",
              cand.chapterCount,
              " \u7AE0"
            ] }),
            cand.sample.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "np-cand-files", children: [
              "\u793A\u4F8B\uFF1A",
              cand.sample.slice(0, 4).join("\u3001")
            ] }) : null,
            cand.outlineFile !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
              "\u5927\u7EB2\uFF1A",
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: cand.outlineFile })
            ] }) : null,
            cand.styleFile !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
              "\u6587\u98CE\uFF1A",
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: cand.styleFile })
            ] }) : null,
            cand.settingFiles.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
              "\u8BBE\u5B9A\uFF1A",
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: cand.settingFiles.join("\u3001") })
            ] }) : null,
            cand.ignore.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "np-note", children: [
              "\u5FFD\u7565\uFF1A",
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "np-code", children: cand.ignore.join("\u3001") })
            ] }) : null
          ] })
        ] }, cand.root);
      })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "np-bind-foot", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "np-btn", disabled: busyKey !== void 0, onClick: onOpenBrowser, children: "\u6253\u5F00\u5176\u4ED6\u6587\u4EF6\u5939\u2026" }) })
  ] });
}

// src/client/BookChooser.tsx
var import_react3 = require("react");
var import_jsx_runtime4 = require("react/jsx-runtime");
function parentDir(path) {
  const clean = path.replace(/[\\/]+$/, "");
  if (clean === "") return void 0;
  const idx = Math.max(clean.lastIndexOf("/"), clean.lastIndexOf("\\"));
  if (idx < 0) return void 0;
  if (idx === 0) return "/";
  if (idx === 2 && /^[A-Za-z]:$/.test(clean.slice(0, 2))) return clean.slice(0, 3);
  return clean.slice(0, idx);
}
function splitSegments(fullPath) {
  if (fullPath === "") return [];
  const isWin = fullPath.includes("\\") || /^[A-Za-z]:/.test(fullPath);
  if (isWin) {
    const normalized = fullPath.replace(/\\+$/, "");
    const parts2 = normalized.split("\\").filter((p) => p !== "");
    const segs2 = [];
    let acc2 = "";
    for (let i = 0; i < parts2.length; i += 1) {
      const part = parts2[i];
      if (i === 0 && /^[A-Za-z]:$/.test(part)) {
        acc2 = `${part}\\`;
        segs2.push({ label: acc2, path: acc2, sep: "" });
      } else {
        acc2 = acc2 === "" ? part : acc2.endsWith("\\") ? `${acc2}${part}` : `${acc2}\\${part}`;
        segs2.push({ label: part, path: acc2, sep: i > 1 ? "\\" : "" });
      }
    }
    return segs2;
  }
  const trimmed = fullPath === "/" ? "/" : fullPath.replace(/\/+$/, "");
  if (trimmed === "/") return [{ label: "/", path: "/", sep: "" }];
  const parts = trimmed.split("/").filter((p) => p !== "");
  const segs = trimmed.startsWith("/") ? [{ label: "/", path: "/", sep: "" }] : [];
  let acc = "";
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    acc = acc === "" && trimmed.startsWith("/") ? `/${part}` : acc === "" ? part : `${acc}/${part}`;
    const prevIsSlash = segs.length > 0 && segs[segs.length - 1].label === "/";
    segs.push({ label: part, path: acc, sep: segs.length > 0 && !prevIsSlash ? "/" : "" });
  }
  return segs;
}
function BookChooser({
  sessionId,
  currentRoot,
  currentTitle,
  books,
  onOpenBrowser,
  onError
}) {
  const [open, setOpen] = (0, import_react3.useState)(false);
  const [busy, setBusy] = (0, import_react3.useState)(false);
  const wrapRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    if (!open) return void 0;
    const onPointerDown = (e) => {
      if (wrapRef.current !== null && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  const handleSelect = async (root) => {
    setBusy(true);
    setOpen(false);
    try {
      await selectBook(sessionId, root);
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-chooser", ref: wrapRef, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "button",
      {
        type: "button",
        className: "np-book-btn",
        "aria-expanded": open,
        "aria-haspopup": "menu",
        disabled: busy,
        onClick: () => setOpen((v) => !v),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-book-name", children: currentTitle }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ChevronIcon, { size: 13, up: open })
        ]
      }
    ),
    open ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-popover", role: "menu", "aria-label": "\u9009\u62E9\u5C0F\u8BF4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "np-pop-list", children: books.map((b) => {
        const cur = b.root === currentRoot;
        return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            role: "menuitemradio",
            "aria-checked": cur,
            className: `np-pop-item${cur ? " is-cur" : ""}`,
            onClick: () => void handleSelect(b.root),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-pop-top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-pop-check", "aria-hidden": "true", children: cur ? "\u2713" : "" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-pop-title", children: b.title }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-pop-genre", children: b.genre || "\u672A\u8BBE" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-pop-meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                  b.chapters,
                  " \u7AE0 \xB7 ",
                  wanWords(b.words),
                  " \u4E07\u5B57"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                  "\u5DF2\u5206\u6790 ",
                  b.analyzed,
                  "/",
                  b.chapters
                ] })
              ] })
            ]
          },
          b.root
        );
      }) }),
      books.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "np-pop-sep" }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          role: "menuitem",
          className: "np-pop-act",
          onClick: () => {
            setOpen(false);
            onOpenBrowser();
          },
          children: "\u6253\u5F00\u5176\u4ED6\u6587\u4EF6\u5939\u2026"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", role: "menuitem", className: "np-pop-act", onClick: () => void handleSelect(null), children: "\u8DDF\u968F\u5DE5\u4F5C\u76EE\u5F55" })
    ] }) : null
  ] });
}
function FolderBrowser({
  sessionId,
  initialPath,
  onCancel,
  onSelected
}) {
  const [listing, setListing] = (0, import_react3.useState)(void 0);
  const [loading, setLoading] = (0, import_react3.useState)(true);
  const [selecting, setSelecting] = (0, import_react3.useState)(false);
  const [localError, setLocalError] = (0, import_react3.useState)(void 0);
  const reqId = (0, import_react3.useRef)(0);
  const initialRef = (0, import_react3.useRef)(initialPath);
  const load = async (path) => {
    const id = ++reqId.current;
    setLoading(true);
    setLocalError(void 0);
    try {
      const res = await api.browse(path);
      if (reqId.current === id) setListing(res);
    } catch (err) {
      if (reqId.current === id) {
        setLocalError(err instanceof Error ? err.message : String(err));
      }
    } finally {
      if (reqId.current === id) setLoading(false);
    }
  };
  (0, import_react3.useEffect)(() => {
    void load(initialRef.current);
  }, []);
  const handleSelectCurrent = async () => {
    if (listing === void 0) return;
    setSelecting(true);
    setLocalError(void 0);
    try {
      await selectBook(sessionId, listing.path);
      onSelected();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setSelecting(false);
    }
  };
  const segments = listing !== void 0 ? splitSegments(listing.path) : [];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-fb", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-fb-top", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "np-fb-hint", children: "\u9009\u5C0F\u8BF4\u6240\u5728\u7684\u6587\u4EF6\u5939\uFF08\u653E\u7AE0\u8282\u7684\u6587\u4EF6\u5939\u6216\u5B83\u7684\u4E0A\u4E00\u7EA7\u90FD\u884C\uFF09\u3002\u5DF2\u7ED1\u5B9A\u7684\u4E66\u76F4\u63A5\u6253\u5F00\uFF1B\u6CA1\u7ED1\u5B9A\u7684\u4F1A\u5148\u8BC6\u522B\u7AE0\u8282\uFF0C\u518D\u8BA9\u4F60\u786E\u8BA4\u7ED1\u5B9A\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-fb-bar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: "np-btn sm",
            disabled: loading || selecting || listing?.parent === void 0,
            onClick: () => {
              if (listing?.parent !== void 0) void load(listing.parent);
            },
            children: "\u4E0A\u4E00\u7EA7"
          }
        ),
        listing !== void 0 && listing.chapterCount >= 1 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "np-fb-badge chap", children: [
          listing.chapterCount,
          " \u7AE0"
        ] }) : null,
        listing !== void 0 && listing.isBook ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-fb-badge book", children: "\u5DF2\u7ED1\u5B9A" }) : null
      ] }),
      segments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("nav", { className: "np-fb-crumb", "aria-label": "\u5F53\u524D\u8DEF\u5F84", children: segments.map((seg, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "np-fb-seg-wrap", children: [
        seg.sep !== "" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-fb-sep", children: seg.sep }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: `np-fb-seg${i === segments.length - 1 ? " is-cur" : ""}`,
            disabled: loading || selecting || i === segments.length - 1,
            onClick: () => void load(seg.path),
            children: seg.label
          }
        )
      ] }, seg.path)) }) : null
    ] }),
    localError !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-banner is-err", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: localError }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => void load(listing?.path ?? initialPath), children: "\u91CD\u8BD5" })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "np-fb-list", children: loading && listing === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "np-muted", children: "\u6B63\u5728\u8BFB\u53D6\u6587\u4EF6\u5939\u2026" }) : listing !== void 0 && listing.folders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "np-muted", children: "\u8FD9\u4E2A\u6587\u4EF6\u5939\u91CC\u6CA1\u6709\u5B50\u6587\u4EF6\u5939\u3002" }) : listing?.folders.map((folder) => {
      const emph = folder.isBook || folder.chapterCount >= 3;
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "button",
        {
          type: "button",
          className: `np-fb-row${emph ? " is-emph" : ""}`,
          disabled: loading || selecting,
          onClick: () => void load(folder.path),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(FolderIcon, { size: 14 }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-fb-name", children: folder.name }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "np-fb-badges", children: [
              folder.chapterCount >= 1 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "np-fb-badge chap", children: [
                folder.chapterCount,
                " \u7AE0"
              ] }) : null,
              folder.isBook ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "np-fb-badge book", children: "\u5DF2\u7ED1\u5B9A" }) : null
            ] })
          ]
        },
        folder.path
      );
    }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "np-fb-foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "np-btn", disabled: selecting, onClick: onCancel, children: "\u53D6\u6D88" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          className: "np-btn primary grow",
          disabled: loading || selecting || listing === void 0,
          onClick: () => void handleSelectCurrent(),
          children: selecting ? "\u6B63\u5728\u6253\u5F00\u2026" : "\u9009\u8FD9\u4E2A\u6587\u4EF6\u5939"
        }
      )
    ] })
  ] });
}

// src/client/compose.ts
var composers = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
function registerComposer(sessionId, actions) {
  composers.set(sessionId, actions);
  for (const listener of listeners) listener();
  return () => {
    if (composers.get(sessionId) === actions) composers.delete(sessionId);
    for (const listener of listeners) listener();
  };
}
function putIntoComposer(sessionId, text) {
  const composer = composers.get(sessionId);
  if (composer === void 0) return false;
  const current = composer.draft?.() ?? "";
  composer.setDraft(current.trim() === "" ? text : `${current.replace(/\s+$/, "")}

${text}`);
  return true;
}

// src/client/tabs/Home.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function stripClass(status, c, n) {
  if (c > n) return "later";
  if (status === "analyzing") return "analyzing";
  if (status === "error") return "bad";
  if (status === "new" || status === "changed" || status === "stale" || status === "queued") return "warn";
  return "";
}
function progressAt(progress, n) {
  if (progress[n] !== void 0) return progress[n];
  let bestKey = -1;
  for (const keyStr of Object.keys(progress)) {
    const k = Number(keyStr);
    if (Number.isFinite(k) && k <= n && k > bestKey) bestKey = k;
  }
  return bestKey >= 0 ? progress[bestKey] ?? "" : "";
}
function HomeTab({
  story,
  n,
  onPickChapter,
  onSwitchTab,
  onPutDraft
}) {
  const { chapters, people, milestones, foreshadow, issues, progress } = story;
  const upToN = chapters.filter((c) => c.n <= n);
  const wordsUpToN = upToN.reduce((sum, c) => sum + c.chars, 0);
  const nextChapter = chapters.find((c) => c.n > n);
  const lastN = chapters[chapters.length - 1]?.n ?? 0;
  const mainPeople = people.filter((p) => p.main);
  const firstMain = mainPeople[0];
  const numAttr = firstMain?.attrs.find((a) => a.type === "\u6570\u5B57");
  const numVal = numAttr !== void 0 ? valueAt(numAttr.h, n) : void 0;
  const eventsInN = people.reduce((count, p) => count + p.events.filter((e) => e.c === n).length, 0);
  const openForeshadow = foreshadow.filter((f) => f.planted <= n && (f.resolved === void 0 || f.resolved > n));
  const storySummary = progressAt(progress, n);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
    chapters.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-prog", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { children: [
            upToN.length,
            " / ",
            chapters.length,
            " \u7AE0"
          ] }),
          " ",
          "\xB7 ",
          wanWords(wordsUpToN),
          " \u4E07\u5B57"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: n === lastN || nextChapter === void 0 ? `\u5DF2\u5230\u6700\u65B0\u7B2C ${lastN} \u7AE0` : `\u4E0B\u4E00\u7AE0\uFF1A\u7B2C ${nextChapter.n} \u7AE0\u300C${nextChapter.title}\u300D` })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-strip", children: chapters.map((ch) => {
        const cls = stripClass(ch.status, ch.n, n);
        const cur = ch.n === n ? " cur" : "";
        return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: `${cls}${cur}`.trim(),
            title: `\u7B2C${ch.n}\u7AE0 ${ch.title}`,
            onClick: () => onPickChapter(ch.n),
            children: ch.n
          },
          ch.n
        );
      }) })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u8BC6\u522B\u5230\u7AE0\u8282\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-lab", children: "\u6545\u4E8B\u5230\u54EA\u4E86" }),
      storySummary !== "" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "np-story", children: storySummary }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "np-muted", children: chapters.length > 0 ? `\u7B2C ${n} \u7AE0\u300C${chapterAt(chapters, n)?.title ?? ""}\u300D\u8FD8\u6CA1\u6709\u5206\u6790\u6458\u8981\u3002` : "\u5206\u6790\u7AE0\u8282\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u6545\u4E8B\u8FDB\u5C55\u3002" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-lab", children: "\u4E3B\u8981\u4EBA\u7269\u6B64\u523B" }),
      mainPeople.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u8BBE\u7F6E\u4E3B\u8981\u4EBA\u7269\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-who3", children: mainPeople.map((p) => {
        if (n < p.from) {
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: p.name }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u672A\u51FA\u573A" })
          ] }, p.name);
        }
        const latest = valueAt(p.events, n);
        return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: p.name }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: latest !== void 0 ? latest.v : "\u2014" })
        ] }, p.name);
      }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-lab", children: "\u4E3B\u7EBF" }),
      milestones.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "np-muted", children: "\u5927\u7EB2\u91CC\u8FD8\u6CA1\u6709\u4E3B\u7EBF\u8282\u70B9\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-track", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("svg", { viewBox: "0 0 348 24", role: "img", "aria-label": "\u4E3B\u7EBF\u8282\u70B9\u8FDB\u5EA6", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("line", { x1: "14", y1: "12", x2: "334", y2: "12", stroke: "var(--np-line-2)", strokeWidth: "2" }),
          milestones.map((m, i) => {
            const x = milestones.length <= 1 ? 174 : 14 + i * 320 / (milestones.length - 1);
            const done = m.reached !== void 0 && m.reached <= n;
            return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("circle", { cx: x, cy: "12", r: "6", fill: done ? "var(--np-accent)" : "var(--np-surface)", stroke: done ? "var(--np-accent)" : "var(--np-line-2)", strokeWidth: "2", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("title", { children: `${m.title} \xB7 ${done ? `\u7B2C${m.reached}\u7AE0\u5199\u5230` : m.plan !== "" ? `\u8BA1\u5212\u7B2C${m.plan}\u7AE0` : "\u672A\u5B9A"}` }) }, m.id);
          })
        ] }) }),
        (() => {
          const reached = milestones.filter((m) => m.reached !== void 0 && m.reached <= n);
          const last = reached[reached.length - 1];
          const next = milestones.find((m) => m.reached === void 0 || m.reached > n);
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "np-muted", children: [
            last !== void 0 ? `\u5DF2\u5199\u5230\u300C${last.title}\u300D\uFF08\u7B2C ${last.reached} \u7AE0\uFF09` : "\u8FD8\u6CA1\u5199\u5230\u4EFB\u4F55\u4E3B\u7EBF\u8282\u70B9",
            next !== void 0 ? ` \xB7 \u4E0B\u4E00\u4E2A\u300C${next.title}\u300D${next.plan !== "" ? `\uFF08\u8BA1\u5212\u7B2C ${next.plan} \u7AE0\uFF09` : ""}` : " \xB7 \u4E3B\u7EBF\u8282\u70B9\u90FD\u5199\u5230\u4E86"
          ] });
        })()
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-mini", children: [
      firstMain !== void 0 && numAttr !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "np-lab", children: [
          firstMain.name,
          " \xB7 ",
          numAttr.k
        ] }),
        numVal !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "big", children: numVal.v }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: numVal.c === 0 ? "\u524D\u53F2" : `\u7B2C ${numVal.c} \u7AE0` })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u8FD8\u6CA1\u6709\u8BB0\u5F55" })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "np-lab", children: [
          "\u7B2C ",
          n,
          " \u7AE0\u4E8B\u4EF6"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "big", children: eventsInN }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u672C\u7AE0\u8BB0\u4E0B\u7684\u4EBA\u7269\u4E8B\u4EF6" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "np-lab", children: "\u6CA1\u6536\u7684\u4F0F\u7B14" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "big", children: openForeshadow.length }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: openForeshadow.length > 0 ? openForeshadow.map((f) => f.title.replace(/（.*）/, "")).join("\u3001") : "\u65E0" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-blk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-lab", children: [
        "\u8981\u4F60\u62CD\u677F \xB7 ",
        issues.length
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "np-decide", children: issues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "np-muted", children: "\u6CA1\u6709\u8981\u62CD\u677F\u7684\u4E8B\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        issues.slice(0, 3).map((iss) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "np-dec", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "h", children: iss.title }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "d", children: iss.detail }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "a", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "np-btn sm put", onClick: () => onPutDraft(iss.draft), children: "\u653E\u8FDB\u5BF9\u8BDD\u6846" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "src2", children: iss.from })
          ] })
        ] }, iss.id)),
        issues.length > 3 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "np-btn sm", onClick: () => onSwitchTab("issue"), children: [
          "\u8FD8\u6709 ",
          issues.length - 3,
          " \u6761\uFF0C\u53BB\u300C\u95EE\u9898\u300D"
        ] }) : null
      ] }) })
    ] })
  ] });
}

// src/client/tabs/Issues.tsx
var import_react4 = require("react");
var import_jsx_runtime6 = require("react/jsx-runtime");
function IssuesTab({
  story,
  onPutDraft,
  onEdit
}) {
  const { issues, facts, resolved, book } = story;
  const [editingFactId, setEditingFactId] = (0, import_react4.useState)(void 0);
  const [factValue, setFactValue] = (0, import_react4.useState)("");
  const saveFact = (id) => {
    const v = factValue.trim();
    if (v === "") return;
    void onEdit({ op: "item.edit", root: book.root, id, v }, "\u5DF2\u4FEE\u6539\u5E76\u4E0A\u9501").then((ok) => {
      if (ok) setEditingFactId(void 0);
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "np-lab", children: [
      "\u8981\u4F60\u62CD\u677F \xB7 ",
      issues.length
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "np-decide", children: issues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "np-muted", children: "\u6CA1\u6709\u8981\u62CD\u677F\u7684\u4E8B\u3002" }) : issues.map((iss) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "np-dec", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "h", children: iss.title }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "d", children: iss.detail }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "a", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "np-btn sm put", onClick: () => onPutDraft(iss.draft), children: "\u653E\u8FDB\u5BF9\u8BDD\u6846" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "np-btn sm",
            onClick: () => void onEdit(
              { op: "issue.close", root: book.root, id: iss.id },
              "\u5DF2\u6807\u8BB0\u89E3\u51B3\uFF0C\u5199\u4F5C AI \u4E0B\u4E00\u8F6E\u4E0D\u4F1A\u518D\u5E26\u4E0A\u8FD9\u6761"
            ),
            children: "\u5DF2\u89E3\u51B3"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "src2", children: iss.from })
      ] })
    ] }, iss.id)) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "np-lab", style: { marginTop: 4 }, children: "AI \u521A\u8BB0\u4E0B\u7684\u4E8B\u5B9E \xB7 \u53EF\u62BD\u67E5" }),
    facts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "np-muted", children: "\u90FD\u770B\u8FC7\u4E86\u3002" }) : facts.map((f) => {
      const isEd = editingFactId === f.id;
      return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "np-q", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "k", children: f.kind }),
        isEd ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            value: factValue,
            "aria-label": "\u4FEE\u6539\u8FD9\u6761\u4E8B\u5B9E",
            onChange: (e) => setFactValue(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") saveFact(f.id);
              if (e.key === "Escape") setEditingFactId(void 0);
            },
            autoFocus: true
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "t", children: f.text }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "a", children: isEd ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "np-btn sm ok", onClick: () => saveFact(f.id), children: "\u4FDD\u5B58" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setEditingFactId(void 0), children: "\u53D6\u6D88" })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "np-btn sm ok",
              onClick: () => void onEdit({ op: "fact.confirm", root: book.root, id: f.id }, "\u5DF2\u786E\u8BA4"),
              children: "\u5BF9"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "np-btn sm",
              onClick: () => {
                setEditingFactId(f.id);
                setFactValue(f.text);
              },
              children: "\u6539"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "np-btn sm",
              onClick: () => void onEdit(
                { op: "item.remove", root: book.root, id: f.id },
                "\u5DF2\u4ECE\u8BBE\u5B9A\u5E93\u5220\u6389\uFF0C\u8FD9\u4E00\u7AE0\u91CD\u65B0\u5206\u6790\u65F6\u4E0D\u4F1A\u518D\u8BB0"
              ),
              children: "\u4E0D\u5BF9"
            }
          )
        ] }) })
      ] }, f.id);
    }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "np-lab", style: { marginTop: 4 }, children: [
      "\u5DF2\u89E3\u51B3 \xB7 ",
      resolved.length
    ] }),
    resolved.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u5DF2\u89E3\u51B3\u7684\u8BB0\u5F55\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "np-done", children: resolved.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("li", { children: item }, `${idx}-${item}`)) })
  ] });
}

// src/client/tabs/Milestones.tsx
var import_react5 = require("react");
var import_jsx_runtime7 = require("react/jsx-runtime");
function foreshadowStatus(f, n) {
  if (f.resolved !== void 0 && f.resolved <= n) return { cls: "ok", text: "\u5DF2\u6536" };
  if (n - f.planted >= 8) return { cls: "bad", text: "\u65AD\u4E86" };
  return { cls: "warn", text: "\u672A\u6536" };
}
function MilestonesTab({
  story,
  n,
  onEdit
}) {
  const { milestones, foreshadow, book, chapters } = story;
  const lastN = chapters[chapters.length - 1]?.n ?? Math.max(1, n);
  const [adding, setAdding] = (0, import_react5.useState)(false);
  const [title, setTitle] = (0, import_react5.useState)("");
  const [detail, setDetail] = (0, import_react5.useState)("");
  const [plantedC, setPlantedC] = (0, import_react5.useState)(String(n || 1));
  (0, import_react5.useEffect)(() => {
    setPlantedC(String(n || 1));
  }, [n]);
  const visibleForeshadow = foreshadow.filter((f) => f.planted <= n);
  const handleAdd = (e) => {
    e.preventDefault();
    const t = title.trim();
    if (t === "") return;
    const rawC = Number(plantedC);
    const c = Number.isFinite(rawC) ? Math.min(Math.max(lastN, 1), Math.max(1, Math.floor(rawC))) : Math.max(1, n);
    void onEdit(
      { op: "foreshadow.add", root: book.root, title: t, detail: detail.trim(), c },
      "\u5DF2\u8BB0\u8FDB\u91CC\u7A0B\u7891\uFF0C\u5E76\u4E0A\u9501"
    ).then((ok) => {
      if (!ok) return;
      setTitle("");
      setDetail("");
      setAdding(false);
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "np-explain", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: "\u4E3B\u7EBF\u8282\u70B9" }),
        "\u662F\u5927\u7EB2\u91CC\u8BA1\u5212\u597D\u7684\u5173\u952E\u8F6C\u6298\uFF0C\u8FD9\u91CC\u770B\u5B83\u4EEC\u5728\u54EA\u4E00\u7AE0\u771F\u6B63\u5199\u5230\u3002"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: "\u4F0F\u7B14" }),
        "\u662F\u524D\u9762\u57CB\u4E0B\u3001\u540E\u9762\u8981\u4EA4\u4EE3\u7684\u4E8B\u3002\u57CB\u4E86\u4E00\u76F4\u6CA1\u4EA4\u4EE3\u7684\u4F1A\u8FDB\u300C\u95EE\u9898\u300D\u63D0\u9192\u4F60\u3002"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "np-lab", children: "\u4E3B\u7EBF\u8282\u70B9 \xB7 \u8BA1\u5212\u7AE0 \u2192 \u5B9E\u9645\u7AE0" }),
    milestones.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "np-muted", children: "\u5927\u7EB2\u91CC\u8FD8\u6CA1\u6709\u4E3B\u7EBF\u8282\u70B9\u3002" }) : milestones.map((m) => {
      const reached = m.reached !== void 0 && m.reached <= n;
      return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "np-ms", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: m.title }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `np-st ${reached ? "ok" : "mute"}`, children: reached ? "\u5DF2\u5199\u5230" : "\u672A\u5230" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "v", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
          m.plan !== "" ? `\u8BA1\u5212\u7B2C ${m.plan} \u7AE0` : "\u8BA1\u5212\u672A\u5B9A",
          reached ? `\uFF0C\u5B9E\u9645\u7B2C ${m.reached} \u7AE0` : ""
        ] }) })
      ] }, m.id);
    }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "np-lab", children: "\u4F0F\u7B14 \xB7 \u57CB\u4E0B \u2192 \u4EA4\u4EE3" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setAdding((v) => !v), children: adding ? "\u6536\u8D77" : "\uFF0B \u8BB0\u4E00\u6761\u4F0F\u7B14" })
    ] }),
    adding ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: "np-form", onSubmit: handleAdd, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { children: [
        "\u57CB\u5728\u7B2C\u51E0\u7AE0",
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { type: "number", min: 1, max: Math.max(lastN, 1), value: plantedC, onChange: (e) => setPlantedC(e.target.value) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { children: [
        "\u6807\u9898",
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: title, onChange: (e) => setTitle(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u7236\u4EB2\u7684\u964D\u538B\u836F", required: true })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "full", children: [
        "\u8BF4\u660E",
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: detail, onChange: (e) => setDetail(e.target.value), placeholder: "\u57CB\u4E0B\u7684\u662F\u4EC0\u4E48\u3001\u6253\u7B97\u540E\u9762\u600E\u4E48\u6536" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "act", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setAdding(false), children: "\u53D6\u6D88" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "submit", className: "np-btn sm ok", children: "\u6DFB\u52A0" })
      ] })
    ] }) : null,
    visibleForeshadow.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "np-muted", children: [
      "\u622A\u81F3\u7B2C ",
      n,
      " \u7AE0\u8FD8\u6CA1\u6709\u4F0F\u7B14\u8BB0\u5F55\u3002"
    ] }) : visibleForeshadow.map((f) => {
      const st = foreshadowStatus(f, n);
      const resolvedByN = f.resolved !== void 0 && f.resolved <= n;
      return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "np-ms", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: f.title }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `np-st ${st.cls}`, children: st.text }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "v", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
            "\u7B2C ",
            f.planted,
            " \u7AE0\u57CB\u4E0B",
            resolvedByN ? ` \u2192 \u7B2C ${f.resolved} \u7AE0\u4EA4\u4EE3` : "",
            f.detail !== "" ? ` \xB7 ${f.detail}` : "",
            f.note !== void 0 && f.note !== "" ? `\uFF08${f.note}\uFF09` : ""
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SourceTag, { source: f.s }),
            !resolvedByN ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "button",
              {
                type: "button",
                className: "np-btn sm ok",
                onClick: () => void onEdit(
                  { op: "foreshadow.resolve", root: book.root, id: f.id, c: n },
                  `\u5DF2\u6807\u4E3A\u7B2C ${n} \u7AE0\u4EA4\u4EE3`
                ),
                children: "\u5DF2\u4EA4\u4EE3"
              }
            ) : null
          ] })
        ] })
      ] }, f.id);
    }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "np-note", children: "\u4E5F\u53EF\u4EE5\u5728\u5BF9\u8BDD\u6846\u91CC\u8BF4\u300C\u7B2C N \u7AE0\u57CB\u4E00\u6761\uFF1A\u2026\u2026\uFF0C\u6253\u7B97\u7B2C M \u7AE0\u4EA4\u4EE3\u300D\u3002" })
  ] });
}

// src/client/tabs/Outline.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
function statusChip(ch, row) {
  if (row?.deviation !== void 0 && row.deviation !== "") return { cls: "warn", text: "\u6709\u51FA\u5165" };
  if (ch.status === "error") return { cls: "bad", text: "\u51FA\u9519" };
  if (ch.status === "analyzing") return { cls: "mute", text: "\u5206\u6790\u4E2D" };
  if (ch.status === "new" || ch.status === "changed" || ch.status === "stale" || ch.status === "queued") {
    return { cls: "warn", text: "\u5F85\u5206\u6790" };
  }
  if (row !== void 0) return { cls: "ok", text: "\u5DF2\u5BF9" };
  return void 0;
}
function OutlineTab({
  story,
  n,
  onPickChapter
}) {
  const { chapters, outline } = story;
  if (chapters.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u7AE0\u8282\u3002" });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "np-note", children: "\u70B9\u4E00\u7AE0\u770B\u300C\u8BA1\u5212\u300D\u548C\u300C\u5B9E\u9645\u300D\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { className: "np-olist", children: chapters.map((ch) => {
      const row = outline.find((o) => o.c === ch.n);
      const sel = ch.n === n;
      const chip = statusChip(ch, row);
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("li", { className: sel ? "sel" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "orow", onClick: () => onPickChapter(ch.n), children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "np-cn", children: ch.n }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: ch.title }),
          chip !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: `np-st ${chip.cls}`, children: chip.text }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", {}),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "wc", children: [
            wanWords(ch.chars),
            "\u4E07"
          ] })
        ] }),
        sel ? row !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "np-pv", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "np-lab", children: "\u8BA1\u5212\uFF08\u5927\u7EB2\uFF09" }),
              row.plan !== "" ? row.plan : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "np-muted", children: "\u5927\u7EB2\u6CA1\u6709\u8FD9\u4E00\u7AE0\u7684\u8BA1\u5212\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "np-lab", children: "\u5B9E\u9645\uFF08AI \u6458\u8981\uFF09" }),
              row.actual !== "" ? row.actual : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u5206\u6790\u6458\u8981\u3002" })
            ] })
          ] }),
          row.deviation !== void 0 && row.deviation !== "" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "np-pv-dev", children: [
            "\u51FA\u5165\uFF1A",
            row.deviation
          ] }) : null
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "np-note", style: { padding: "4px 2px 10px" }, children: "\u5206\u6790\u540E\u8FD9\u91CC\u4F1A\u5E76\u6392\u663E\u793A\u8FD9\u4E00\u7AE0\u7684\u5927\u7EB2\u548C\u6B63\u6587\u6458\u8981\u3002" }) : null
      ] }, ch.n);
    }) })
  ] });
}

// src/client/tabs/People.tsx
var import_react6 = require("react");
var import_jsx_runtime9 = require("react/jsx-runtime");
var ATTR_TYPES = ["\u6587\u5B57", "\u6570\u5B57", "\u7B49\u7EA7", "\u6E05\u5355"];
function PeopleTab({
  story,
  n,
  onEdit
}) {
  const sortedPeople = (0, import_react6.useMemo)(
    () => [...story.people].sort((a, b) => Number(b.main) - Number(a.main)),
    [story.people]
  );
  const [selectedName, setSelectedName] = (0, import_react6.useState)(() => sortedPeople[0]?.name ?? "");
  const [addingPerson, setAddingPerson] = (0, import_react6.useState)(false);
  const [editing, setEditing] = (0, import_react6.useState)(false);
  const [openAttrs, setOpenAttrs] = (0, import_react6.useState)(() => /* @__PURE__ */ new Set());
  const [newName, setNewName] = (0, import_react6.useState)("");
  const [newMeta, setNewMeta] = (0, import_react6.useState)("");
  const [newFrom, setNewFrom] = (0, import_react6.useState)(String(n || 1));
  const [personaDraft, setPersonaDraft] = (0, import_react6.useState)([]);
  const [attrKeySel, setAttrKeySel] = (0, import_react6.useState)("");
  const [attrNewKey, setAttrNewKey] = (0, import_react6.useState)("");
  const [attrNewType, setAttrNewType] = (0, import_react6.useState)("\u6587\u5B57");
  const [attrChapter, setAttrChapter] = (0, import_react6.useState)(String(n || 1));
  const [attrVal, setAttrVal] = (0, import_react6.useState)("");
  const [attrNote, setAttrNote] = (0, import_react6.useState)("");
  const [evChapter, setEvChapter] = (0, import_react6.useState)(String(n || 1));
  const [evText, setEvText] = (0, import_react6.useState)("");
  const person = sortedPeople.find((p) => p.name === selectedName) ?? sortedPeople[0];
  (0, import_react6.useEffect)(() => {
    if (person !== void 0 && person.name !== selectedName) setSelectedName(person.name);
  }, [person, selectedName]);
  (0, import_react6.useEffect)(() => {
    setAttrChapter(String(n || 1));
    setEvChapter(String(n || 1));
    setNewFrom(String(n || 1));
  }, [n]);
  const lastN = story.chapters[story.chapters.length - 1]?.n ?? Math.max(1, n);
  const clampChapter = (raw) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return Math.max(0, n);
    return Math.min(Math.max(lastN, 1), Math.max(0, Math.floor(parsed)));
  };
  const startEdit = () => {
    if (person === void 0) return;
    const items = person.persona.length > 0 ? person.persona : [{ k: "\u6027\u683C", v: "", s: "\u624B\u5199", lock: false }];
    setPersonaDraft(items.map((x) => ({ k: x.k, v: x.v, lock: x.lock === true })));
    const existingKeys = attrKeyChoices(person.attrs.map((a) => a.k), story.book.attributeKeys.map((a) => a.k));
    setAttrKeySel(existingKeys[0] ?? "__new__");
    setEditing(true);
  };
  const savePersona = () => {
    if (person === void 0) return;
    const items = personaDraft.map((item) => ({ k: item.k.trim(), v: item.v.trim(), lock: item.lock })).filter((x) => x.k !== "" && x.v !== "");
    void onEdit(
      { op: "persona", root: story.book.root, person: person.name, items },
      "\u5DF2\u5199\u5165\u8BBE\u5B9A\u5E93"
    ).then((ok) => {
      if (ok) setEditing(false);
    });
  };
  const handleAddPerson = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (name === "") return;
    const from = clampChapter(newFrom);
    void onEdit(
      { op: "person.add", root: story.book.root, name, meta: newMeta.trim() || "\u6B21\u8981\u4EBA\u7269", from },
      "\u5DF2\u6DFB\u52A0\uFF0C\u5148\u5199\u51E0\u53E5\u4EBA\u683C\u8BBE\u5B9A"
    ).then((ok) => {
      if (!ok) return;
      setSelectedName(name);
      setNewName("");
      setNewMeta("");
      setAddingPerson(false);
      setPersonaDraft([{ k: "\u6027\u683C", v: "", lock: false }]);
      setEditing(true);
    });
  };
  const handleAddAttr = (e) => {
    e.preventDefault();
    if (person === void 0) return;
    const v = attrVal.trim();
    if (v === "") return;
    const isNew = attrKeySel === "__new__";
    const key = isNew ? attrNewKey.trim() : attrKeySel;
    if (key === "") return;
    const knownBookAttr = story.book.attributeKeys.find((a) => a.k === key);
    const knownPersonAttr = person.attrs.find((a) => a.k === key);
    const type = isNew ? attrNewType : knownPersonAttr?.type ?? knownBookAttr?.type ?? "\u6587\u5B57";
    void onEdit(
      {
        op: "attr.add",
        root: story.book.root,
        person: person.name,
        key,
        type,
        c: clampChapter(attrChapter),
        v,
        ...attrNote.trim() !== "" ? { note: attrNote.trim() } : {}
      },
      "\u5DF2\u8BB0\u8FDB\u8BBE\u5B9A\u5E93\uFF0C\u5E76\u4E0A\u9501"
    ).then((ok) => {
      if (!ok) return;
      setAttrVal("");
      setAttrNote("");
      setAttrNewKey("");
    });
  };
  const handleAddEvent = (e) => {
    e.preventDefault();
    if (person === void 0) return;
    const t = evText.trim();
    if (t === "") return;
    void onEdit(
      { op: "event.add", root: story.book.root, person: person.name, c: clampChapter(evChapter), t },
      "\u5DF2\u8BB0\u8FDB\u8BBE\u5B9A\u5E93\uFF0C\u5E76\u4E0A\u9501"
    ).then((ok) => {
      if (ok) setEvText("");
    });
  };
  const toggleAttr = (key) => {
    setOpenAttrs((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  const allAttrKeys = person !== void 0 ? attrKeyChoices(person.attrs.map((a) => a.k), story.book.attributeKeys.map((a) => a.k)) : [];
  const offstageAtN = person !== void 0 && n < person.from;
  const eventsUpToN = person !== void 0 ? person.events.filter((e) => e.c <= n).slice().reverse() : [];
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-pchips", children: [
      sortedPeople.map((p) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        "button",
        {
          type: "button",
          className: `np-pchip${p.name === person?.name ? " on" : ""}`,
          onClick: () => {
            setSelectedName(p.name);
            setEditing(false);
          },
          children: p.name
        },
        p.name
      )),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "button",
        {
          type: "button",
          className: "np-pchip add",
          onClick: () => setAddingPerson((v) => !v),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(PlusIcon, { size: 11 }),
            " \u65B0\u4EBA\u7269"
          ]
        }
      )
    ] }),
    addingPerson ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("form", { className: "np-form", onSubmit: handleAddPerson, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
        "\u540D\u5B57",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: newName, onChange: (e) => setNewName(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u5218\u59D0", required: true })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
        "\u8EAB\u4EFD",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: newMeta, onChange: (e) => setNewMeta(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u5408\u79DF\u5BA4\u53CB" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
        "\u7B2C\u51E0\u7AE0\u51FA\u573A",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { type: "number", min: 0, max: Math.max(lastN, 1), value: newFrom, onChange: (e) => setNewFrom(e.target.value) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "act", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setAddingPerson(false), children: "\u53D6\u6D88" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "submit", className: "np-btn sm ok", children: "\u6DFB\u52A0" })
      ] })
    ] }) : null,
    person === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u4EBA\u7269\u8BB0\u5F55\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-phead", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("h4", { children: person.name }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "np-phead meta", children: person.meta }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "grow" }),
        editing ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "button",
            {
              type: "button",
              className: "np-btn sm",
              onClick: () => void onEdit(
                { op: "person.main", root: story.book.root, person: person.name, main: !person.main },
                person.main ? "\u5DF2\u8BBE\u4E3A\u6B21\u8981\u4EBA\u7269" : "\u5DF2\u8BBE\u4E3A\u4E3B\u8981\u4EBA\u7269"
              ),
              children: person.main ? "\u4E3B\u8981\u4EBA\u7269 \u2713" : "\u8BBE\u4E3A\u4E3B\u8981"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setEditing(false), children: "\u53D6\u6D88" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "np-btn sm ok", onClick: savePersona, children: "\u4FDD\u5B58" })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "np-btn sm", onClick: startEdit, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(EditIcon, { size: 12 }),
          " \u7F16\u8F91"
        ] })
      ] }),
      offstageAtN ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("p", { className: "np-note", children: [
        "\u7B2C ",
        person.from,
        " \u7AE0\u8FDB\u573A\uFF1B\u622A\u81F3\u7B2C ",
        n,
        " \u7AE0\u53EA\u6709\u4EBA\u683C\u8BBE\u5B9A\u3002"
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-sect", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "np-sect-h", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "np-lab", children: "\u4EBA\u683C\u8BBE\u5B9A \xB7 \u4E0D\u968F\u7AE0\u8282\u53D8" }) }),
        editing ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_jsx_runtime9.Fragment, { children: personaDraft.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { className: "np-pf", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: item.k }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "textarea",
            {
              rows: 2,
              value: item.v,
              onChange: (e) => setPersonaDraft((prev) => prev.map((row, i) => i === idx ? { ...row, v: e.target.value } : row))
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "lk", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "input",
              {
                type: "checkbox",
                checked: item.lock,
                onChange: (e) => setPersonaDraft((prev) => prev.map((row, i) => i === idx ? { ...row, lock: e.target.checked } : row))
              }
            ),
            "\u9501\u5B9A\uFF0CAI \u4E0D\u80FD\u6539"
          ] })
        ] }, `${item.k}-${idx}`)) }) : person.persona.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u4EBA\u683C\u8BBE\u5B9A\u3002" }) : person.persona.map((x) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-kv", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "k", children: x.k }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: x.v }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SourceTag, { source: x.s, lock: x.lock })
        ] }, x.k))
      ] }),
      !offstageAtN ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-sect", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "np-sect-h", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "np-lab", children: [
            "\u5C5E\u6027 \xB7 \u622A\u81F3\u7B2C ",
            n,
            " \u7AE0\uFF0C\u70B9\u4E00\u884C\u770B\u5386\u53F2"
          ] }) }),
          person.attrs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u5C5E\u6027\u3002" }) : person.attrs.map((attr) => {
            const hist = attr.h.filter((e) => e.c <= n);
            const cur = hist[hist.length - 1];
            const key = `${person.name}:${attr.k}`;
            const isOpen = openAttrs.has(key);
            return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-attr", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                "button",
                {
                  type: "button",
                  className: "np-arow",
                  "aria-expanded": isOpen,
                  onClick: () => toggleAttr(key),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "k", children: attr.k }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: cur !== void 0 ? cur.v : "\u2014" }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "ac", children: [
                      cur !== void 0 ? cur.c === 0 ? "\u524D\u53F2" : `\u7B2C ${cur.c} \u7AE0` : "",
                      hist.length > 1 ? ` \xB7 \u53D8\u8FC7 ${hist.length} \u6B21 ${isOpen ? "\u25B4" : "\u25BE"}` : ""
                    ] })
                  ]
                }
              ),
              isOpen && hist.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("ul", { className: "np-ahist", children: hist.map((e) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("li", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "np-cn", children: e.c === 0 ? "\u524D\u53F2" : e.c }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                  e.v,
                  e.why !== void 0 && e.why !== "" ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("small", { children: [
                    " ",
                    e.why
                  ] }) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SourceTag, { source: e.s, lock: e.lock, fresh: e.fresh })
              ] }, e.id)) }) : null
            ] }, attr.k);
          }),
          editing ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("form", { className: "np-form", onSubmit: handleAddAttr, children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
              "\u5C5E\u6027",
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("select", { value: attrKeySel, onChange: (e) => setAttrKeySel(e.target.value), children: [
                allAttrKeys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: k, children: k }, k)),
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "__new__", children: "\u65B0\u5C5E\u6027\u2026\u2026" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
              "\u4ECE\u7B2C\u51E0\u7AE0\u8D77",
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { type: "number", min: 0, max: Math.max(lastN, 1), value: attrChapter, onChange: (e) => setAttrChapter(e.target.value) })
            ] }),
            attrKeySel === "__new__" ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
                "\u65B0\u5C5E\u6027\u540D",
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: attrNewKey, onChange: (e) => setAttrNewKey(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u4F4F\u5904" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
                "\u7C7B\u578B",
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("select", { value: attrNewType, onChange: (e) => setAttrNewType(e.target.value), children: ATTR_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: t, children: t }, t)) })
              ] })
            ] }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { className: "full", children: [
              "\u503C",
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: attrVal, onChange: (e) => setAttrVal(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u642C\u56DE\u5BBF\u820D" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { className: "full", children: [
              "\u5907\u6CE8\uFF08\u53EF\u9009\uFF09",
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: attrNote, onChange: (e) => setAttrNote(e.target.value), placeholder: "\u6765\u6E90\u6216\u8BF4\u660E" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "act", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "submit", className: "np-btn sm ok", children: "\u8BB0\u4E00\u7B14" }) })
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "np-sect", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "np-sect-h", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "np-lab", children: [
            "\u4E8B\u4EF6\u8BB0\u5F55 \xB7 ",
            eventsUpToN.length,
            " \u4EF6"
          ] }) }),
          eventsUpToN.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("p", { className: "np-muted", children: [
            "\u622A\u81F3\u7B2C ",
            n,
            " \u7AE0\u8FD8\u6CA1\u6709\u4E8B\u4EF6\u3002"
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("ul", { className: "np-evs", children: eventsUpToN.map((e) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "np-cn", children: e.c === 0 ? "\u524D\u53F2" : e.c }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: e.v }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SourceTag, { source: e.s, lock: e.lock, fresh: e.fresh }),
            editing ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "button",
              {
                type: "button",
                className: "np-link del",
                onClick: () => void onEdit({ op: "item.remove", root: story.book.root, id: e.id }, "\u5DF2\u5220\u6389"),
                children: "\u5220"
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", {})
          ] }, e.id)) }),
          editing ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("form", { className: "np-form", onSubmit: handleAddEvent, children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
              "\u7B2C\u51E0\u7AE0",
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { type: "number", min: 0, max: Math.max(lastN, 1), value: evChapter, onChange: (e) => setEvChapter(e.target.value) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { className: "full", children: [
              "\u53D1\u751F\u4E86\u4EC0\u4E48",
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: evText, onChange: (e) => setEvText(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u7B2C\u4E00\u6B21\u4E00\u4E2A\u4EBA\u53BB\u6863\u6848\u9986" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "act", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "submit", className: "np-btn sm ok", children: "\u6DFB\u52A0\u4E8B\u4EF6" }) })
          ] }) : null
        ] })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "np-note", children: editing ? "\u4F60\u6539\u8FC7\u7684\u6761\u76EE\u81EA\u52A8\u6807\u300C\u624B\u5199\u300D\u5E76\u4E0A\u9501\uFF0CAI \u5206\u6790\u65B0\u7AE0\u8282\u65F6\u4E0D\u4F1A\u8986\u76D6\u3002" : "\u4E5F\u53EF\u4EE5\u5728\u5BF9\u8BDD\u6846\u91CC\u8BF4\u300C\u67D0\u4EBA\u7684\u67D0\u5C5E\u6027\u7B2C N \u7AE0\u6539\u6210\u2026\u2026\u300D\uFF0CAI \u4F1A\u8BB0\u8FDB\u6765\u3002" })
    ] })
  ] });
}
function attrKeyChoices(personKeys, bookKeys) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const k of [...personKeys, ...bookKeys]) {
    if (!seen.has(k)) {
      seen.add(k);
      out.push(k);
    }
  }
  return out;
}

// src/client/tabs/Relations.tsx
var import_react7 = require("react");
var import_jsx_runtime10 = require("react/jsx-runtime");
function layoutNodes(names, relations) {
  const positions = /* @__PURE__ */ new Map();
  const degree = /* @__PURE__ */ new Map();
  for (const r of relations) {
    degree.set(r.a, (degree.get(r.a) ?? 0) + 1);
    degree.set(r.b, (degree.get(r.b) ?? 0) + 1);
  }
  const hub = [...names].sort((x, y) => (degree.get(y) ?? 0) - (degree.get(x) ?? 0))[0];
  if (hub === void 0) return { positions };
  const cx = 174;
  const cy = 138;
  positions.set(hub, [cx, cy]);
  const outer = names.filter((name) => name !== hub);
  const count = outer.length;
  outer.forEach((name, idx) => {
    const angle = count === 1 ? -Math.PI / 2 : count === 2 ? idx === 0 ? -Math.PI * 5 / 6 : -Math.PI / 6 : -Math.PI / 2 + 2 * Math.PI * idx / count;
    positions.set(name, [Math.round(cx + 118 * Math.cos(angle)), Math.round(cy + 118 * Math.sin(angle))]);
  });
  return { positions, hub };
}
function clip(text, max) {
  return text.length > max ? `${text.slice(0, max)}\u2026` : text;
}
function emoLine(shortA, shortB, ab, ba) {
  const a = clip(ab?.v ?? "", 5);
  const b = clip(ba?.v ?? "", 5);
  if (a !== "" && b !== "" && a === b) return [`\u4E92\u76F8 ${a}`];
  return [b !== "" ? `${shortB} ${b}` : "", a !== "" ? `${shortA} ${a}` : ""].filter((line) => line !== "");
}
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return { dist: Math.hypot(px - x1, py - y1), t: 0 };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return { dist: Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)), t };
}
function edgeGeometry(x1, y1, x2, y2, otherNodes) {
  let blocked = false;
  for (const [nx, ny] of otherNodes) {
    const { dist, t } = distToSegment(nx, ny, x1, y1, x2, y2);
    if (t > 0.12 && t < 0.88 && dist < 30) {
      blocked = true;
      break;
    }
  }
  if (!blocked) {
    return {
      path: `M ${x1} ${y1} L ${x2} ${y2}`,
      labelX: (x1 + x2) / 2,
      labelY: (y1 + y2) / 2 - 4
    };
  }
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const offset = 52;
  const cx = mx - dy / len * offset;
  const cy = my + dx / len * offset;
  return {
    path: `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`,
    labelX: 0.25 * x1 + 0.5 * cx + 0.25 * x2,
    labelY: 0.25 * y1 + 0.5 * cy + 0.25 * y2 - 4
  };
}
function personLookup(people, name) {
  return people.find((p) => p.name === name) ?? {
    name,
    short: name.slice(0, 1),
    aliases: [],
    meta: "",
    from: 0,
    main: false,
    offstage: false,
    persona: [],
    attrs: [],
    events: []
  };
}
function RelationsTab({
  story,
  n,
  onPickChapter,
  onEdit
}) {
  const { people, relations, chapters, book } = story;
  const firstN = chapters[0]?.n ?? 1;
  const lastN = chapters[chapters.length - 1]?.n ?? Math.max(1, n);
  const [selectedId, setSelectedId] = (0, import_react7.useState)(() => relations[0]?.id ?? "");
  const [addingChange, setAddingChange] = (0, import_react7.useState)(false);
  const [editingEntryId, setEditingEntryId] = (0, import_react7.useState)(void 0);
  const [editValue, setEditValue] = (0, import_react7.useState)("");
  const [formChapter, setFormChapter] = (0, import_react7.useState)(String(n || 1));
  const [formLayer, setFormLayer] = (0, import_react7.useState)("social");
  const [formValue, setFormValue] = (0, import_react7.useState)("");
  const [formWhy, setFormWhy] = (0, import_react7.useState)("");
  (0, import_react7.useEffect)(() => {
    setFormChapter(String(n || 1));
  }, [n]);
  const graphNodes = (0, import_react7.useMemo)(() => {
    const names = /* @__PURE__ */ new Set();
    for (const r of relations) {
      names.add(r.a);
      names.add(r.b);
    }
    return [...names].map((name) => personLookup(people, name)).sort((a, b) => Number(b.main) - Number(a.main) || a.from - b.from);
  }, [people, relations]);
  const { positions: posMap, hub } = (0, import_react7.useMemo)(() => layoutNodes(graphNodes.map((p) => p.name), relations), [graphNodes, relations]);
  const isVisible = (r) => {
    const pa = personLookup(people, r.a);
    const pb = personLookup(people, r.b);
    return n >= Math.max(pa.from, pb.from);
  };
  const selectedRel = relations.find((r) => r.id === selectedId) ?? relations.find(isVisible) ?? relations[0];
  (0, import_react7.useEffect)(() => {
    if (selectedRel !== void 0 && selectedRel.id !== selectedId) setSelectedId(selectedRel.id);
  }, [selectedRel, selectedId]);
  if (relations.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u4EBA\u7269\u5173\u7CFB\u8BB0\u5F55\u3002" });
  }
  const handleSaveEntry = (entryId) => {
    const v = editValue.trim();
    if (v === "") return;
    void onEdit({ op: "item.edit", root: book.root, id: entryId, v }, "\u5DF2\u6539\uFF0C\u5E76\u4E0A\u9501").then((ok) => {
      if (ok) setEditingEntryId(void 0);
    });
  };
  const handleAddChange = (e) => {
    e.preventDefault();
    if (selectedRel === void 0) return;
    const v = formValue.trim();
    if (v === "") return;
    const rawC = Number(formChapter);
    const c = Number.isFinite(rawC) ? Math.min(Math.max(lastN, 1), Math.max(0, Math.floor(rawC))) : n;
    void onEdit(
      {
        op: "relation.add",
        root: book.root,
        a: selectedRel.a,
        b: selectedRel.b,
        layer: formLayer,
        c,
        v,
        why: formWhy.trim()
      },
      "\u5DF2\u8BB0\u8FDB _\u8BBE\u5B9A/\u5173\u7CFB.md\uFF0C\u5E26\u9501"
    ).then((ok) => {
      if (!ok) return;
      setFormValue("");
      setFormWhy("");
      setAddingChange(false);
    });
  };
  const selA = selectedRel !== void 0 ? personLookup(people, selectedRel.a) : void 0;
  const selB = selectedRel !== void 0 ? personLookup(people, selectedRel.b) : void 0;
  const selVisible = selectedRel !== void 0 && isVisible(selectedRel);
  const layers = selectedRel !== void 0 && selA !== void 0 && selB !== void 0 ? [
    { key: "social", label: "\u4EBA\u9645", cls: "soc", list: selectedRel.social },
    { key: "ba", label: `${selB.short} \u2192 ${selA.short}`, cls: "emo", list: selectedRel.ba },
    { key: "ab", label: `${selA.short} \u2192 ${selB.short}`, cls: "emo", list: selectedRel.ab }
  ] : [];
  const historyRows = [];
  layers.forEach((layer, li) => {
    let prev = "";
    for (const e of layer.list) {
      if (e.c <= n) historyRows.push({ e, label: layer.label, cls: layer.cls, li, prev });
      prev = e.v;
    }
  });
  historyRows.sort((x, y) => x.e.c - y.e.c || x.li - y.li);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "np-svgbox", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("svg", { className: "np-rg", viewBox: "0 0 348 300", role: "img", "aria-label": `\u622A\u81F3\u7B2C${n}\u7AE0\u7684\u4EBA\u7269\u5173\u7CFB\u56FE`, children: [
      relations.map((r) => {
        if (!isVisible(r)) return null;
        const p1 = posMap.get(r.a);
        const p2 = posMap.get(r.b);
        if (p1 === void 0 || p2 === void 0) return null;
        const otherPts = [...posMap.entries()].filter(([name]) => name !== r.a && name !== r.b).map(([, pt]) => pt);
        const geom = edgeGeometry(p1[0], p1[1], p2[0], p2[1], otherPts);
        if (hub !== void 0 && (r.a === hub || r.b === hub) && geom.path.includes(" L ")) {
          const [hx, hy] = r.a === hub ? p1 : p2;
          const [ox, oy] = r.a === hub ? p2 : p1;
          geom.labelX = hx + 0.5 * (ox - hx);
          geom.labelY = hy + 0.5 * (oy - hy);
        } else if (hub !== void 0) {
          const centre = posMap.get(hub);
          if (centre !== void 0) {
            const mx = (p1[0] + p2[0]) / 2;
            const my = (p1[1] + p2[1]) / 2;
            const dx = mx - centre[0];
            const dy = my - centre[1];
            const len = Math.hypot(dx, dy) || 1;
            const cx = mx + dx / len * 70;
            const cy = my + dy / len * 70;
            geom.path = `M ${p1[0]} ${p1[1]} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2[0]} ${p2[1]}`;
            geom.labelX = 0.25 * p1[0] + 0.5 * cx + 0.25 * p2[0];
            geom.labelY = 0.25 * p1[1] + 0.5 * cy + 0.25 * p2[1] - 10;
          }
        }
        geom.labelX = Math.min(Math.max(geom.labelX, 62), 286);
        geom.labelY = Math.min(Math.max(geom.labelY, 14), 276);
        const personA = personLookup(people, r.a);
        const personB = personLookup(people, r.b);
        const isPast = personA.offstage || personB.offstage;
        const isSel = r.id === selectedRel?.id;
        const so = valueAt(r.social, n);
        const ab = valueAt(r.ab, n);
        const ba = valueAt(r.ba, n);
        const emo = emoLine(personA.short, personB.short, ab, ba);
        geom.labelY -= emo.length * 13 / 2 - 4;
        const selectEdge = () => {
          setSelectedId(r.id);
          setEditingEntryId(void 0);
          setAddingChange(false);
        };
        return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("g", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("path", { className: `edge${isSel ? " sel" : ""}${isPast ? " past" : ""}`, d: geom.path }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("path", { className: "hit", d: geom.path, onClick: selectEdge }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("g", { className: `elab${isSel ? " sel" : ""}`, onClick: selectEdge, children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("text", { className: "el1", x: geom.labelX, y: geom.labelY, children: clip(so?.v ?? "", 8) }),
            emo.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("text", { className: "el2", x: geom.labelX, y: geom.labelY + 14 + i * 13, children: line }, i))
          ] })
        ] }, r.id);
      }),
      graphNodes.map((p) => {
        const pt = posMap.get(p.name);
        if (pt === void 0) return null;
        const isGhost = p.offstage || n < p.from;
        const cls = isGhost ? "ghost" : p.main ? "main" : "";
        return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("g", { className: `node ${cls}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: pt[0] - 34, y: pt[1] - 14, width: "68", height: "28", rx: "14" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("text", { x: pt[0], y: pt[1] + 4.5, children: p.name })
        ] }, p.name);
      })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "np-note", children: "\u6BCF\u6761\u7EBF\u4E0A\uFF1A\u7B2C\u4E00\u884C\u662F\u4EBA\u9645\u5173\u7CFB\uFF0C\u4E0B\u9762\u6BCF\u4EBA\u4E00\u884C\u662F\u5404\u81EA\u7684\u60C5\u7EEA\uFF08\u300C\u5468 \u653E\u5FC3\u300D\u662F\u5468\u5BF9\u8BB8\u7684\u60C5\u7EEA\uFF09\u3002\u70B9\u4E00\u6761\u7EBF\uFF0C\u4E0B\u9762\u770B\u5B83\u7684\u53D8\u5316\u5386\u53F2\u3002" }),
    selectedRel !== void 0 && selA !== void 0 && selB !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "np-rdet", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("h4", { children: [
        selA.name,
        " \u2014 ",
        selB.name
      ] }),
      !selVisible ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("p", { className: "np-muted", children: [
        "\u8FD9\u6761\u5173\u7CFB\u7B2C ",
        Math.max(selA.from, selB.from),
        " \u7AE0\u624D\u5F00\u59CB\u3002"
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "np-lab", children: [
            "\u622A\u81F3\u7B2C ",
            n,
            " \u7AE0"
          ] }),
          layers.map((layer) => {
            const list = layer.list.filter((e) => e.c <= n);
            const cur = list[list.length - 1];
            return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "np-lnow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: `np-ll ${layer.cls}`, children: layer.label }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: cur !== void 0 ? cur.v : "\u2014" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "ac", children: list.length > 1 ? `\u53D8\u8FC7 ${list.length} \u6B21` : "" })
            ] }, layer.key);
          })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "np-lab", children: "\u53D8\u5316\u5386\u53F2 \xB7 \u70B9\u7AE0\u8282\u53F7\u8DF3\u5230\u90A3\u4E00\u7AE0" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setAddingChange((v) => !v), children: addingChange ? "\u6536\u8D77" : "\uFF0B \u8BB0\u4E00\u6B21\u53D8\u5316" })
        ] }),
        addingChange ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("form", { className: "np-form", onSubmit: handleAddChange, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
            "\u7B2C\u51E0\u7AE0",
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
              "input",
              {
                type: "number",
                min: 0,
                max: Math.max(lastN, 1),
                value: formChapter,
                onChange: (e) => setFormChapter(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
            "\u54EA\u4E00\u5C42",
            /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("select", { value: formLayer, onChange: (e) => setFormLayer(e.target.value), children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "social", children: "\u4EBA\u9645" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("option", { value: "ba", children: [
                selB.short,
                " \u2192 ",
                selA.short,
                "\uFF08\u60C5\u7EEA\uFF09"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("option", { value: "ab", children: [
                selA.short,
                " \u2192 ",
                selB.short,
                "\uFF08\u60C5\u7EEA\uFF09"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "full", children: [
            "\u53D8\u6210",
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: formValue, onChange: (e) => setFormValue(e.target.value), placeholder: "\u6BD4\u5982\uFF1A\u5F00\u59CB\u4FE1\u4EFB" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "full", children: [
            "\u539F\u56E0",
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: formWhy, onChange: (e) => setFormWhy(e.target.value), placeholder: "\u4E3A\u4EC0\u4E48\u53D8" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "act", children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setAddingChange(false), children: "\u53D6\u6D88" }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "submit", className: "np-btn sm ok", children: "\u4FDD\u5B58\uFF0C\u4E0A\u9501" })
          ] })
        ] }) : null,
        historyRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("p", { className: "np-muted", children: [
          "\u622A\u81F3\u7B2C ",
          n,
          " \u7AE0\u8FD8\u6CA1\u6709\u53D8\u5316\u8BB0\u5F55\u3002"
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("ul", { className: "np-hist", children: historyRows.map(({ e, label, cls, prev }) => {
          const isEd = editingEntryId === e.id;
          return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("li", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
              "button",
              {
                type: "button",
                className: "np-cbtn",
                title: "\u8DF3\u5230\u8FD9\u4E00\u7AE0",
                onClick: () => onPickChapter(e.c === 0 ? firstN : e.c),
                children: e.c === 0 ? "\u524D\u53F2" : `\u7B2C${e.c}\u7AE0`
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: `np-ll ${cls}`, children: label }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "np-chg", children: isEd ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
              "input",
              {
                value: editValue,
                "aria-label": "\u6539\u6210",
                onChange: (ev) => setEditValue(ev.target.value),
                onKeyDown: (ev) => {
                  if (ev.key === "Enter") handleSaveEntry(e.id);
                  if (ev.key === "Escape") setEditingEntryId(void 0);
                },
                autoFocus: true
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
              prev !== "" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("s", { children: [
                prev,
                " \u2192 "
              ] }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("b", { children: e.v })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SourceTag, { source: e.s, lock: e.lock, fresh: e.fresh }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "why", children: [
              e.why ?? "",
              isEd ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "np-btn sm ok", onClick: () => handleSaveEntry(e.id), children: "\u4FDD\u5B58" }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "np-btn sm", onClick: () => setEditingEntryId(void 0), children: "\u53D6\u6D88" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
                "button",
                {
                  type: "button",
                  className: "np-link",
                  onClick: () => {
                    setEditingEntryId(e.id);
                    setEditValue(e.v);
                  },
                  children: "\u6539"
                }
              )
            ] })
          ] }, e.id);
        }) })
      ] })
    ] }) : null
  ] });
}

// src/client/tabs/Style.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
function StyleTab({
  story,
  n,
  onPutDraft
}) {
  const { chapters, book } = story;
  const ch = chapterAt(chapters, n);
  if (ch === void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { className: "np-muted", children: "\u8FD8\u6CA1\u6709\u7AE0\u8282\u53EF\u68C0\u67E5\u3002" });
  }
  const st = ch.style;
  const hasStyleFile = book.styleFile !== void 0 && book.styleFile !== "";
  const rows = [
    {
      name: "\u6BB5\u843D 80\u2013160 \u5B57",
      value: `${st.long} / ${st.paras} \u6BB5\u8D85\u8FC7 160 \u5B57`,
      kind: "\u89C4\u5219",
      cls: st.long > 20 ? "warn" : "ok"
    },
    {
      name: "\u8FDE\u7EED\u77ED\u53E5\u4E0D\u8D85\u8FC7 3 \u53E5",
      value: `${st.shortRuns} \u5904\u8FDE\u7EED 4 \u53E5\u4EE5\u4E0A 10 \u5B57\u5185`,
      kind: "\u89C4\u5219",
      cls: st.shortRuns >= 8 ? "warn" : "ok"
    },
    {
      name: "\u9876\u771F\u63A5\u9F99\uFF0C\u5168\u7AE0\u6700\u591A\u4E00\u6B21",
      value: `\u7591\u4F3C ${st.chained} \u5904`,
      kind: "\u89C4\u5219",
      cls: st.chained > 1 ? "warn" : "ok"
    },
    {
      name: "\u53D9\u8FF0\u8005\u89E3\u8BFB\u52A8\u4F5C",
      value: `\u300C\u50CF\u662F\u300D${st.seemsLike} \u5904\uFF1B\u5176\u4F59\u8981 AI \u5224\u65AD`,
      kind: "\u89C4\u5219+AI",
      cls: "ok"
    },
    { name: "\u82F1\u6587\u76F4\u8BD1\u8154", value: "\u6309\u9700\u68C0\u67E5", kind: "AI", cls: "mute" },
    { name: "\u56E0\u679C\u94FE\u5F0F\u611F\u5B98\u63CF\u5199", value: "\u6309\u9700\u68C0\u67E5", kind: "AI", cls: "mute" }
  ];
  const maxShort = Math.max(8, ...chapters.map((c) => c.style.shortRuns));
  const width = 348;
  const count = chapters.length;
  const gap = count > 1 ? Math.min(4, Math.max(1.5, width * 0.25 / (count - 1))) : 0;
  const bw = Math.max(3, (width - gap * Math.max(0, count - 1)) / Math.max(1, count));
  const labelIndexes = /* @__PURE__ */ new Set([0, Math.floor((count - 1) / 3), Math.floor((count - 1) * 2 / 3), count - 1]);
  const draft = hasStyleFile ? `\u6309\u300A\u6587\u98CE\u89C4\u8303\u300B\u7B2C\u4E8C\u8282\u7684\u4FEE\u7A3F\u6E05\u5355\uFF0C\u628A\u7B2C ${n} \u7AE0\u300C${ch.title}\u300D\u8FC7\u4E00\u904D\u3002\u5148\u5217\u51FA\u8981\u6539\u7684\u5730\u65B9\uFF0C\u6211\u770B\u8FC7\u518D\u6539\u3002` : `\u6309\u901A\u7528\u6587\u98CE\u68C0\u67E5\uFF0C\u628A\u7B2C ${n} \u7AE0\u300C${ch.title}\u300D\u8FC7\u4E00\u904D\u3002\u5148\u5217\u51FA\u8981\u6539\u7684\u5730\u65B9\uFF0C\u6211\u770B\u8FC7\u518D\u6539\u3002`;
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(import_jsx_runtime11.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "np-lab", children: [
      "\u7B2C ",
      n,
      " \u7AE0 \xB7 ",
      hasStyleFile ? `\u6309\u300A${book.styleFile}\u300B` : "\u901A\u7528\u6587\u98CE\u89C4\u5219"
    ] }),
    rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "np-srow", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: r.name }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: `np-st ${r.cls}`, children: r.kind }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "v", children: r.value })
    ] }, r.name)),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "np-lab", style: { marginTop: 6 }, children: "\u8FDE\u7EED\u77ED\u53E5\uFF0C\u9010\u7AE0\uFF08\u5904\uFF09" }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "np-svgbox", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("svg", { viewBox: `0 0 ${width} 98`, role: "img", "aria-label": `\u5404\u7AE0\u8FDE\u7EED\u77ED\u53E5\u5904\u6570\uFF0C\u5F53\u524D\u7B2C${n}\u7AE0`, children: chapters.map((c, idx) => {
      const v = c.style.shortRuns;
      const h = Math.max(2, v / maxShort * 64);
      const x = idx * (bw + gap);
      const y = 78 - h;
      const isCur = c.n === n;
      return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("g", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "rect",
          {
            x: x.toFixed(1),
            y: y.toFixed(1),
            width: bw.toFixed(1),
            height: h.toFixed(1),
            rx: "2",
            fill: isCur ? "var(--np-accent)" : "var(--np-line-2)"
          }
        ),
        isCur ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "text",
          {
            x: (x + bw / 2).toFixed(1),
            y: (y - 4).toFixed(1),
            textAnchor: "middle",
            fontSize: "11",
            fill: "var(--np-accent)",
            fontWeight: "600",
            children: v
          }
        ) : null,
        labelIndexes.has(idx) ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("text", { x: (x + bw / 2).toFixed(1), y: "94", textAnchor: "middle", fontSize: "10.5", fill: "var(--np-ink-3)", children: c.n }) : null
      ] }, c.n);
    }) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { className: "np-note", children: "\u811A\u672C\u6309\u6807\u70B9\u548C\u5B57\u6570\u7C97\u7B97\uFF0C\u5BF9\u767D\u91CC\u7684\u77ED\u53E5\u4E5F\u4F1A\u7B97\u8FDB\u53BB\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("button", { type: "button", className: "np-btn put", onClick: () => onPutDraft(draft), children: [
      "\u8BA9 AI ",
      hasStyleFile ? "\u6309\u4FEE\u7A3F\u6E05\u5355" : "\u6309\u901A\u7528\u6587\u98CE",
      "\u8FC7\u4E00\u904D\u7B2C ",
      n,
      " \u7AE0"
    ] })
  ] });
}

// src/client/tabs/Timeline.tsx
var import_jsx_runtime12 = require("react/jsx-runtime");
function TimelineTab({
  story,
  n,
  onPickChapter
}) {
  const { timeline } = story;
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(import_jsx_runtime12.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "np-explain", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("b", { children: "\u65F6\u95F4\u7EBF" }),
      "\u8BB0\u6545\u4E8B\u91CC\u8FC7\u5230\u54EA\u4E00\u5929\uFF1A\u4ECE\u6B63\u6587\u91CC\u7684\u8282\u6C14\u3001\u6708\u4EFD\u3001\u661F\u671F\u8BA4\u51FA\u6765\uFF0C\u518D\u548C\u8BBE\u5B9A\u91CC\u5B9A\u4E0B\u7684\u65E5\u671F\u5BF9\u7167\u3002\u524D\u540E\u77DB\u76FE\u6216\u95F4\u9694\u5BF9\u4E0D\u4E0A\uFF0C\u4F1A\u8FDB\u300C\u95EE\u9898\u300D\u3002"
    ] }) }),
    timeline.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "np-muted", children: "\u5206\u6790\u7AE0\u8282\u540E\uFF0C\u8FD9\u91CC\u4F1A\u5217\u51FA\u6545\u4E8B\u5185\u7684\u65F6\u95F4\u7EBF\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("ul", { className: "np-tl", children: timeline.map((pt) => {
      const isNow = pt.c === n;
      const isLater = pt.c > n;
      return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("li", { className: `${isNow ? "now" : ""} ${isLater ? "later" : ""}`.trim(), children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
          "button",
          {
            type: "button",
            className: "np-cbtn",
            title: "\u8DF3\u5230\u8FD9\u4E00\u7AE0",
            onClick: () => onPickChapter(pt.c),
            children: pt.c === 0 ? "\u524D\u53F2" : `\u7B2C${pt.c}\u7AE0`
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { children: [
          pt.label,
          pt.anchors.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "d", children: [
            " ",
            pt.anchors.join(" \xB7 ")
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(SourceTag, { source: pt.s })
      ] }, `${pt.c}-${pt.label}`);
    }) })
  ] });
}

// src/client/Panel.tsx
var import_jsx_runtime13 = require("react/jsx-runtime");
var SEP = "\0";
function routeKey(route) {
  return route === void 0 ? "" : `${route.provider}${SEP}${route.model}`;
}
function routeFromKey(key) {
  const [provider, model] = key.split(SEP);
  return provider !== void 0 && model !== void 0 && provider !== "" && model !== "" ? { provider, model } : null;
}
function routeLabel(catalog, route) {
  const group = catalog?.groups.find((g) => g.id === route.provider);
  const model = group?.models.find((m) => m.id === route.model);
  if (model !== void 0) return model.name;
  if (route.provider === "antigravity" && route.model === "gemini-4-hydrogen") return "Gemini 4 Hydrogen";
  return route.model;
}
var DEFAULT_SESSION = { follow: true };
function Panel({ sessionId }) {
  const [perSession, setPerSession] = (0, import_react8.useState)({});
  const [tab, setTab] = (0, import_react8.useState)("home");
  const [browsing, setBrowsing] = (0, import_react8.useState)(false);
  const [catalog, setCatalog] = (0, import_react8.useState)(void 0);
  const [bannerError, setBannerError] = (0, import_react8.useState)(void 0);
  const [toast, setToast] = (0, import_react8.useState)(void 0);
  const [actionBusy, setActionBusy] = (0, import_react8.useState)(false);
  const toastTimer = (0, import_react8.useRef)(void 0);
  const bodyRef = (0, import_react8.useRef)(null);
  const sid = sessionId ?? "";
  const sessionView = perSession[sid] ?? DEFAULT_SESSION;
  const { state, error, refresh } = useStory(sessionId);
  const showToast = (msg) => {
    setToast(msg);
    if (toastTimer.current !== void 0) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(void 0), 3400);
  };
  (0, import_react8.useEffect)(() => {
    return () => {
      if (toastTimer.current !== void 0) clearTimeout(toastTimer.current);
    };
  }, []);
  (0, import_react8.useEffect)(() => {
    setBrowsing(false);
    setBannerError(void 0);
  }, [sid]);
  (0, import_react8.useEffect)(() => {
    let alive = true;
    void loadModels().then((res) => {
      if (alive) setCatalog(res);
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, []);
  const story = state?.kind === "book" ? state.state : void 0;
  const bookRoot = story?.book.root;
  const chapters = story?.chapters ?? [];
  const firstN = chapters[0]?.n ?? 1;
  const lastN = chapters[chapters.length - 1]?.n ?? 0;
  (0, import_react8.useEffect)(() => {
    if (sid === "" || bookRoot === void 0) return;
    setPerSession((prev) => {
      const cur = prev[sid] ?? DEFAULT_SESSION;
      if (cur.bookRoot !== bookRoot) {
        return { ...prev, [sid]: { n: lastN > 0 ? lastN : void 0, follow: true, bookRoot } };
      }
      if (lastN === 0) return prev;
      if (cur.follow && cur.n !== lastN) return { ...prev, [sid]: { ...cur, n: lastN } };
      if (cur.n !== void 0 && cur.n > lastN) return { ...prev, [sid]: { ...cur, n: lastN, follow: true } };
      if (cur.n === void 0) return { ...prev, [sid]: { ...cur, n: lastN, follow: true } };
      return prev;
    });
  }, [sid, bookRoot, lastN]);
  const activeN = (0, import_react8.useMemo)(() => {
    if (lastN === 0) return 0;
    const raw = sessionView.n ?? lastN;
    return Math.min(lastN, Math.max(firstN, raw));
  }, [firstN, lastN, sessionView.n]);
  const setN = (next) => {
    if (sid === "" || lastN === 0) return;
    const clamped = Math.min(lastN, Math.max(firstN, next));
    setPerSession((prev) => ({
      ...prev,
      [sid]: { ...prev[sid] ?? DEFAULT_SESSION, n: clamped, follow: clamped === lastN }
    }));
  };
  const followLatest = () => {
    if (sid === "" || lastN === 0) return;
    setPerSession((prev) => ({
      ...prev,
      [sid]: { ...prev[sid] ?? DEFAULT_SESSION, n: lastN, follow: true }
    }));
  };
  const putDraft = (text) => {
    if (sid !== "" && putIntoComposer(sid, text)) {
      showToast("\u5DF2\u653E\u8FDB\u5BF9\u8BDD\u6846");
      return;
    }
    try {
      void navigator.clipboard?.writeText(text).catch(() => {
      });
    } catch {
    }
    showToast("\u5148\u70B9\u4E00\u4E0B\u8F93\u5165\u6846\u65C1\u7684\u300C\u6545\u4E8B\u300D\u6309\u94AE\uFF0C\u518D\u8BD5\u4E00\u6B21");
  };
  const runEdit = async (req, successToast) => {
    if (sid === "") return false;
    setBannerError(void 0);
    try {
      await applyEdit(sid, req);
      if (successToast !== void 0) showToast(successToast);
      return true;
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : String(err));
      return false;
    }
  };
  const switchTab = (nextTab) => {
    setTab(nextTab);
    if (bodyRef.current !== null) bodyRef.current.scrollTop = 0;
  };
  if (sessionId === void 0 || sessionId === "") {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "np-root", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "np-bind-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: "np-muted", children: "\u6253\u5F00\u4E00\u4E2A\u5BF9\u8BDD\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u5F53\u524D\u5DE5\u4F5C\u533A\u7684\u5C0F\u8BF4\u8FDB\u5EA6\u3002" }) }) });
  }
  if (state === void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "np-root", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "np-bind-wrap", children: error !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-banner is-err", style: { margin: 0 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "np-btn sm", onClick: refresh, children: "\u91CD\u8BD5" })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-muted", style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(BookIcon, { size: 16 }),
      " \u6B63\u5728\u8BFB\u53D6\u6545\u4E8B\u9762\u677F\u2026"
    ] }) }) });
  }
  if (state.kind === "unbound") {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-root", children: [
      error !== void 0 || bannerError !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-banner is-err", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: bannerError ?? error }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "np-link", onClick: () => setBannerError(void 0), children: "\u6536\u8D77" })
      ] }) : null,
      browsing ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
        FolderBrowser,
        {
          sessionId: sid,
          onCancel: () => setBrowsing(false),
          onSelected: () => setBrowsing(false)
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
        BindView,
        {
          sessionId: sid,
          cwd: state.cwd,
          folder: state.folder,
          candidates: state.candidates,
          books: state.books,
          onOpenBrowser: () => setBrowsing(true),
          onError: setBannerError
        }
      )
    ] });
  }
  const { book, analysis, issues } = story;
  const books = state.books;
  const pendingCount = chapters.filter((c) => c.status === "new" || c.status === "changed" || c.status === "stale" || c.status === "error").length;
  const curChapter = chapterAt(chapters, activeN);
  const selectedRoute = analysis.routeFrom === "book" ? analysis.route : void 0;
  const selectedRouteKey = routeKey(selectedRoute);
  const defaultRouteLabel = routeLabel(catalog, analysis.defaultRoute);
  const knownInCatalog = selectedRoute !== void 0 && (catalog?.groups.some((g) => g.id === selectedRoute.provider && g.models.some((m) => m.id === selectedRoute.model)) ?? false);
  const handleAnalyzePending = () => {
    setActionBusy(true);
    setBannerError(void 0);
    void startAnalyze(sid, book.root, "pending").catch((err) => setBannerError(err instanceof Error ? err.message : String(err))).finally(() => setActionBusy(false));
  };
  const handleCancelAnalyze = () => {
    setActionBusy(true);
    setBannerError(void 0);
    void cancelAnalyze(sid, book.root).catch((err) => setBannerError(err instanceof Error ? err.message : String(err))).finally(() => setActionBusy(false));
  };
  const handleRouteChange = (value) => {
    const nextRoute = routeFromKey(value);
    setBannerError(void 0);
    void setAnalyzeRoute(sid, book.root, nextRoute).then(() => showToast(nextRoute === null ? `\u5206\u6790\u6A21\u578B\u5DF2\u8BBE\u4E3A\u9ED8\u8BA4\uFF08${defaultRouteLabel}\uFF09` : "\u5206\u6790\u6A21\u578B\u5DF2\u5207\u6362")).catch((err) => setBannerError(err instanceof Error ? err.message : String(err)));
  };
  const activeError = bannerError ?? error ?? analysis.lastError;
  const viaHint = state.via === "workspace" ? "\u8DDF\u968F\u5DE5\u4F5C\u76EE\u5F55" : state.via === "recent" ? "\u4E0A\u6B21\u6253\u5F00\u7684\u4E66" : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-book", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          BookChooser,
          {
            sessionId: sid,
            currentRoot: book.root,
            currentTitle: book.title,
            books,
            onOpenBrowser: () => setBrowsing(true),
            onError: setBannerError
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "np-bind", children: [
          "\u9898\u6750\uFF1A",
          book.genre || "\u672A\u8BBE"
        ] }),
        viaHint !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-via", children: viaHint }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-stat", children: [
        "\u7ED1\u5B9A ",
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("code", { children: book.chapterDir }),
        " \xB7 ",
        chapters.length,
        " \u7AE0 \xB7 \u7EA6 ",
        wanWords(story.words),
        " \u4E07\u5B57"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-sync", children: [
        story.bootstrapping === true ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-dot is-busy" }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: "\u6B63\u5728\u8BFB\u5927\u7EB2\u548C\u8BBE\u5B9A\u2026\u2026" })
        ] }) : analysis.running ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-dot is-busy" }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { children: [
            "\u6B63\u5728\u5206\u6790\u7B2C ",
            analysis.current ?? "?",
            " \u7AE0 \xB7 \u8FD8\u5269 ",
            analysis.queue.length,
            " \u7AE0"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("button", { type: "button", className: "np-btn sm", disabled: actionBusy, onClick: handleCancelAnalyze, children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StopIcon, { size: 11 }),
            " \u505C\u6B62"
          ] })
        ] }) : pendingCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-dot is-warn" }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { children: [
            "\u6709 ",
            pendingCount,
            " \u7AE0\u5F85\u5206\u6790"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("button", { type: "button", className: "np-btn sm", disabled: actionBusy, onClick: handleAnalyzePending, children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(RefreshIcon, { size: 11 }),
            " \u5206\u6790"
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-dot" }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: "\u5DF2\u5168\u90E8\u540C\u6B65" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
          "select",
          {
            className: "np-model-pick",
            "aria-label": "\u5206\u6790\u6A21\u578B",
            value: selectedRouteKey,
            onChange: (e) => handleRouteChange(e.target.value),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: "", children: `\u9ED8\u8BA4\uFF08${defaultRouteLabel}\uFF09` }),
              selectedRoute !== void 0 && !knownInCatalog ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: selectedRouteKey, children: routeLabel(catalog, selectedRoute) }) : null,
              catalog?.groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("optgroup", { label: group.name, children: group.models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("option", { value: `${group.id}${SEP}${m.id}`, children: m.name }, m.id)) }, group.id))
            ]
          }
        )
      ] })
    ] }),
    activeError !== void 0 && activeError !== "" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-banner is-err", children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: activeError }),
      bannerError !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "np-link", onClick: () => setBannerError(void 0), children: "\u5173\u95ED" }) : null
    ] }) : null,
    browsing ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
      FolderBrowser,
      {
        sessionId: sid,
        initialPath: parentDir(book.root),
        onCancel: () => setBrowsing(false),
        onSelected: () => setBrowsing(false)
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
      chapters.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-slider", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-sl-top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { children: [
            "\u622A\u81F3 ",
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("b", { children: [
              "\u7B2C ",
              activeN,
              " \u7AE0"
            ] }),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-sl-ttl", children: curChapter?.title ?? "" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
            "button",
            {
              type: "button",
              className: `np-follow${activeN === lastN ? " is-on" : ""}`,
              onClick: followLatest,
              children: "\u770B\u6700\u65B0"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          "input",
          {
            type: "range",
            min: firstN,
            max: lastN,
            value: activeN,
            "aria-label": "\u622A\u81F3\u7B2C\u51E0\u7AE0",
            onChange: (e) => setN(Number(e.target.value))
          }
        )
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("nav", { className: "np-tabs", role: "tablist", "aria-label": "\u9762\u677F\u6807\u7B7E", children: TABS.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": tab === id,
          onClick: () => switchTab(id),
          children: [
            label,
            id === "issue" && issues.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "np-cnt", children: issues.length }) : null
          ]
        },
        id
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-bodywrap", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-body", ref: bodyRef, role: "tabpanel", children: [
          tab === "home" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(HomeTab, { story, n: activeN, onPickChapter: setN, onSwitchTab: switchTab, onPutDraft: putDraft }) : null,
          tab === "people" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(PeopleTab, { story, n: activeN, onEdit: runEdit }) : null,
          tab === "rel" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(RelationsTab, { story, n: activeN, onPickChapter: setN, onEdit: runEdit }) : null,
          tab === "outline" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(OutlineTab, { story, n: activeN, onPickChapter: setN }) : null,
          tab === "time" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(TimelineTab, { story, n: activeN, onPickChapter: setN }) : null,
          tab === "mile" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(MilestonesTab, { story, n: activeN, onEdit: runEdit }) : null,
          tab === "style" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StyleTab, { story, n: activeN, onPutDraft: putDraft }) : null,
          tab === "issue" ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(IssuesTab, { story, onPutDraft: putDraft, onEdit: runEdit }) : null
        ] }),
        toast !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "np-toast", children: toast }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "np-foot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          "button",
          {
            type: "button",
            className: "np-btn grow put",
            disabled: chapters.length === 0,
            onClick: () => {
              const title = curChapter?.title ?? "";
              putDraft(
                `\u6539\u7B2C ${activeN} \u7AE0${title !== "" ? `\u300C${title}\u300D` : ""}\uFF1A
\uFF08\u8FD9\u91CC\u5199\u4F60\u60F3\u600E\u4E48\u6539\uFF09
\u6539\u4E4B\u524D\u5148\u8BFB\u7B2C ${activeN} \u7AE0\u8D44\u6599\u5305\uFF1B\u65F6\u95F4\u7EBF\u548C\u9501\u5B9A\u7684\u8BBE\u5B9A\u4E0D\u8981\u52A8\uFF0C\u6709\u51B2\u7A81\u5148\u95EE\u6211\u3002`
              );
            },
            children: chapters.length > 0 ? `\u6539\u7B2C ${activeN} \u7AE0\u2026` : "\u6539\u8FD9\u4E00\u7AE0\u2026"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          "button",
          {
            type: "button",
            className: "np-btn grow put",
            onClick: () => {
              const nextN = lastN + 1;
              const styleCue = book.styleFile !== void 0 && book.styleFile !== "" ? `\u6309\u300A${book.styleFile}\u300B\u5199` : "\u6309\u65E2\u5B9A\u6587\u98CE\u5199";
              putDraft(
                `\u5199\u7B2C ${nextN} \u7AE0\uFF1A
\uFF08\u8FD9\u91CC\u5199\u8FD9\u7AE0\u8981\u53D1\u751F\u4EC0\u4E48\u3001\u5230\u54EA\u4E00\u5929\u3001\u8C01\u5728\u573A\uFF09
\u5148\u8BFB\u8D44\u6599\u5305\uFF0C${styleCue}\u3002\u5199\u5B8C\u628A\u65B0\u51FA\u73B0\u7684\u8BBE\u5B9A\u8BB0\u8FDB\u8BBE\u5B9A\u5E93\u3002`
              );
            },
            children: "\u5199\u65B0\u7684\u4E00\u7AE0\u2026"
          }
        )
      ] })
    ] })
  ] });
}

// src/client/StoryButton.tsx
var import_react9 = require("react");
var import_jsx_runtime14 = require("react/jsx-runtime");
var pane = { open: () => {
} };
function StoryButton({ sessionId, inputActions, useInput }) {
  const draft = (0, import_react9.useRef)("");
  draft.current = (typeof useInput === "function" ? useInput((input) => input.draft) : void 0) ?? "";
  (0, import_react9.useEffect)(() => {
    if (inputActions === void 0 || typeof inputActions.setDraft !== "function") return void 0;
    return registerComposer(sessionId, {
      setDraft: (text) => inputActions.setDraft(text),
      draft: () => draft.current
    });
  }, [sessionId, inputActions]);
  const [shown, setShown] = (0, import_react9.useState)(false);
  (0, import_react9.useEffect)(() => {
    let alive = true;
    const check = () => {
      void api.probe(sessionId).then((found) => {
        if (alive) setShown(found.novel);
      }).catch(() => void 0);
    };
    check();
    window.addEventListener("focus", check);
    return () => {
      alive = false;
      window.removeEventListener("focus", check);
    };
  }, [sessionId]);
  if (!shown) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
    "button",
    {
      type: "button",
      className: "np-composer-btn",
      "aria-label": "\u6545\u4E8B\u9762\u677F",
      title: "\u6545\u4E8B\u9762\u677F",
      onClick: () => pane.open(),
      children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(BookIcon, { size: 17 })
    }
  );
}

// src/client/styles.ts
var STYLE_ID = "dsh-novel-panel-styles";
var TOKENS = `
  --np-surface: var(--dsw-alias-bg-layer-3, #ffffff);
  --np-surface-2: var(--dsw-alias-bg-layer-2, color-mix(in srgb, var(--dsw-alias-label-primary, #172124) 3.5%, var(--np-surface)));
  --np-surface-3: var(--dsw-alias-bg-layer-1, color-mix(in srgb, var(--dsw-alias-label-primary, #172124) 7%, var(--np-surface)));
  --np-ink: var(--dsw-alias-label-primary, #172124);
  --np-ink-2: var(--dsw-alias-label-secondary, #4f5e64);
  --np-ink-3: var(--dsw-alias-label-tertiary, #86959b);
  --np-line: var(--dsw-alias-border-l1, rgba(17, 24, 39, 0.1));
  --np-line-2: var(--dsw-alias-border-l3, rgba(17, 24, 39, 0.18));
  --np-hover: var(--dsw-alias-interactive-bg-hover, rgba(17, 24, 39, 0.05));
  --np-accent: #1b6a73;
  --np-accent-soft: color-mix(in srgb, var(--np-accent) 13%, var(--np-surface));
  --np-on-accent: #ffffff;
  --np-ok: var(--dsw-alias-state-success-primary, #2f7a48);
  --np-ok-soft: color-mix(in srgb, var(--np-ok) 14%, var(--np-surface));
  --np-warn: #9a6312;
  --np-warn-soft: color-mix(in srgb, var(--np-warn) 15%, var(--np-surface));
  --np-bad: var(--dsw-alias-state-error-primary, #b03a30);
  --np-bad-soft: color-mix(in srgb, var(--np-bad) 14%, var(--np-surface));
  --np-serif: "Noto Serif SC", "Songti SC", "STSong", Georgia, serif;
  --np-sans: var(--dsw-font-family, "Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  --np-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  --np-r-sm: var(--dsw-radius-sm, 8px);
`;
var CSS = `
.np-root {${TOKENS}
  position: relative; height: 100%; min-height: 0; display: flex; flex-direction: column;
  background: var(--np-surface); color: var(--np-ink); font-family: var(--np-sans); font-size: 13px; line-height: 1.55;
  container-type: inline-size; container-name: np;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]):not(.light) .np-root {
    --np-accent: #5db0b9;
    --np-on-accent: #0c1a1c;
    --np-warn: #e0ad55;
  }
}
:root[data-theme="dark"] .np-root, .dark .np-root, [data-theme="dark"] .np-root {
  --np-accent: #5db0b9;
  --np-on-accent: #0c1a1c;
  --np-warn: #e0ad55;
}
.np-root *, .np-root *::before, .np-root *::after { box-sizing: border-box; }
.np-root button { font: inherit; color: inherit; cursor: pointer; }
.np-root button:focus-visible, .np-root input:focus-visible, .np-root select:focus-visible, .np-root textarea:focus-visible {
  outline: 2px solid var(--np-accent); outline-offset: 2px;
}

/* Header */
.np-head { flex: none; padding: 11px 14px 9px; border-bottom: 1px solid var(--np-line); display: grid; gap: 3px; }
.np-book { position: relative; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.np-chooser { display: inline-flex; flex: none; min-width: 0; max-width: 100%; }
.np-book-btn {
  display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0;
  font-family: var(--np-serif); font-size: 17px; font-weight: 700; line-height: 1.3;
  border: 1px solid transparent; border-radius: 6px; background: transparent; padding: 1px 6px; margin-left: -6px;
}
.np-book-btn:hover:not(:disabled), .np-book-btn[aria-expanded="true"] { border-color: var(--np-line-2); background: var(--np-surface-2); }
.np-root .np-book-btn { font-family: var(--np-serif); font-size: 17px; font-weight: 700; line-height: 1.3; }
.np-book-name { flex: none; max-width: 14em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np-bind { font-size: 12px; color: var(--np-ink-2); }
.np-via { font-size: 11px; color: var(--np-ink-3); }
.np-stat { font-size: 12px; color: var(--np-ink-3); word-break: break-word; }

/* Book chooser popover */
.np-popover {
  position: absolute; top: calc(100% + 4px); left: 0; right: 0; z-index: 30;
  background: var(--np-surface); border: 1px solid var(--np-line-2); border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .18); padding: 4px; display: grid; gap: 2px;
  max-height: min(360px, 65vh); overflow-y: auto; scrollbar-width: thin;
}
.np-pop-list { display: grid; gap: 2px; }
.np-pop-item {
  width: 100%; border: 0; background: transparent; border-radius: 6px; padding: 7px 8px; text-align: left;
  display: grid; gap: 2px;
}
.np-pop-item:hover { background: var(--np-hover); }
.np-pop-item.is-cur { background: var(--np-accent-soft); }
.np-pop-top { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.np-pop-check { width: 13px; flex: none; font-size: 12px; color: var(--np-accent); font-weight: 700; text-align: center; }
.np-pop-title { font-family: var(--np-serif); font-size: 14px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np-pop-genre { font-size: 11px; color: var(--np-ink-3); margin-left: auto; flex: none; }
.np-pop-meta { display: flex; justify-content: space-between; gap: 8px; padding-left: 19px; font-size: 11.5px; color: var(--np-ink-2); }
.np-pop-sep { height: 1px; background: var(--np-line); margin: 3px 4px; }
.np-pop-act {
  width: 100%; border: 0; background: transparent; border-radius: 6px; padding: 6px 10px; text-align: left;
  font-size: 12.5px; color: var(--np-ink);
}
.np-pop-act:hover { background: var(--np-hover); }
.np-stat code, .np-code { font-family: var(--np-mono); font-size: 11.5px; }
.np-sync { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; color: var(--np-ink-2); margin-top: 2px; }
.np-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--np-ok); }
.np-dot.is-busy { background: var(--np-accent); animation: np-pulse 1.1s ease-in-out infinite; }
.np-dot.is-warn { background: var(--np-warn); }
.np-dot.is-bad { background: var(--np-bad); }
.np-model-pick {
  margin-left: auto; max-width: 150px; min-width: 0; height: 22px; padding: 0 6px;
  border: 1px solid var(--np-line-2); border-radius: 5px; background: var(--np-surface); color: var(--np-ink-2); font-size: 11.5px;
}

/* Slider */
.np-slider { flex: none; padding: 7px 14px 5px; border-bottom: 1px solid var(--np-line); display: grid; gap: 2px; }
.np-sl-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; }
.np-sl-ttl { color: var(--np-ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np-follow { border: 1px solid var(--np-line-2); background: transparent; border-radius: 99px; font-size: 11px; padding: 1px 8px; color: var(--np-ink-2); flex: none; }
.np-follow.is-on { background: var(--np-accent-soft); border-color: var(--np-accent); color: var(--np-accent); }
.np-slider input[type="range"] { width: 100%; accent-color: var(--np-accent); margin: 2px 0; cursor: pointer; }

/* 4x2 Tabs */
.np-tabs { flex: none; display: grid; grid-template-columns: repeat(4, 1fr); border-bottom: 1px solid var(--np-line); background: var(--np-surface-2); }
.np-tabs button {
  border: 0; background: transparent; padding: 7px 3px 6px; font-size: 12.5px; color: var(--np-ink-2);
  border-bottom: 2px solid transparent; display: flex; align-items: center; justify-content: center; gap: 4px; white-space: nowrap;
}
.np-tabs button:hover { color: var(--np-ink); }
.np-tabs button[aria-selected="true"] { color: var(--np-accent); border-bottom-color: var(--np-accent); font-weight: 600; background: var(--np-surface); }
.np-cnt { font-size: 10px; background: var(--np-bad); color: var(--np-surface); border-radius: 99px; padding: 0 5px; line-height: 15px; font-weight: 600; }

/* Body & Footer */
.np-bodywrap { flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; }
.np-body { flex: 1; min-height: 0; overflow: auto; padding: 13px 14px 26px; display: grid; gap: 12px; align-content: start; scrollbar-width: thin; }
.np-foot { flex: none; border-top: 1px solid var(--np-line); padding: 9px 14px; display: flex; gap: 8px; background: var(--np-surface-2); }

/* Buttons & Links */
.np-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  border: 1px solid var(--np-line-2); background: var(--np-surface); border-radius: 6px; padding: 5px 11px; font-size: 12.5px; white-space: nowrap;
}
.np-btn:hover:not(:disabled) { border-color: var(--np-ink-3); background: var(--np-hover); }
.np-btn:disabled { opacity: .5; cursor: default; }
.np-btn.primary { background: var(--np-accent); border-color: var(--np-accent); color: var(--np-on-accent); }
.np-btn.primary:hover:not(:disabled) { opacity: .92; background: var(--np-accent); }
.np-btn.grow { flex: 1; min-width: 0; }
.np-btn.sm { padding: 2px 8px; font-size: 11.5px; }
.np-btn.ok { border-color: var(--np-ok); color: var(--np-ok); }
.np-btn.put { border-color: var(--np-accent); color: var(--np-accent); }
.np-btn.bad { border-color: var(--np-bad); color: var(--np-bad); }
.np-link { border: 0; background: none; padding: 0; color: var(--np-accent); font-size: 11.5px; text-decoration: underline; text-underline-offset: 2px; }
.np-link.del { color: var(--np-bad); }

/* Banners & Toast */
.np-banner { margin: 8px 14px 0; padding: 7px 10px; border-radius: 6px; font-size: 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.np-banner.is-err { background: var(--np-bad-soft); color: var(--np-bad); }
.np-banner.is-info { background: var(--np-surface-2); color: var(--np-ink-2); }
.np-toast {
  position: absolute; left: 14px; right: 14px; bottom: 10px; background: var(--np-ink); color: var(--np-surface);
  font-size: 12px; padding: 8px 12px; border-radius: 6px; z-index: 10; box-shadow: 0 4px 14px rgba(0,0,0,.18);
}

/* Common parts */
.np-blk { display: grid; gap: 6px; }
.np-lab { font-size: 11px; letter-spacing: .06em; color: var(--np-ink-3); }
.np-muted { color: var(--np-ink-3); font-size: 12.5px; margin: 0; }
.np-note { font-size: 12px; color: var(--np-ink-3); margin: 0; }
.np-cn { font: 500 11px/19px var(--np-mono); color: var(--np-ink-3); font-variant-numeric: tabular-nums; }
.np-src { font-size: 10.5px; border: 1px solid var(--np-line-2); color: var(--np-ink-3); border-radius: 4px; padding: 0 5px; line-height: 17px; white-space: nowrap; justify-self: end; }
.np-src.ai { border-color: var(--np-accent); color: var(--np-accent); }
.np-src.fresh { border-style: dashed; border-color: var(--np-accent); color: var(--np-accent); background: var(--np-accent-soft); }
.np-src.hand { border-color: var(--np-ink-2); color: var(--np-ink-2); }
.np-lock { font-size: 10.5px; background: var(--np-ink); color: var(--np-surface); border-radius: 3px; padding: 0 5px; line-height: 17px; flex: none; justify-self: end; white-space: nowrap; }
.np-st { font-size: 10.5px; border-radius: 4px; padding: 0 6px; line-height: 18px; white-space: nowrap; font-weight: 500; justify-self: end; }
.np-st.ok { background: var(--np-ok-soft); color: var(--np-ok); }
.np-st.warn { background: var(--np-warn-soft); color: var(--np-warn); }
.np-st.bad { background: var(--np-bad-soft); color: var(--np-bad); }
.np-st.mute { background: var(--np-surface-3); color: var(--np-ink-3); }
.np-svgbox svg { display: block; width: 100%; height: auto; }
.np-explain { background: var(--np-surface-2); border-radius: 8px; padding: 9px 11px; font-size: 12.5px; color: var(--np-ink-2); display: grid; gap: 4px; }
.np-explain b { color: var(--np-ink); font-weight: 500; }
.np-flag { border-radius: 6px; padding: 8px 10px; font-size: 12.5px; display: grid; gap: 4px; }
.np-flag.ok { background: var(--np-ok-soft); }
.np-flag.ok b { color: var(--np-ok); }

/* Home */
.np-strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(22px, 1fr)); gap: 3px; }
.np-strip button { border: 0; height: 18px; border-radius: 3px; background: var(--np-ok-soft); padding: 0; font: 500 9.5px/18px var(--np-mono); color: var(--np-ok); }
.np-strip button.warn { background: var(--np-warn-soft); color: var(--np-warn); }
.np-strip button.analyzing { background: var(--np-accent-soft); color: var(--np-accent); }
.np-strip button.bad { background: var(--np-bad-soft); color: var(--np-bad); }
.np-strip button.later { background: var(--np-surface-3); color: var(--np-ink-3); }
.np-strip button.cur { outline: 2px solid var(--np-accent); outline-offset: 1px; }
.np-prog { display: flex; justify-content: space-between; font-size: 12px; color: var(--np-ink-2); gap: 8px; flex-wrap: wrap; }
.np-story { font-family: var(--np-serif); font-size: 14px; line-height: 1.8; margin: 0; color: var(--np-ink); }
.np-who3 { display: grid; gap: 4px; }
.np-who3 div { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 8px; font-size: 13px; }
.np-who3 b { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np-who3 span { color: var(--np-ink-2); }
.np-track svg { display: block; width: 100%; height: auto; }
.np-mini { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }
.np-mini > div { background: var(--np-surface-2); border-radius: 8px; padding: 8px 10px; display: grid; gap: 2px; font-size: 12.5px; min-width: 0; }
.np-mini .big { font: 600 15px var(--np-mono); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.np-decide { display: grid; gap: 6px; }
.np-dec { border: 1px solid var(--np-line); border-radius: 8px; padding: 9px 10px; display: grid; gap: 4px; }
.np-dec .h { font-size: 13px; font-weight: 500; }
.np-dec .d { font-size: 12px; color: var(--np-ink-2); }
.np-dec .a { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.np-dec .src2 { font-size: 10.5px; color: var(--np-ink-3); margin-left: auto; }

/* People */
.np-pchips { display: flex; flex-wrap: wrap; gap: 6px; }
.np-pchip { border: 1px solid var(--np-line-2); background: var(--np-surface); border-radius: 99px; padding: 2px 11px; font-size: 12.5px; }
.np-pchip.on { background: var(--np-accent); border-color: var(--np-accent); color: var(--np-on-accent); }
.np-pchip.add { border-style: dashed; color: var(--np-ink-3); }
.np-phead { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.np-phead h4 { margin: 0; font-family: var(--np-serif); font-size: 17px; }
.np-phead .meta { font-size: 12px; color: var(--np-ink-2); }
.np-phead .grow { flex: 1; }
.np-sect { display: grid; gap: 0; }
.np-sect-h { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 4px; }
.np-kv { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 8px; font-size: 13px; align-items: baseline; padding: 5px 0; border-top: 1px solid var(--np-line); }
.np-kv .k { color: var(--np-ink-3); font-size: 12px; }
.np-pf { display: grid; grid-template-columns: 60px minmax(0, 1fr); gap: 4px 8px; font-size: 12px; color: var(--np-ink-3); align-items: start; padding: 5px 0; border-top: 1px solid var(--np-line); }
.np-pf textarea { font: inherit; font-size: 13px; border: 1px solid var(--np-line-2); border-radius: 5px; padding: 4px 6px; background: var(--np-surface); color: var(--np-ink); resize: vertical; width: 100%; }
.np-pf .lk { grid-column: 2; font-size: 11.5px; display: flex; gap: 4px; align-items: center; color: var(--np-ink-2); }
.np-attr { border-top: 1px solid var(--np-line); }
.np-arow { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 8px; width: 100%; text-align: left; border: 0; background: none; padding: 5px 0; font-size: 13px; align-items: baseline; }
.np-arow:hover { background: var(--np-surface-2); }
.np-arow .k { color: var(--np-ink-3); font-size: 12px; }
.np-arow .ac { font-size: 11px; color: var(--np-ink-3); white-space: nowrap; }
.np-ahist { list-style: none; margin: 0 0 6px 8px; padding: 2px 0 2px 10px; border-left: 2px solid var(--np-line-2); display: grid; gap: 3px; }
.np-ahist li { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: 6px; font-size: 12.5px; align-items: baseline; }
.np-ahist small { color: var(--np-ink-3); }
.np-evs { list-style: none; margin: 0; padding: 0; display: grid; }
.np-evs li { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto auto; gap: 6px; align-items: baseline; font-size: 13px; padding: 5px 0; border-top: 1px solid var(--np-line); }
.np-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; border: 1px dashed var(--np-line-2); border-radius: 8px; padding: 10px; margin-top: 6px; }
.np-form label { display: grid; gap: 2px; font-size: 11px; color: var(--np-ink-3); min-width: 0; }
.np-form .full { grid-column: 1 / -1; }
.np-form input, .np-form select { font: inherit; font-size: 12.5px; border: 1px solid var(--np-line-2); border-radius: 5px; padding: 3px 6px; background: var(--np-surface); color: var(--np-ink); min-width: 0; width: 100%; }
.np-form .act { grid-column: 1 / -1; display: flex; gap: 6px; justify-content: flex-end; }

/* Relations */
.np-rg text { font-family: var(--np-sans); }
.np-rg .edge { stroke: var(--np-line-2); stroke-width: 1.6; fill: none; }
.np-rg .edge.past { stroke-dasharray: 4 4; }
.np-rg .edge.sel { stroke: var(--np-accent); stroke-width: 2.8; }
.np-rg .hit { stroke: transparent; stroke-width: 18; fill: none; pointer-events: stroke; cursor: pointer; }
.np-rg .elab { cursor: pointer; }
.np-rg .el1 { font-size: 11.5px; font-weight: 600; fill: var(--np-ink); text-anchor: middle; paint-order: stroke; stroke: var(--np-surface); stroke-width: 5px; stroke-linejoin: round; }
.np-rg .el2 { font-size: 10.5px; fill: var(--np-ink-2); text-anchor: middle; paint-order: stroke; stroke: var(--np-surface); stroke-width: 5px; stroke-linejoin: round; }
.np-rg .elab.sel .el1, .np-rg .elab.sel .el2 { fill: var(--np-accent); }
.np-rg .node rect { fill: var(--np-surface); stroke: var(--np-ink-2); stroke-width: 1.3; }
.np-rg .node.main rect { fill: var(--np-accent-soft); stroke: var(--np-accent); }
.np-rg .node.ghost rect { stroke-dasharray: 4 3; stroke: var(--np-ink-3); fill: var(--np-surface-2); }
.np-rg .node text { font-size: 12.5px; fill: var(--np-ink); text-anchor: middle; font-weight: 500; }
.np-rg .node.ghost text { fill: var(--np-ink-3); }
.np-rdet { border: 1px solid var(--np-accent); border-radius: 8px; padding: 10px 12px; display: grid; gap: 8px; }
.np-rdet h4 { margin: 0; font-family: var(--np-serif); font-size: 15px; }
.np-lnow { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 8px; font-size: 13px; padding: 5px 0; border-top: 1px solid var(--np-line); align-items: baseline; }
.np-lnow .ac { font-size: 11px; color: var(--np-ink-3); }
.np-ll { font-size: 11px; border-radius: 4px; padding: 0 6px; line-height: 18px; white-space: nowrap; justify-self: start; }
.np-ll.soc { background: var(--np-surface-3); color: var(--np-ink); }
.np-ll.emo { background: var(--np-accent-soft); color: var(--np-accent); }
.np-hist { list-style: none; margin: 0; padding: 0; display: grid; gap: 0; }
.np-hist li { display: grid; grid-template-columns: 44px auto minmax(0, 1fr) auto; gap: 6px; align-items: baseline; font-size: 13px; border-top: 1px solid var(--np-line); padding: 6px 0; }
.np-hist .why { grid-column: 3 / 5; font-size: 12px; color: var(--np-ink-3); display: flex; gap: 8px; flex-wrap: wrap; align-items: baseline; }
.np-hist input { font: inherit; font-size: 13px; border: 1px solid var(--np-line-2); border-radius: 5px; padding: 2px 6px; background: var(--np-surface); color: var(--np-ink); width: 100%; }
.np-chg b { font-weight: 500; }
.np-chg s { color: var(--np-ink-3); text-decoration: none; }
.np-cbtn { border: 0; background: var(--np-surface-3); border-radius: 4px; padding: 0 4px; font: 500 11px/19px var(--np-mono); color: var(--np-ink-2); justify-self: start; }
.np-cbtn:hover { background: var(--np-accent-soft); color: var(--np-accent); }

/* Outline, Timeline, Milestones, Style, Issues */
.np-olist { list-style: none; margin: 0; padding: 0; display: grid; }
.np-olist li { border-top: 1px solid var(--np-line); }
.np-olist .orow { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto auto; gap: 6px; align-items: center; width: 100%; text-align: left; border: 0; background: none; padding: 6px 2px; font-size: 13px; }
.np-olist .orow:hover { background: var(--np-surface-2); }
.np-olist li.sel .orow { background: var(--np-accent-soft); }
.np-olist .wc { font: 11px var(--np-mono); color: var(--np-ink-3); font-variant-numeric: tabular-nums; }
.np-pv { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; padding: 8px 2px 10px; }
.np-pv div { font-size: 12.5px; background: var(--np-surface-2); border-radius: 6px; padding: 8px; }
.np-pv-dev { margin: 0 2px 10px; padding: 6px 8px; border-radius: 6px; background: var(--np-warn-soft); color: var(--np-warn); font-size: 12px; }
.np-tl { list-style: none; margin: 0; padding: 0; display: grid; }
.np-tl li { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 8px; padding: 6px 2px; border-top: 1px solid var(--np-line); font-size: 13px; align-items: baseline; }
.np-tl li.later { color: var(--np-ink-3); }
.np-tl li.now { background: var(--np-accent-soft); }
.np-tl .d { font-size: 12px; color: var(--np-ink-3); }
.np-srow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; padding: 6px 0; border-top: 1px solid var(--np-line); font-size: 13px; align-items: baseline; }
.np-srow .v { font-size: 12px; color: var(--np-ink-2); }
.np-ms { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 8px; padding: 6px 0; border-top: 1px solid var(--np-line); font-size: 13px; align-items: baseline; }
.np-ms .v { font-size: 12px; color: var(--np-ink-3); grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.np-q { border: 1px dashed var(--np-accent); border-radius: 8px; padding: 10px; display: grid; gap: 6px; }
.np-q .k { font-size: 11px; color: var(--np-ink-3); }
.np-q .t { font-size: 13px; }
.np-q .a { display: flex; gap: 6px; flex-wrap: wrap; }
.np-q input { font: inherit; font-size: 13px; border: 1px solid var(--np-line-2); border-radius: 5px; padding: 3px 6px; background: var(--np-surface); color: var(--np-ink); width: 100%; }
.np-done { font-size: 12.5px; color: var(--np-ink-2); display: grid; gap: 4px; margin: 0; padding-left: 1.1em; }

/* Unbound screen */
.np-bind-wrap { padding: 18px 16px 26px; display: grid; gap: 14px; align-content: start; overflow: auto; flex: 1; }
.np-bind-head h3 { margin: 0 0 4px; font-family: var(--np-serif); font-size: 17px; }
.np-bound-list { display: grid; gap: 6px; }
.np-bound-card {
  width: 100%; text-align: left; border: 1px solid var(--np-line-2); border-radius: 8px;
  padding: 9px 11px; background: var(--np-surface-2); display: grid; gap: 3px;
}
.np-bound-card:hover:not(:disabled) { border-color: var(--np-accent); background: var(--np-accent-soft); }
.np-bound-card:disabled { opacity: .6; cursor: default; }
.np-bound-top { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.np-bound-title { font-family: var(--np-serif); font-size: 14.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np-bound-go { font-size: 11.5px; color: var(--np-accent); flex: none; }
.np-bound-meta { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; color: var(--np-ink-2); }
.np-bind-foot { padding-top: 2px; display: flex; }
.np-cand { border: 1px solid var(--np-line-2); border-radius: 8px; padding: 11px 12px; display: grid; gap: 6px; background: var(--np-surface-2); }
.np-cand-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.np-cand-top h4 { margin: 0; font-family: var(--np-serif); font-size: 15px; }
.np-cand-meta { font-size: 12px; color: var(--np-ink-2); display: grid; gap: 3px; }
.np-cand-files { font-family: var(--np-mono); font-size: 11px; color: var(--np-ink-3); word-break: break-all; }

/* Folder browser */
.np-fb { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.np-fb-top { flex: none; padding: 11px 14px 9px; border-bottom: 1px solid var(--np-line); display: grid; gap: 7px; background: var(--np-surface-2); }
.np-fb-hint { margin: 0; font-size: 12px; color: var(--np-ink-2); line-height: 1.5; }
.np-fb-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.np-fb-crumb { display: flex; align-items: center; flex-wrap: wrap; gap: 1px; font-family: var(--np-mono); font-size: 11.5px; line-height: 1.5; }
.np-fb-seg-wrap { display: inline-flex; align-items: center; max-width: 100%; }
.np-fb-sep { color: var(--np-ink-3); padding: 0 1px; }
.np-fb-seg {
  border: 0; background: transparent; padding: 1px 4px; border-radius: 4px; color: var(--np-accent);
  font-family: var(--np-mono); font-size: 11.5px; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.np-fb-seg:hover:not(:disabled) { background: var(--np-hover); text-decoration: underline; text-underline-offset: 2px; }
.np-fb-seg.is-cur { color: var(--np-ink); font-weight: 600; cursor: default; }
.np-fb-list {
  flex: 1; min-height: 0; overflow: auto; padding: 8px 14px 16px; display: grid; gap: 3px; align-content: start;
  scrollbar-width: thin;
}
.np-fb-row {
  width: 100%; border: 1px solid transparent; background: transparent; border-radius: 6px; padding: 6px 8px;
  display: flex; align-items: center; gap: 7px; text-align: left; font-size: 13px; color: var(--np-ink); min-width: 0;
}
.np-fb-row svg { flex: none; color: var(--np-ink-3); }
.np-fb-row:hover:not(:disabled) { background: var(--np-hover); border-color: var(--np-line); }
.np-fb-row.is-emph { background: var(--np-surface-2); border-color: var(--np-line); font-weight: 500; }
.np-fb-row.is-emph svg { color: var(--np-accent); }
.np-fb-row.is-emph:hover:not(:disabled) { background: var(--np-accent-soft); border-color: var(--np-accent); }
.np-fb-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.np-fb-badges { display: inline-flex; align-items: center; gap: 4px; flex: none; }
.np-fb-badge { font-size: 10.5px; border-radius: 4px; padding: 0 5px; line-height: 17px; white-space: nowrap; font-weight: 500; }
.np-fb-badge.chap { background: var(--np-accent-soft); color: var(--np-accent); }
.np-fb-badge.book { background: var(--np-ok-soft); color: var(--np-ok); }
.np-fb-foot {
  flex: none; border-top: 1px solid var(--np-line); padding: 9px 14px; display: flex; gap: 8px; background: var(--np-surface-2);
}

/* Composer button beside input */
.np-composer-btn {
  position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0;
  border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary, #7b8191); cursor: pointer;
}
.np-composer-btn:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(17, 24, 39, 0.05)); color: var(--dsw-alias-label-primary, #1a1d24); }
.np-composer-btn:focus-visible { outline: none; box-shadow: 0 0 0 2px color-mix(in srgb, #1b6a73 45%, transparent); }

@keyframes np-pulse { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .np-root * { animation: none !important; transition: none !important; } }
`;
function ensureStyles() {
  if (typeof document === "undefined") return;
  const existing = document.getElementById(STYLE_ID);
  if (existing !== null) {
    if (existing.textContent !== CSS) existing.textContent = CSS;
    return;
  }
  const element = document.createElement("style");
  element.id = STYLE_ID;
  element.textContent = CSS;
  document.head.appendChild(element);
}

// src/client/index.tsx
var import_jsx_runtime15 = require("react/jsx-runtime");
var TAB_KIND = "novel-panel";
var TAB_ID = "dsh-novel-panel:story";
var inject = [];
function report(step, error) {
  try {
    console.warn(`[dsh-novel-panel] ${step} failed; that part stays off.`, error);
  } catch {
  }
  return () => {
  };
}
function apply(ctx) {
  try {
    ensureStyles();
  } catch (error) {
    report("stylesheet", error);
  }
  ctx.inject(["slots", "sidebarRightTabs", "sidebarRight"], (inner) => {
    const slots = inner.slots;
    const tabs = inner.get("sidebarRightTabs");
    const right = inner.get("sidebarRight");
    if (slots === void 0 || tabs === void 0) return;
    pane.open = () => {
      try {
        right?.openTab?.(TAB_KIND, { revealIfOpened: true });
      } catch (error) {
        report("open the tab", error);
      }
    };
    inner.effect(() => {
      let disposeType;
      let disposeBody;
      try {
        disposeType = tabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          keepMounted: true,
          priority: "extension",
          title: () => "\u6545\u4E8B",
          guide: [
            {
              id: TAB_KIND,
              order: 65,
              title: () => "\u6545\u4E8B",
              description: () => "\u5C0F\u8BF4\u8FDB\u5EA6\uFF1A\u4EBA\u7269\u3001\u5173\u7CFB\u3001\u65F6\u95F4\u7EBF\u3001\u4F0F\u7B14\u548C\u8981\u4F60\u62CD\u677F\u7684\u4E8B",
              icon: (props) => /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(BookIcon, { size: props.size ?? 16 })
            }
          ]
        });
        disposeBody = slots.inject(
          "sidebar.right.pane.tab",
          () => slots.register(
            { name: "sidebar.right.pane.tab", key: TAB_ID, inject: (sessionId) => ({ sessionId }) },
            (props) => /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Panel, { sessionId: props.sessionId })
          )
        );
      } catch (error) {
        disposeBody?.();
        disposeType?.();
        return report("right sidebar tab", error);
      }
      return () => {
        pane.open = () => {
        };
        try {
          disposeBody?.();
        } finally {
          disposeType?.();
        }
      };
    }, "dsh-novel-panel: right tab");
  });
  ctx.inject(["slots"], (inner) => {
    const slots = inner.slots;
    if (slots === void 0) return;
    inner.effect(() => {
      try {
        return slots.inject("conversation.input.right", () => {
          try {
            return slots.register(
              { name: "conversation.input.right", id: "dsh-novel-panel", order: 45, inject: (sessionId) => ({ boundSessionId: sessionId }) },
              (props) => {
                const sessionId = props.boundSessionId ?? props.sessionId;
                return sessionId !== void 0 && sessionId !== "" ? /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(StoryButton, { sessionId, inputActions: props.inputActions, useInput: props.useInput }, sessionId) : null;
              }
            );
          } catch (error) {
            return report("composer button registration", error);
          }
        });
      } catch (error) {
        return report("composer button", error);
      }
    }, "dsh-novel-panel: composer button");
  });
}

		return module.exports;
	}
});

