/**
 * Self-contained stylesheet for the novel panel (`np-` prefix), following DSH's
 * design tokens (`--dsw-*`) with fallbacks so light and dark themes match DSH.
 * @module dsh-novel-panel/client/styles
 */

const STYLE_ID = 'dsh-novel-panel-styles'

const TOKENS = `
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
`

export const CSS = `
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
`

export function ensureStyles(): void {
  if (typeof document === 'undefined') return
  const existing = document.getElementById(STYLE_ID)
  if (existing !== null) {
    if (existing.textContent !== CSS) existing.textContent = CSS
    return
  }
  const element = document.createElement('style')
  element.id = STYLE_ID
  element.textContent = CSS
  document.head.appendChild(element)
}
