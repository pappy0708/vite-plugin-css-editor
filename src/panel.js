/**
 * CSS Editor Panel
 * Cmd+Shift+L で起動するCSS値ライブ編集パネル
 * dev時のみ動作
 */

/* ===== スタイル注入 ===== */
const PANEL_CSS = `
.css-ed {
  position: fixed;
  top: 10px;
  right: 10px;
  z-index: 2147483647;
  width: min(420px, calc(100vw - 20px));
  max-height: 80vh;
  background: #1e1e2e;
  color: #cdd6f4;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0,0,0,.5);
  font: 13px/1.5 "SF Mono", "Consolas", monospace;
  display: none;
  flex-direction: column;
  overflow: hidden;
  resize: both;
}
.css-ed.is-open { display: flex; }
.css-ed__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #313244;
  cursor: move;
  user-select: none;
}
.css-ed__title { font-weight: 700; font-size: 13px; }
.css-ed__pos-btns { display: flex; gap: 2px; margin-left: auto; }
.css-ed__pos-btn {
  background: none; border: none; color: #6c7086; cursor: pointer;
  font-size: 11px; padding: 2px 4px; border-radius: 3px; line-height: 1;
}
.css-ed__pos-btn:hover { color: #cdd6f4; background: #45475a; }
.css-ed__close {
  background: none; border: none; color: #cdd6f4;
  font-size: 18px; cursor: pointer; padding: 0 4px; margin-left: 4px;
}
.css-ed__toolbar {
  display: flex; gap: 8px; align-items: center;
  padding: 8px 12px; border-bottom: 1px solid #45475a;
}
.css-ed__btn {
  padding: 4px 10px; border-radius: 4px; border: 1px solid #585b70;
  background: #313244; color: #cdd6f4; cursor: pointer; font-size: 12px;
}
.css-ed__btn:hover { background: #45475a; }
.css-ed__btn--active { background: #89b4fa; color: #1e1e2e; border-color: #89b4fa; }
.css-ed__btn--save { background: #a6e3a1; color: #1e1e2e; border-color: #a6e3a1; font-weight: 700; }
.css-ed__btn--save:hover { background: #94e2d5; }
.css-ed__mode {
  margin-left: auto; font-size: 11px; color: #a6adc8;
}
.css-ed__selector {
  padding: 6px 12px; background: #181825; font-size: 12px;
  color: #89b4fa; border-bottom: 1px solid #45475a;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.css-ed__props {
  overflow-y: auto; flex: 1; max-height: 50vh;
}
.css-ed__row {
  display: grid; grid-template-columns: 130px 1fr auto 20px;
  gap: 4px; align-items: center;
  padding: 4px 12px; border-bottom: 1px solid #313244;
}
.css-ed__row:hover { background: #313244; }
.css-ed__row--changed { background: #2a2a3a; }
.css-ed__prop-name {
  font-size: 11px; color: #94e2d5;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.css-ed__input {
  width: 100%; padding: 2px 6px; border-radius: 3px;
  border: 1px solid #585b70; background: #181825; color: #cdd6f4;
  font: 12px "SF Mono", "Consolas", monospace;
}
.css-ed__input:focus { border-color: #89b4fa; outline: none; }
.css-ed__unit { font-size: 10px; color: #6c7086; white-space: nowrap; }
.css-ed__del {
  background: none; border: none; color: #585b70; cursor: pointer;
  font-size: 14px; padding: 0; line-height: 1; width: 20px; text-align: center;
}
.css-ed__del:hover { color: #f38ba8; }
.css-ed__modifier-row {
  display: flex; gap: 4px; align-items: center;
  padding: 4px 12px; background: #1e1e2e; border-bottom: 1px solid #45475a;
}
.css-ed__modifier-input {
  flex: 1; padding: 3px 8px; border-radius: 3px;
  border: 1px solid #585b70; background: #313244; color: #cdd6f4;
  font: 12px "SF Mono", "Consolas", monospace;
}
.css-ed__modifier-input:focus { border-color: #89b4fa; outline: none; }
.css-ed__modifier-input::placeholder { color: #6c7086; }
.css-ed__btn-add-mod { white-space: nowrap; }
.css-ed.is-minimized .css-ed__toolbar,
.css-ed.is-minimized .css-ed__selector-input-row,
.css-ed.is-minimized .css-ed__pick-hint,
.css-ed.is-minimized .css-ed__breadcrumb,
.css-ed.is-minimized .css-ed__selector,
.css-ed.is-minimized .css-ed__modifier-row,
.css-ed.is-minimized .css-ed__props,
.css-ed.is-minimized .css-ed__footer { display: none !important; }
.css-ed.is-minimized { width: auto !important; max-height: none !important; resize: none; }
.css-ed.is-minimized .css-ed__header { cursor: pointer; }
.css-ed.is-docked {
  position: fixed !important;
  bottom: 0 !important;
  top: auto !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  max-height: 45vh;
  border-radius: 8px 8px 0 0;
  resize: vertical;
}
.css-ed.is-docked .css-ed__header { cursor: default; }
.css-ed__footer {
  padding: 8px 12px; border-top: 1px solid #45475a;
  display: flex; justify-content: space-between; align-items: center;
}
.css-ed__status { font-size: 11px; color: #a6adc8; }
.css-ed__picking * { cursor: crosshair !important; }
.css-ed__overlay {
  position: fixed; pointer-events: none; z-index: 999998;
  border: 2px solid #89b4fa;
  background: rgba(137, 180, 250, .12);
  transition: all 60ms ease-out;
}
.css-ed__overlay-label {
  position: fixed; pointer-events: none; z-index: 999998;
  padding: 3px 8px; border-radius: 3px;
  background: #89b4fa; color: #1e1e2e;
  font: 11px/1.3 "SF Mono", "Consolas", monospace;
  white-space: nowrap;
  transition: all 60ms ease-out;
}
.css-ed__overlay-size {
  position: fixed; pointer-events: none; z-index: 999998;
  padding: 2px 6px; border-radius: 3px;
  background: rgba(30,30,46,.85); color: #a6adc8;
  font: 10px/1.3 "SF Mono", "Consolas", monospace;
  white-space: nowrap;
}
.css-ed__breadcrumb {
  display: flex; gap: 2px; align-items: center;
  padding: 4px 12px; background: #181825;
  border-bottom: 1px solid #45475a;
  font-size: 11px; overflow-x: auto;
  white-space: nowrap;
}
.css-ed__breadcrumb-item {
  padding: 1px 5px; border-radius: 3px; cursor: pointer;
  color: #6c7086; background: none; border: none;
  font: 11px "SF Mono", "Consolas", monospace;
}
.css-ed__breadcrumb-item:hover { color: #cdd6f4; background: #313244; }
.css-ed__breadcrumb-item--active { color: #89b4fa; background: #313244; }
.css-ed__breadcrumb-sep { color: #45475a; }
.css-ed__pick-hint {
  padding: 4px 12px; font-size: 10px; color: #6c7086;
  background: #181825; border-bottom: 1px solid #313244;
}
.css-ed__selector-input-row {
  display: flex; gap: 4px; align-items: center;
  padding: 6px 12px; background: #181825; border-bottom: 1px solid #45475a;
}
.css-ed__selector-input {
  flex: 1; padding: 3px 8px; border-radius: 3px;
  border: 1px solid #585b70; background: #313244; color: #cdd6f4;
  font: 12px "SF Mono", "Consolas", monospace;
}
.css-ed__selector-input:focus { border-color: #89b4fa; outline: none; }
.css-ed__selector-input::placeholder { color: #6c7086; }
.css-ed__btn--small {
  padding: 3px 6px; font-size: 10px; white-space: nowrap;
}
.css-ed__btn--$0 { background: #f38ba8; color: #1e1e2e; border-color: #f38ba8; font-weight: 700; }
.css-ed__btn--$0:hover { background: #eba0ac; }
`;

/* ===== パネル構築 ===== */
function createPanel() {
  // 古いパネルを削除（HMR対応）
  document.querySelectorAll(".css-ed").forEach(el => el.remove());
  document.querySelectorAll(".css-ed__overlay, .css-ed__overlay-label, .css-ed__overlay-size").forEach(el => el.remove());
  document.querySelectorAll("style").forEach(s => { if (s.textContent.includes(".css-ed")) s.remove(); });

  // スタイル注入
  const style = document.createElement("style");
  style.textContent = PANEL_CSS;
  document.head.appendChild(style);

  const panel = document.createElement("div");
  panel.className = "css-ed";
  panel.innerHTML = `
    <div class="css-ed__header">
      <span class="css-ed__title">CSS Editor</span>
      <span class="css-ed__pos-btns">
        <button class="css-ed__pos-btn" data-pos="left" title="左上へ">◀</button>
        <button class="css-ed__pos-btn" data-pos="right" title="右上へ">▶</button>
        <button class="css-ed__pos-btn" data-pos="bottom" title="右下へ">▼</button>
        <button class="css-ed__pos-btn css-ed__btn-dock" title="下部に固定">⇩</button>
        <button class="css-ed__pos-btn css-ed__btn-popout" title="別ウィンドウ（最前面）">↗</button>
        <button class="css-ed__pos-btn css-ed__btn-minimize" title="最小化">_</button>
      </span>
      <button class="css-ed__close">&times;</button>
    </div>
    <div class="css-ed__toolbar">
      <button class="css-ed__btn css-ed__btn-pick">要素を選択</button>
      <button class="css-ed__btn css-ed__btn--small css-ed__btn--$0 css-ed__btn-dollar0" title="DevToolsで選択中の要素を取得（コンソールで$0）">$0</button>
      <span class="css-ed__mode"></span>
    </div>
    <div class="css-ed__selector-input-row">
      <input class="css-ed__selector-input" type="text" placeholder=".class-name で検索 / Enter確定">
      <button class="css-ed__btn css-ed__btn--small css-ed__btn-query">検索</button>
    </div>
    <div class="css-ed__pick-hint" style="display:none"></div>
    <div class="css-ed__breadcrumb" style="display:none"></div>
    <div class="css-ed__selector">要素を選択してください</div>
    <div class="css-ed__modifier-row" style="display:none">
      <input class="css-ed__modifier-input" type="text" placeholder="modifier名（例: large）">
      <button class="css-ed__btn css-ed__btn--small css-ed__btn-add-mod">--modifier 追加</button>
    </div>
    <div class="css-ed__props"></div>
    <div class="css-ed__footer">
      <span class="css-ed__status"></span>
      <button class="css-ed__btn css-ed__btn--save css-ed__btn-save" style="display:none">変更を保存</button>
    </div>
  `;
  document.body.appendChild(panel);
  return panel;
}

/* ===== セレクタ特定 ===== */
function getBestSelector(el) {
  // 有効なクラス名を全て返す
  const classes = [];
  for (const cls of el.classList) {
    if (/^[a-z]/.test(cls) && !cls.startsWith("js-") && !cls.startsWith("css-ed")) {
      classes.push(`.${cls}`);
    }
  }
  if (classes.length > 0) return classes.join("  ");
  if (el.id) return `#${el.id}`;
  return el.tagName.toLowerCase();
}

// セレクタ表示から最初のクラスだけ取得（パンくず用）
function getFirstSelector(el) {
  for (const cls of el.classList) {
    if (/^[a-z]/.test(cls) && !cls.startsWith("js-") && !cls.startsWith("css-ed")) {
      return `.${cls}`;
    }
  }
  if (el.id) return `#${el.id}`;
  return el.tagName.toLowerCase();
}

/* ===== SCSSルール取得（サーバーAPI経由） ===== */
async function getMatchingRules(el) {
  // 要素とその祖先のクラスからセレクタ候補を収集
  const selectors = new Set();
  for (const cls of el.classList) {
    if (/^[a-z]/.test(cls) && !cls.startsWith("js-") && !cls.startsWith("css-ed")) {
      selectors.add(`.${cls}`);
    }
  }
  // タグ付きセレクタも追加（例: .p-numbers img）
  const tag = el.tagName.toLowerCase();
  if (selectors.size === 0 && tag !== "div" && tag !== "span") {
    // 親のクラス + タグ名でもチェック
    const parent = el.parentElement;
    if (parent) {
      for (const cls of parent.classList) {
        if (/^[a-z]/.test(cls) && !cls.startsWith("js-") && !cls.startsWith("css-ed")) {
          selectors.add(`.${cls} ${tag}`);
        }
      }
    }
  }
  if (selectors.size === 0) return [];

  try {
    const res = await fetch("http://localhost:5173/__css-editor/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectors: [...selectors] }),
    });
    const data = await res.json();
    return data.rules || [];
  } catch (e) {
    console.error("[CSS Editor] API error:", e);
    return [];
  }
}

/* ===== calc パース ===== */
function parseCalc(value) {
  // calc(X * var(--to-rem)) のパターンを全て抽出
  const pattern = /calc\(\s*(-?\d+(?:\.\d+)?)\s*\*\s*var\(--to-rem\)\s*\)/g;
  const numbers = [];
  let m;
  while ((m = pattern.exec(value)) !== null) numbers.push(m[1]);

  if (numbers.length === 1 && value.trim().startsWith("calc(")) {
    // 単一calc値
    return { isCalc: true, multi: false, number: numbers[0] };
  }
  if (numbers.length >= 2) {
    // 複数calc値（padding: calc(...) calc(...) 等）
    return { isCalc: true, multi: true, numbers };
  }
  return { isCalc: false, full: value };
}

// 複数calc値を数値配列から再構築
function buildMultiCalc(numbers) {
  return numbers.map(n => `calc(${n} * var(--to-rem))`).join(" ");
}

/* ===== メインロジック ===== */
function initCssEditor() {
  const panel = createPanel();
  const propsContainer = panel.querySelector(".css-ed__props");
  const selectorDisplay = panel.querySelector(".css-ed__selector");
  const modeDisplay = panel.querySelector(".css-ed__mode");
  const statusDisplay = panel.querySelector(".css-ed__status");
  const saveBtn = panel.querySelector(".css-ed__btn-save");
  const pickBtn = panel.querySelector(".css-ed__btn-pick");
  const closeBtn = panel.querySelector(".css-ed__close");
  const dollar0Btn = panel.querySelector(".css-ed__btn-dollar0");
  const selectorInput = panel.querySelector(".css-ed__selector-input");
  const queryBtn = panel.querySelector(".css-ed__btn-query");
  // 位置プリセットボタン
  panel.querySelectorAll(".css-ed__pos-btn:not(.css-ed__btn-minimize):not(.css-ed__btn-popout)").forEach(btn => {
    btn.addEventListener("click", () => movePanelPreset(btn.dataset.pos));
  });

  // 最小化トグル
  const minimizeBtn = panel.querySelector(".css-ed__btn-minimize");
  minimizeBtn.addEventListener("click", () => {
    panel.classList.toggle("is-minimized");
    minimizeBtn.textContent = panel.classList.contains("is-minimized") ? "□" : "_";
  });

  // Document Picture-in-Picture（常に最前面）
  let pipWindow = null;

  async function openPiP() {
    if (pipWindow) { pipWindow.focus(); return; }
    if (!("documentPictureInPicture" in window)) {
      // PiP非対応の場合はインラインで開く
      panel.classList.add("is-open");
      return;
    }
    try {
      pipWindow = await documentPictureInPicture.requestWindow({
        width: 450,
        height: 700,
      });
      const style = pipWindow.document.createElement("style");
      style.textContent = PANEL_CSS + `
        html, body { margin: 0; background: #1e1e2e; height: 100%; overflow: hidden; }
        .css-ed { position: static !important; display: flex !important; width: 100% !important;
          max-height: none !important; height: 100vh; border-radius: 0; box-shadow: none; resize: none; }
        .css-ed__pos-btns { display: none !important; }
        .css-ed__header { cursor: default; }
        .css-ed__props { max-height: none !important; flex: 1; }
        .css-ed__responsive-bar {
          display: flex; gap: 4px; padding: 4px 8px; background: #181825;
          border-bottom: 1px solid #45475a; flex-wrap: wrap;
        }
        .css-ed__responsive-btn {
          padding: 2px 8px; border-radius: 3px; border: 1px solid #585b70;
          background: #313244; color: #cdd6f4; cursor: pointer; font-size: 10px;
        }
        .css-ed__responsive-btn:hover { background: #45475a; }
        .css-ed__responsive-btn--active { background: #89b4fa; color: #1e1e2e; border-color: #89b4fa; }
      `;
      pipWindow.document.head.appendChild(style);

      // レスポンシブプリセットバーを追加
      const responsiveBar = pipWindow.document.createElement("div");
      responsiveBar.className = "css-ed__responsive-bar";
      const presets = [
        { label: "PC", w: null },
        { label: "SP 390", w: 390 },
        { label: "SP 375", w: 375 },
        { label: "SP 320", w: 320 },
        { label: "Tablet", w: 768 },
      ];
      presets.forEach(p => {
        const btn = pipWindow.document.createElement("button");
        btn.className = "css-ed__responsive-btn";
        btn.textContent = p.label;
        if (!p.w) btn.classList.add("css-ed__responsive-btn--active");
        btn.addEventListener("click", () => {
          // メインページのDevToolsレスポンシブモードは操作不可なので
          // メインページのビューポート幅をCSSで変更
          const mainDoc = window.document;
          if (p.w) {
            mainDoc.documentElement.style.maxWidth = p.w + "px";
            mainDoc.documentElement.style.margin = "0 auto";
            mainDoc.documentElement.style.boxShadow = "0 0 0 9999px rgba(0,0,0,0.15)";
          } else {
            mainDoc.documentElement.style.maxWidth = "";
            mainDoc.documentElement.style.margin = "";
            mainDoc.documentElement.style.boxShadow = "";
          }
          responsiveBar.querySelectorAll(".css-ed__responsive-btn").forEach(b => b.classList.remove("css-ed__responsive-btn--active"));
          btn.classList.add("css-ed__responsive-btn--active");
          updateMode();
          statusDisplay.textContent = p.w ? `${p.label} (${p.w}px)` : "PC";
        });
        responsiveBar.appendChild(btn);
      });

      pipWindow.document.body.appendChild(responsiveBar);
      pipWindow.document.body.appendChild(panel);
      panel.classList.add("is-open");
      panel.classList.remove("is-minimized");
      panel.classList.remove("is-docked");
      // PiPウィンドウが閉じられた時のみパネルを戻す
      const checkPipClosed = setInterval(() => {
        if (!pipWindow || !pipWindow.document || !pipWindow.document.body.contains(panel)) {
          clearInterval(checkPipClosed);
          if (!document.body.contains(panel)) {
            document.body.appendChild(panel);
          }
          panel.classList.add("is-open");
          pipWindow = null;
        }
      }, 500);
    } catch (e) {
      // ユーザージェスチャーが必要な場合はインラインで開く
      panel.classList.add("is-open");
    }
  }

  function closePiP() {
    if (pipWindow) {
      pipWindow.close();
      pipWindow = null;
    }
    panel.classList.remove("is-open");
    stopPicking();
  }

  const popoutBtn = panel.querySelector(".css-ed__btn-popout");
  if (popoutBtn) popoutBtn.addEventListener("click", openPiP);

  // ドックモード: 画面下部に固定
  const dockBtn = panel.querySelector(".css-ed__btn-dock");
  if (dockBtn) dockBtn.addEventListener("click", () => {
    const isDocked = panel.classList.toggle("is-docked");
    dockBtn.textContent = isDocked ? "⇧" : "⇩";
    dockBtn.title = isDocked ? "フローティングに戻す" : "下部に固定";
    if (isDocked) {
      panel.style.left = "";
      panel.style.top = "";
      panel.style.right = "";
    }
  });
  const modifierRow = panel.querySelector(".css-ed__modifier-row");
  const modifierInput = panel.querySelector(".css-ed__modifier-input");
  const addModBtn = panel.querySelector(".css-ed__btn-add-mod");

  let isPicking = false;
  let selectedEl = null;
  let hoveredEl = null;
  let changedProps = new Map();
  const pickHint = panel.querySelector(".css-ed__pick-hint");
  const breadcrumb = panel.querySelector(".css-ed__breadcrumb");

  // オーバーレイ要素（ハイライト表示用）
  const overlay = document.createElement("div");
  overlay.className = "css-ed__overlay";
  overlay.style.display = "none";
  document.body.appendChild(overlay);

  const overlayLabel = document.createElement("div");
  overlayLabel.className = "css-ed__overlay-label";
  overlayLabel.style.display = "none";
  document.body.appendChild(overlayLabel);

  const overlaySize = document.createElement("div");
  overlaySize.className = "css-ed__overlay-size";
  overlaySize.style.display = "none";
  document.body.appendChild(overlaySize);

  function updateOverlay(el) {
    if (!el || el.closest(".css-ed")) {
      overlay.style.display = "none";
      overlayLabel.style.display = "none";
      overlaySize.style.display = "none";
      return;
    }
    const rect = el.getBoundingClientRect();
    overlay.style.display = "block";
    overlay.style.top = `${rect.top}px`;
    overlay.style.left = `${rect.left}px`;
    overlay.style.width = `${rect.width}px`;
    overlay.style.height = `${rect.height}px`;

    // ラベル（セレクタ名）
    const sel = getBestSelector(el);
    const tag = el.tagName.toLowerCase();
    overlayLabel.textContent = `${tag}${sel}`;
    overlayLabel.style.display = "block";
    // ラベル位置：要素の上、収まらなければ内側上部
    const labelTop = rect.top > 24 ? rect.top - 22 : rect.top + 2;
    overlayLabel.style.top = `${labelTop}px`;
    overlayLabel.style.left = `${rect.left}px`;

    // サイズ表示
    overlaySize.textContent = `${Math.round(rect.width)} x ${Math.round(rect.height)}`;
    overlaySize.style.display = "block";
    overlaySize.style.top = `${rect.bottom + 2}px`;
    overlaySize.style.left = `${rect.left}px`;
  }

  function hideOverlay() {
    overlay.style.display = "none";
    overlayLabel.style.display = "none";
    overlaySize.style.display = "none";
  }

  // パネル位置を設定するユーティリティ
  function movePanelTo(x, y) {
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
    panel.style.right = "auto";
  }

  // 位置プリセット
  function movePanelPreset(pos) {
    const pw = panel.offsetWidth;
    const ph = panel.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    switch (pos) {
      case "right":  movePanelTo(vw - pw - 10, 20); break;
      case "left":   movePanelTo(10, 20); break;
      case "bottom": movePanelTo(vw - pw - 10, vh - ph - 10); break;
      case "outside": movePanelTo(vw + 10, 20); break; // ビューポート外（SP用）
    }
  }

  // ドラッグ移動
  const header = panel.querySelector(".css-ed__header");
  let isDragging = false;
  header.addEventListener("pointerdown", e => {
    if (e.target.closest(".css-ed__close") || e.target.closest(".css-ed__pos-btn")) return;
    e.preventDefault();
    isDragging = true;
    const rect = panel.getBoundingClientRect();
    panel.style.left = `${rect.left}px`;
    panel.style.right = "auto";
    const ox = e.clientX - rect.left;
    const oy = e.clientY - rect.top;

    const onMove = ev => {
      if (!isDragging) return;
      movePanelTo(ev.clientX - ox, ev.clientY - oy);
    };
    const onUp = () => {
      isDragging = false;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  });

  // 最小化中にヘッダーダブルクリックで復帰
  header.addEventListener("dblclick", () => {
    if (panel.classList.contains("is-minimized")) {
      panel.classList.remove("is-minimized");
      panel.querySelector(".css-ed__btn-minimize").textContent = "_";
    }
  });

  // PC/SP 判定
  function updateMode() {
    const isSP = window.innerWidth <= 767;
    modeDisplay.textContent = isSP ? "SP (md)" : "PC";
  }
  updateMode();
  window.addEventListener("resize", updateMode);

  // トグル（Ctrl+Shift+Eで呼ばれる。キーボードはユーザージェスチャー扱いなのでPiP可能）
  async function toggle() {
    if (pipWindow) {
      closePiP();
      return;
    }
    if (panel.classList.contains("is-open")) {
      panel.classList.remove("is-open");
      stopPicking();
      return;
    }
    // PiP対応なら即PiPで開く
    if ("documentPictureInPicture" in window) {
      await openPiP();
    } else {
      const vw = window.innerWidth;
      const pw = Math.min(420, vw - 20);
      panel.style.width = pw + "px";
      panel.style.right = "10px";
      panel.style.left = "auto";
      panel.style.top = "10px";
      panel.classList.add("is-open");
    }
  }

  // 閉じる
  closeBtn.addEventListener("click", () => closePiP());

  // ピッキングモード
  let baseTarget = null; // mouseover で最初に当たった要素

  function startPicking() {
    isPicking = true;
    pickBtn.classList.add("css-ed__btn--active");
    pickBtn.textContent = "選択中...";
    document.body.classList.add("css-ed__picking");
    pickHint.style.display = "block";
    pickHint.textContent = "ホイール↑:親要素 ↓:子要素 / クリックで確定";
  }

  function stopPicking() {
    isPicking = false;
    pickBtn.classList.remove("css-ed__btn--active");
    pickBtn.textContent = "要素を選択";
    document.body.classList.remove("css-ed__picking");
    pickHint.style.display = "none";
    hoveredEl = null;
    baseTarget = null;
    hideOverlay();
  }

  pickBtn.addEventListener("click", () => {
    if (isPicking) stopPicking();
    else startPicking();
  });

  // ホバーハイライト（オーバーレイ方式）
  document.addEventListener("mouseover", e => {
    if (!isPicking) return;
    if (e.target.closest(".css-ed")) return;
    baseTarget = e.target;
    hoveredEl = e.target;
    updateOverlay(hoveredEl);
  });

  // スクロールで親子階層を移動
  document.addEventListener("wheel", e => {
    if (!isPicking || !hoveredEl) return;
    if (e.target.closest(".css-ed")) return;
    e.preventDefault();
    e.stopPropagation();

    if (e.deltaY < 0) {
      // 上スクロール → 親要素へ
      const parent = hoveredEl.parentElement;
      if (parent && parent !== document.body && parent !== document.documentElement) {
        hoveredEl = parent;
      }
    } else {
      // 下スクロール → 子要素へ（直前のbaseTargetに向かって）
      if (baseTarget && hoveredEl.contains(baseTarget) && hoveredEl !== baseTarget) {
        // baseTarget方向に1段降りる
        for (const child of hoveredEl.children) {
          if (child === baseTarget || child.contains(baseTarget)) {
            hoveredEl = child;
            break;
          }
        }
      }
    }
    updateOverlay(hoveredEl);
  }, { passive: false });

  // 要素選択（クリック確定）
  document.addEventListener("click", e => {
    if (!isPicking) return;
    if (e.target.closest(".css-ed")) return;
    e.preventDefault();
    e.stopPropagation();

    selectedEl = hoveredEl || e.target;
    stopPicking();
    showBreadcrumb(selectedEl);
    showProperties(selectedEl);
  }, true);

  // パンくずリスト表示
  function showBreadcrumb(el) {
    breadcrumb.style.display = "flex";
    breadcrumb.innerHTML = "";
    const chain = [];
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      chain.unshift(cur);
      cur = cur.parentElement;
    }
    // 最大8階層表示
    const display = chain.slice(-8);
    display.forEach((node, i) => {
      if (i > 0) {
        const sep = document.createElement("span");
        sep.className = "css-ed__breadcrumb-sep";
        sep.textContent = ">";
        breadcrumb.appendChild(sep);
      }
      const btn = document.createElement("button");
      btn.className = "css-ed__breadcrumb-item";
      if (node === el) btn.classList.add("css-ed__breadcrumb-item--active");
      const tag = node.tagName.toLowerCase();
      const cls = getFirstSelector(node);
      btn.textContent = cls.startsWith(".") ? cls.slice(1) : tag;
      btn.title = `${tag}${cls}`;
      btn.addEventListener("click", () => {
        selectedEl = node;
        // active 更新
        breadcrumb.querySelectorAll(".css-ed__breadcrumb-item").forEach(b => b.classList.remove("css-ed__breadcrumb-item--active"));
        btn.classList.add("css-ed__breadcrumb-item--active");
        showProperties(node);
        updateOverlay(node);
        // 少し後にオーバーレイ消す
        setTimeout(hideOverlay, 1500);
      });
      breadcrumb.appendChild(btn);
    });
    // 右端にスクロール
    breadcrumb.scrollLeft = breadcrumb.scrollWidth;
  }

  // プロパティ表示（サーバーAPIからSCSSルールを取得）
  async function showProperties(el) {
    changedProps.clear();
    saveBtn.style.display = "none";
    statusDisplay.textContent = "";

    const bestSelector = getBestSelector(el);
    selectorDisplay.textContent = bestSelector;
    propsContainer.innerHTML = '<div style="padding:12px;color:#6c7086">読み込み中...</div>';

    // モディファイア行を表示（BEMクラスの場合のみ）
    if (bestSelector.startsWith(".") && /^[a-z]/.test(bestSelector.slice(1))) {
      modifierRow.style.display = "flex";
      modifierInput.value = "";
    } else {
      modifierRow.style.display = "none";
    }

    const rules = await getMatchingRules(el);

    propsContainer.innerHTML = "";

    if (rules.length === 0) {
      propsContainer.innerHTML = '<div style="padding:12px;color:#6c7086">SCSSルールが見つかりません</div>';
      return;
    }

    // PC/SP判定：現在のビューポートに応じて表示するルールをフィルタ
    const isSP = window.innerWidth <= 767;

    // セレクタ+メディアクエリでグループ表示
    let currentGroup = "";
    for (const rule of rules) {
      const groupKey = `${rule.selector}|${rule.mediaQuery || ""}`;
      if (groupKey !== currentGroup) {
        currentGroup = groupKey;
        const header = document.createElement("div");
        header.style.cssText = "padding:4px 12px;font-size:10px;color:#6c7086;background:#181825;border-bottom:1px solid #313244";
        const mqLabel = rule.mediaQuery ? ` @${rule.mediaQuery}` : "";
        header.textContent = `${rule.selector}${mqLabel}`;
        // ファイルパスも小さく表示
        const fileLabel = document.createElement("span");
        fileLabel.style.cssText = "float:right;color:#45475a;font-size:9px";
        fileLabel.textContent = rule.file.split("/styles/")[1] || "";
        header.appendChild(fileLabel);
        propsContainer.appendChild(header);
      }

      const parsed = parseCalc(rule.value);
      const row = document.createElement("div");
      row.className = "css-ed__row";

      const propName = document.createElement("span");
      propName.className = "css-ed__prop-name";
      propName.textContent = rule.prop;
      propName.title = `${rule.prop}: ${rule.value}`;

      // ラベル（block/inline, top/right等）
      const suffixLabels = {
        2: ["block", "inline"],
        4: ["top", "right", "bottom", "left"],
      };

      const key = `${rule.selector}|${rule.prop}|${rule.mediaQuery || ""}`;

      if (parsed.isCalc && parsed.multi) {
        // 複数calc値: 個別入力欄
        const inputsWrap = document.createElement("div");
        inputsWrap.style.cssText = "display:flex;gap:3px;flex:1;align-items:center";
        const inputs = [];
        const originals = [...parsed.numbers];
        const labels = suffixLabels[parsed.numbers.length] || parsed.numbers.map((_, i) => String(i + 1));

        parsed.numbers.forEach((num, idx) => {
          const wrap = document.createElement("div");
          wrap.style.cssText = "display:flex;align-items:center;gap:1px;flex:1";
          const lbl = document.createElement("span");
          lbl.style.cssText = "font-size:9px;color:#6c7086;width:10px";
          lbl.textContent = labels[idx]?.[0]?.toUpperCase() || "";
          lbl.title = labels[idx] || "";
          const inp = document.createElement("input");
          inp.className = "css-ed__input";
          inp.style.cssText = "width:100%;font-size:11px;padding:2px 4px";
          inp.value = num;
          inp.dataset.original = num;
          inputs.push(inp);

          const onUpdate = () => {
            const vals = inputs.map(i => i.value.trim());
            const cssVal = buildMultiCalc(vals);
            el.style.setProperty(rule.prop, cssVal);
            const changed = vals.some((v, i) => v !== originals[i]);
            if (changed) {
              row.classList.add("css-ed__row--changed");
              changedProps.set(key, {
                selector: rule.selector, prop: rule.prop,
                value: cssVal, isCalc: false,
                mediaQuery: rule.mediaQuery || null,
              });
            } else {
              row.classList.remove("css-ed__row--changed");
              changedProps.delete(key);
            }
            saveBtn.style.display = changedProps.size > 0 ? "block" : "none";
          };
          inp.addEventListener("input", onUpdate);
          inp.addEventListener("keydown", e => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            const cur = parseFloat(inp.value);
            if (isNaN(cur)) return;
            e.preventDefault();
            inp.value = cur + (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
            onUpdate();
          });

          wrap.appendChild(lbl);
          wrap.appendChild(inp);
          inputsWrap.appendChild(wrap);
        });

        const unit = document.createElement("span");
        unit.className = "css-ed__unit";
        unit.textContent = "--to-rem";
        row.appendChild(propName);
        row.appendChild(inputsWrap);
        row.appendChild(unit);
      } else {
        // 単一値 or 非calc値
        const input = document.createElement("input");
        input.className = "css-ed__input";
        input.value = (parsed.isCalc && !parsed.multi) ? parsed.number : rule.value;
        input.dataset.original = input.value;

        const unit = document.createElement("span");
        unit.className = "css-ed__unit";
        unit.textContent = (parsed.isCalc && !parsed.multi) ? "--to-rem" : "";

        input.addEventListener("input", () => {
          const newVal = input.value.trim();
          if (parsed.isCalc) {
            el.style.setProperty(rule.prop, `calc(${newVal} * var(--to-rem))`);
          } else {
            el.style.setProperty(rule.prop, newVal);
          }
          if (newVal !== input.dataset.original) {
            row.classList.add("css-ed__row--changed");
            changedProps.set(key, {
              selector: rule.selector, prop: rule.prop,
              value: newVal, isCalc: parsed.isCalc && !parsed.multi,
              mediaQuery: rule.mediaQuery || null,
            });
          } else {
            row.classList.remove("css-ed__row--changed");
            changedProps.delete(key);
          }
          saveBtn.style.display = changedProps.size > 0 ? "block" : "none";
        });
        input.addEventListener("keydown", e => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          const current = parseFloat(input.value);
          if (isNaN(current)) return;
          e.preventDefault();
          input.value = current + (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
          input.dispatchEvent(new Event("input"));
        });

        row.appendChild(propName);
        row.appendChild(input);
        row.appendChild(unit);
      }

      // 削除ボタン
      const delBtn = document.createElement("button");
      delBtn.className = "css-ed__del";
      delBtn.textContent = "×";
      delBtn.title = "このプロパティを削除";
      delBtn.addEventListener("click", async () => {
        if (!confirm(`${rule.prop} を削除しますか？`)) return;
        delBtn.disabled = true;
        try {
          const res = await fetch("http://localhost:5173/__css-editor/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              selector: rule.selector,
              property: rule.prop,
              mediaQuery: rule.mediaQuery || null,
            }),
          });
          const data = await res.json();
          if (data.success) {
            row.remove();
            el.style.removeProperty(rule.prop);
            statusDisplay.textContent = `${rule.prop} を削除しました`;
          } else {
            statusDisplay.textContent = data.error || "削除に失敗";
          }
        } catch {
          statusDisplay.textContent = "API エラー";
        }
        delBtn.disabled = false;
      });
      row.appendChild(delBtn);
      propsContainer.appendChild(row);
    }

    statusDisplay.textContent = `${rules.length}件のプロパティ`;

    // プロパティ追加行 - ターゲット切り替え付き
    const addHeader = document.createElement("div");
    addHeader.style.cssText = "padding:4px 12px;display:flex;gap:4px;align-items:center;border-top:2px solid #45475a;background:#181825";
    const addLabel = document.createElement("span");
    addLabel.style.cssText = "font-size:10px;color:#6c7086";
    addLabel.textContent = "追加先:";
    const addTargetBtn = document.createElement("button");
    addTargetBtn.className = "css-ed__btn css-ed__btn--small";
    let addTargetMq = null;
    addTargetBtn.textContent = "PC";
    addTargetBtn.addEventListener("click", () => {
      if (addTargetMq === null) {
        addTargetMq = "md";
        addTargetBtn.textContent = "SP (md)";
        addTargetBtn.style.background = "#f38ba8";
        addTargetBtn.style.borderColor = "#f38ba8";
      } else {
        addTargetMq = null;
        addTargetBtn.textContent = "PC";
        addTargetBtn.style.background = "";
        addTargetBtn.style.borderColor = "";
      }
    });
    addHeader.appendChild(addLabel);
    addHeader.appendChild(addTargetBtn);
    propsContainer.appendChild(addHeader);

    const addRow = document.createElement("div");
    addRow.className = "css-ed__row";
    const addPropInput = document.createElement("input");
    addPropInput.className = "css-ed__input";
    addPropInput.placeholder = "プロパティ名";
    addPropInput.style.fontSize = "11px";
    const addValInput = document.createElement("input");
    addValInput.className = "css-ed__input";
    addValInput.placeholder = "値";
    addValInput.style.fontSize = "11px";
    const addBtn = document.createElement("button");
    addBtn.className = "css-ed__btn css-ed__btn--small";
    addBtn.textContent = "+";
    addBtn.style.padding = "2px 8px";
    addBtn.addEventListener("click", async () => {
      const prop = addPropInput.value.trim();
      let val = addValInput.value.trim();
      if (!prop || !val) return;
      // 数値のみの場合は calc(X * var(--to-rem)) でラップ
      if (/^-?\d+(\.\d+)?$/.test(val)) {
        val = `calc(${val} * var(--to-rem))`;
      }
      const sel = selectorDisplay.textContent;
      addBtn.disabled = true;
      el.style.setProperty(prop, val);
      try {
        const res = await fetch("http://localhost:5173/__css-editor/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ selector: sel, property: prop, value: val, mediaQuery: addTargetMq }),
        });
        const data = await res.json();
        if (data.success) {
          const where = addTargetMq ? `SP(${addTargetMq})` : "PC";
          statusDisplay.textContent = `${prop} を ${where} に追加しました`;
          addPropInput.value = "";
          addValInput.value = "";
          setTimeout(() => {
            el.style.removeProperty(prop);
            showProperties(el);
          }, 800);
        } else {
          statusDisplay.textContent = data.error || "追加に失敗";
        }
      } catch (e) {
        statusDisplay.textContent = "API エラー";
      }
      addBtn.disabled = false;
    });
    addRow.appendChild(addPropInput);
    addRow.appendChild(addValInput);
    addRow.appendChild(addBtn);
    propsContainer.appendChild(addRow);
  }

  // 保存
  saveBtn.addEventListener("click", async () => {
    if (changedProps.size === 0) return;

    saveBtn.disabled = true;
    statusDisplay.textContent = "保存中...";
    let saved = 0;
    let errors = 0;

    for (const [, change] of changedProps) {
      try {
        const res = await fetch("http://localhost:5173/__css-editor/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            selector: change.selector,
            property: change.prop,
            mediaQuery: change.mediaQuery,
            value: change.value,
            isCalcMode: change.isCalc === true || change.isCalc === "true",
          }),
        });
        const data = await res.json();
        if (data.success) {
          saved++;
        } else {
          errors++;
          console.warn(`[CSS Editor] Save failed for ${change.selector} ${change.prop}:`, data.error);
        }
      } catch (e) {
        errors++;
        console.error(`[CSS Editor] Save error:`, e);
      }
    }

    saveBtn.disabled = false;
    statusDisplay.textContent = errors > 0
      ? `${saved}件保存 / ${errors}件エラー`
      : `${saved}件保存しました`;

    // 保存成功した分のインラインスタイルを除去（HMRで反映されるため）
    if (selectedEl && saved > 0) {
      setTimeout(() => {
        for (const [key, change] of changedProps) {
          selectedEl.style.removeProperty(change.prop);
        }
        changedProps.clear();
        saveBtn.style.display = "none";
        // プロパティ一覧を再読み込み
        setTimeout(() => showProperties(selectedEl), 500);
      }, 800);
    }
  });

  // $0 ボタン: DevToolsで選択中の要素を取得
  function selectElement(el) {
    if (!el) return;
    selectedEl = el;
    showBreadcrumb(el);
    showProperties(el);
    // 一時的にオーバーレイ表示
    updateOverlay(el);
    setTimeout(hideOverlay, 1500);
  }

  dollar0Btn.addEventListener("click", () => {
    // DevToolsコンソールの$0を取得するため、__cssEditorTarget をグローバルに公開
    // ユーザーはDevToolsで要素を選択し、コンソールで __cssEditorTarget = $0 と打つか、
    // このボタンを押す前に要素をDevToolsで選択しておく
    // 方法: evalで$0を試みる（同一ページコンテキスト）
    try {
      // $0はDevToolsコンソールのみで使えるため、代替手段を提供
      // グローバル変数経由で受け取る
      if (window.__cssEditorTarget) {
        selectElement(window.__cssEditorTarget);
        statusDisplay.textContent = "$0 から要素を取得しました";
        return;
      }
    } catch {}
    // ガイドを表示
    statusDisplay.textContent = "DevToolsコンソールで: __cssEditorTarget = $0";
    // コンソールにもヘルプ出力
    console.log(
      "%c[CSS Editor] DevToolsで要素を選択して、コンソールに以下を入力してください:",
      "color: #89b4fa; font-weight: bold",
    );
    console.log("%c__cssEditorTarget = $0", "color: #a6e3a1; font-size: 14px; font-weight: bold");
    console.log("その後「$0」ボタンを再度クリックしてください。");
  });

  // セレクタ入力で要素を検索
  function querySelector(input) {
    const q = input.trim();
    if (!q) return;
    // . がなければ自動付与
    const selector = q.startsWith(".") || q.startsWith("#") || q.includes(" ") ? q : `.${q}`;
    try {
      const el = document.querySelector(selector);
      if (el) {
        selectElement(el);
        selectorInput.style.borderColor = "#a6e3a1";
        setTimeout(() => { selectorInput.style.borderColor = ""; }, 1000);
      } else {
        statusDisplay.textContent = `"${selector}" が見つかりません`;
        selectorInput.style.borderColor = "#f38ba8";
        setTimeout(() => { selectorInput.style.borderColor = ""; }, 1000);
      }
    } catch {
      statusDisplay.textContent = "無効なセレクタです";
    }
  }

  queryBtn.addEventListener("click", () => querySelector(selectorInput.value));
  selectorInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      querySelector(selectorInput.value);
    }
  });

  // Cmd+クリックでピック（DevTools開いたまま使える）
  document.addEventListener("click", e => {
    if (!panel.classList.contains("is-open")) return;
    if (e.target.closest(".css-ed")) return;
    if (e.metaKey) {
      e.preventDefault();
      e.stopPropagation();
      selectElement(e.target);
    }
  }, true);

  // Cmd+ホバーでオーバーレイ表示
  document.addEventListener("mouseover", e => {
    if (!panel.classList.contains("is-open")) return;
    if (e.target.closest(".css-ed")) return;
    if (e.metaKey) {
      updateOverlay(e.target);
    }
  });
  document.addEventListener("mouseout", e => {
    if (!isPicking && e.metaKey) {
      hideOverlay();
    }
  });

  // モディファイア追加
  if (!addModBtn) { console.warn("[CSS Editor] addModBtn not found"); }
  addModBtn?.addEventListener("click", async () => {
    const mod = modifierInput.value.trim();
    if (!mod) return;
    const baseSel = selectorDisplay.textContent;
    if (!baseSel.startsWith(".")) return;

    addModBtn.disabled = true;
    const newSelector = `${baseSel}--${mod}`;
    try {
      const res = await fetch("http://localhost:5173/__css-editor/modifier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseSelector: baseSel, modifier: mod, properties: [] }),
      });
      const data = await res.json();
      if (data.success) {
        // 要素にモディファイアクラスを追加（ライブプレビュー用）
        if (selectedEl) {
          selectedEl.classList.add(newSelector.slice(1));
        }
        statusDisplay.textContent = data.existed
          ? `${newSelector} は既に存在します`
          : `${newSelector} を作成しました`;
        // 新しいセレクタで表示を切り替え
        selectorDisplay.textContent = newSelector;
        modifierInput.value = "";
        setTimeout(() => showProperties(selectedEl), 600);
      } else {
        statusDisplay.textContent = data.error || "作成に失敗";
      }
    } catch {
      statusDisplay.textContent = "API エラー";
    }
    addModBtn.disabled = false;
  });

  modifierInput?.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      addModBtn.click();
    }
  });

  // キーボードショートカット
  document.addEventListener("keydown", e => {
    // Ctrl+Shift+E でトグル
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      e.preventDefault();
      toggle();
    }
    if (e.key === "Escape" && isPicking) {
      stopPicking();
    }
  });

  // グローバル公開（DevToolsコンソールから使えるように）
  window.__cssEditor = {
    select: el => selectElement(el),
    pick: () => startPicking(),
  };
  // コンソールにヘルプ出力
  console.log(
    "%c[CSS Editor] Ctrl+Shift+E → PiPパネル起動 / Cmd+クリックで要素選択 / __cssEditor.select($0)",
    "color: #89b4fa; font-weight: bold",
  );
}

// 起動
if (typeof window !== "undefined") {
  const boot = () => {
    try {
      initCssEditor();
    } catch (e) {
      console.error("[CSS Editor] init failed:", e);
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}
