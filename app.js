/* ==========================================================================
   社会人マナー辞典 (Business Manners Atlas) — メインアプリケーション
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.BM_DATA;
  if (!DATA) return;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     トースト通知
     ------------------------------------------------------------------------ */
  let toastTimer = 0;
  function showToast(message) {
    const el = document.getElementById("bm-toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2400);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg || "クリップボードにコピーしました"))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg || "コピーしました");
    } catch (_) {
      showToast("コピーに失敗しました");
    }
    document.body.removeChild(ta);
  }

  /* ------------------------------------------------------------------------
     ヘッダー・モバイルナビ
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Active section highlighting
    const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = "#" + entry.target.id;
              navLinks.forEach((a) => {
                a.classList.toggle("is-active", a.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-25% 0px -65% 0px" }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     名刺交換 ステップ図解 SVG ジェネレーター
     ------------------------------------------------------------------------ */
  function getMeishiDiagramSvg(type) {
    if (type === "prep") {
      return `
        <svg viewBox="0 0 460 270" class="meishi-svg" role="img" aria-label="机越しを避けて回り込む名刺交換の立ち位置図">
          <rect x="16" y="16" width="428" height="238" rx="14" fill="#F8F5EE" stroke="#D8CEBE" stroke-width="1.5"/>
          <!-- Conference table -->
          <rect x="135" y="96" width="190" height="78" rx="8" fill="#E4D3BA" stroke="#8D6E48" stroke-width="1.8"/>
          <text x="230" y="140" text-anchor="middle" fill="#5A442C" font-size="13" font-weight="700">テーブル</text>
          <!-- Partner -->
          <circle cx="230" cy="56" r="20" fill="#1C3557"/>
          <text x="230" y="61" text-anchor="middle" fill="#FFF" font-size="11" font-weight="700">相手</text>
          <!-- Self original (across table) -->
          <circle cx="230" cy="214" r="19" fill="#9CA7B4" stroke="#5B6B7C" stroke-width="1.5" stroke-dasharray="3 2"/>
          <text x="230" y="218" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="700">着席前</text>
          <!-- NG line across table -->
          <line x1="230" y1="190" x2="230" y2="82" stroke="#A83B33" stroke-width="2.4" stroke-dasharray="5 4"/>
          <rect x="172" y="108" width="116" height="24" rx="12" fill="#A83B33"/>
          <text x="230" y="124" text-anchor="middle" fill="#FFF" font-size="11" font-weight="700">× 机越しはNG</text>
          <!-- OK walk around path -->
          <path d="M 252 214 Q 368 214 368 135 Q 368 62 292 58" fill="none" stroke="#216E4E" stroke-width="2.8" stroke-linecap="round"/>
          <polygon points="286,58 296,52 296,64" fill="#216E4E"/>
          <circle cx="316" cy="58" r="18" fill="#216E4E"/>
          <text x="316" y="62" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="700">自分</text>
          <rect x="332" y="118" width="102" height="40" rx="8" fill="#FFFFFF" stroke="#216E4E" stroke-width="1.5"/>
          <text x="383" y="135" text-anchor="middle" fill="#216E4E" font-size="11" font-weight="700">○ 横から回り込み</text>
          <text x="383" y="150" text-anchor="middle" fill="#4A5568" font-size="10">正面に立って交換</text>
        </svg>
      `;
    }

    if (type === "present") {
      return `
        <svg viewBox="0 0 460 270" class="meishi-svg" role="img" aria-label="名刺入れに乗せて両手で差し出す図解">
          <rect x="16" y="16" width="428" height="238" rx="14" fill="#F8F5EE" stroke="#D8CEBE" stroke-width="1.5"/>
          <text x="230" y="42" text-anchor="middle" fill="#1C3557" font-size="12" font-weight="700">▲ 相手側から文字が正しく読める向きで差し出す</text>
          <!-- Card case underneath -->
          <rect x="134" y="88" width="192" height="114" rx="10" fill="#253447" stroke="#131E2B" stroke-width="1.8"/>
          <text x="230" y="196" text-anchor="middle" fill="#CBD5E1" font-size="9.5">名刺入れ（座布団のように下に敷く）</text>
          <!-- Business card on top -->
          <rect x="148" y="68" width="164" height="102" rx="4" fill="#FFFFFF" stroke="#B8AC99" stroke-width="1.6"/>
          <!-- Logo + Text upside down / readable from partner side note -->
          <rect x="162" y="80" width="18" height="18" rx="4" fill="#1C3557"/>
          <text x="188" y="93" fill="#1C3557" font-size="10.5" font-weight="700">株式会社 〇〇</text>
          <line x1="162" y1="106" x2="296" y2="106" stroke="#E2DCD0" stroke-width="1"/>
          <text x="162" y="126" fill="#192332" font-size="15" font-weight="700">山田 太郎</text>
          <text x="162" y="140" fill="#64748B" font-size="9.5">営業部 課長</text>
          <!-- Left & Right thumbs on blank bottom margins -->
          <ellipse cx="152" cy="158" rx="13" ry="8" fill="#E8C2A0" stroke="#B78962" stroke-width="1.4" transform="rotate(-14 152 158)"/>
          <ellipse cx="308" cy="158" rx="13" ry="8" fill="#E8C2A0" stroke="#B78962" stroke-width="1.4" transform="rotate(14 308 158)"/>
          <!-- Callouts -->
          <line x1="138" y1="158" x2="92" y2="158" stroke="#216E4E" stroke-width="1.4"/>
          <rect x="24" y="140" width="68" height="36" rx="6" fill="#FFFFFF" stroke="#216E4E" stroke-width="1.3"/>
          <text x="58" y="156" text-anchor="middle" fill="#216E4E" font-size="10" font-weight="700">左手親指</text>
          <text x="58" y="169" text-anchor="middle" fill="#4A5568" font-size="9">余白の端</text>
          <line x1="322" y1="158" x2="368" y2="158" stroke="#216E4E" stroke-width="1.4"/>
          <rect x="368" y="140" width="68" height="36" rx="6" fill="#FFFFFF" stroke="#216E4E" stroke-width="1.3"/>
          <text x="402" y="156" text-anchor="middle" fill="#216E4E" font-size="10" font-weight="700">右手親指</text>
          <text x="402" y="169" text-anchor="middle" fill="#4A5568" font-size="9">文字を避ける</text>
          <rect x="115" y="218" width="230" height="24" rx="12" fill="#1C3557"/>
          <text x="230" y="234" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="700">胸の高さで両手を添えて差し出す</text>
        </svg>
      `;
    }

    if (type === "receive") {
      return `
        <svg viewBox="0 0 460 270" class="meishi-svg" role="img" aria-label="相手の名刺を両手で受け取り胸の高さで復唱する図解">
          <rect x="16" y="16" width="428" height="238" rx="14" fill="#F8F5EE" stroke="#D8CEBE" stroke-width="1.5"/>
          <text x="230" y="44" text-anchor="middle" fill="#8C6525" font-size="11.5" font-weight="700">胸の高さでキープ（下に下げない）</text>
          <!-- Height guide -->
          <line x1="38" y1="126" x2="422" y2="126" stroke="#A67C37" stroke-width="1.4" stroke-dasharray="5 4"/>
          <text x="422" y="118" text-anchor="end" fill="#8C6525" font-size="10" font-weight="700">胸の高さライン</text>
          <!-- Partner card -->
          <rect x="144" y="68" width="172" height="106" rx="5" fill="#FFFFFF" stroke="#1C3557" stroke-width="2"/>
          <rect x="158" y="82" width="16" height="16" rx="3" fill="#A83B33"/>
          <text x="182" y="94" fill="#192332" font-size="10.5" font-weight="700">△△商事 株式会社</text>
          <text x="158" y="122" fill="#192332" font-size="15" font-weight="700">佐藤 健一 様</text>
          <text x="158" y="140" fill="#64748B" font-size="9.5">文字やロゴに指をかけない</text>
          <!-- Two hands receiving on blank bottom corners -->
          <ellipse cx="146" cy="160" rx="14" ry="8.5" fill="#E8C2A0" stroke="#B78962" stroke-width="1.4" transform="rotate(-16 146 160)"/>
          <ellipse cx="314" cy="160" rx="14" ry="8.5" fill="#E8C2A0" stroke="#B78962" stroke-width="1.4" transform="rotate(16 314 160)"/>
          <!-- Speech bubble -->
          <rect x="68" y="196" width="324" height="42" rx="10" fill="#FFFFFF" stroke="#1C3557" stroke-width="1.5"/>
          <text x="230" y="214" text-anchor="middle" fill="#1C3557" font-size="11.5" font-weight="700">「頂戴いたします。佐藤様でいらっしゃいますね」</text>
          <text x="230" y="230" text-anchor="middle" fill="#4A5568" font-size="10">※読みにくい漢字はその場で丁寧に確認してOK</text>
        </svg>
      `;
    }

    if (type === "simultaneous") {
      return `
        <svg viewBox="0 0 460 270" class="meishi-svg" role="img" aria-label="同時交換の右手差し出し・左手受け取り図解">
          <rect x="16" y="16" width="428" height="238" rx="14" fill="#F8F5EE" stroke="#D8CEBE" stroke-width="1.5"/>
          <text x="230" y="42" text-anchor="middle" fill="#1C3557" font-size="12.5" font-weight="700">同時交換：右手で差し出し、左手で受け取る</text>
          <!-- Left hand: receiving on case -->
          <rect x="52" y="76" width="158" height="122" rx="12" fill="#FFFFFF" stroke="#216E4E" stroke-width="1.8"/>
          <text x="131" y="98" text-anchor="middle" fill="#216E4E" font-size="11.5" font-weight="700">① 左手：受け取る</text>
          <rect x="76" y="114" width="110" height="62" rx="6" fill="#253447"/>
          <rect x="84" y="108" width="94" height="54" rx="3" fill="#FFFDF8" stroke="#A67C37" stroke-width="1.4"/>
          <text x="131" y="138" text-anchor="middle" fill="#192332" font-size="10.5" font-weight="700">相手の名刺</text>
          <text x="131" y="188" text-anchor="middle" fill="#4A5568" font-size="9.5">名刺入れの上で受ける</text>
          <!-- Right hand: presenting -->
          <rect x="250" y="76" width="158" height="122" rx="12" fill="#FFFFFF" stroke="#1C3557" stroke-width="1.8"/>
          <text x="329" y="98" text-anchor="middle" fill="#1C3557" font-size="11.5" font-weight="700">② 右手：差し出す</text>
          <rect x="282" y="112" width="94" height="54" rx="3" fill="#FFFFFF" stroke="#1C3557" stroke-width="1.6"/>
          <text x="329" y="143" text-anchor="middle" fill="#1C3557" font-size="10.5" font-weight="700">自分の名刺</text>
          <text x="329" y="188" text-anchor="middle" fill="#4A5568" font-size="9.5">相手よりやや低い位置で</text>
          <!-- Step 3 bar -->
          <rect x="52" y="212" width="356" height="28" rx="8" fill="#1C3557"/>
          <text x="230" y="230" text-anchor="middle" fill="#FFF" font-size="10.8" font-weight="700">③ 渡したらすぐ右手を左手の相手名刺へ添えて両手持ちに！</text>
        </svg>
      `;
    }

    if (type === "arrange") {
      return `
        <svg viewBox="0 0 460 270" class="meishi-svg" role="img" aria-label="複数人と着席時の名刺の並べ方図解">
          <rect x="16" y="16" width="428" height="238" rx="14" fill="#F8F5EE" stroke="#D8CEBE" stroke-width="1.5"/>
          <!-- Partner seats top -->
          <g fill="#1C3557">
            <rect x="86" y="28" width="84" height="28" rx="14" fill="#A83B33"/>
            <text x="128" y="46" text-anchor="middle" fill="#FFF" font-size="11" font-weight="700">相手① 部長</text>
            <rect x="188" y="28" width="84" height="28" rx="14"/>
            <text x="230" y="46" text-anchor="middle" fill="#FFF" font-size="11" font-weight="700">相手② 課長</text>
            <rect x="290" y="28" width="84" height="28" rx="14" fill="#5B6B7C"/>
            <text x="332" y="46" text-anchor="middle" fill="#FFF" font-size="11" font-weight="700">相手③ 担当</text>
          </g>
          <!-- Table -->
          <rect x="44" y="68" width="372" height="136" rx="10" fill="#E6D7BF" stroke="#8D6E48" stroke-width="1.8"/>
          <text x="398" y="88" text-anchor="end" fill="#6B5335" font-size="10">テーブル（自分側から見た図）</text>
          <!-- Card case + #1 Boss card on LEFT side -->
          <rect x="64" y="114" width="90" height="62" rx="6" fill="#253447"/>
          <rect x="70" y="108" width="78" height="50" rx="3" fill="#FFFFFF" stroke="#A83B33" stroke-width="2"/>
          <text x="109" y="130" text-anchor="middle" fill="#A83B33" font-size="10.5" font-weight="700">部長の名刺</text>
          <text x="109" y="145" text-anchor="middle" fill="#64748B" font-size="8.5">名刺入れの上！</text>
          <!-- #2 Manager card -->
          <rect x="166" y="116" width="78" height="50" rx="3" fill="#FFFFFF" stroke="#1C3557" stroke-width="1.5"/>
          <text x="205" y="138" text-anchor="middle" fill="#1C3557" font-size="10.5" font-weight="700">課長の名刺</text>
          <text x="205" y="153" text-anchor="middle" fill="#64748B" font-size="8.5">テーブルへ直接</text>
          <!-- #3 Staff card -->
          <rect x="256" y="116" width="78" height="50" rx="3" fill="#FFFFFF" stroke="#5B6B7C" stroke-width="1.5"/>
          <text x="295" y="138" text-anchor="middle" fill="#4A5568" font-size="10.5" font-weight="700">担当の名刺</text>
          <text x="295" y="153" text-anchor="middle" fill="#64748B" font-size="8.5">席順通りに整列</text>
          <!-- Self notebook on right -->
          <rect x="348" y="116" width="52" height="66" rx="4" fill="#FAF8F4" stroke="#A69984" stroke-width="1.2"/>
          <text x="374" y="152" text-anchor="middle" fill="#7A6E5D" font-size="9">メモ帳</text>
          <!-- Bottom self label -->
          <text x="230" y="232" text-anchor="middle" fill="#1C3557" font-size="11.5" font-weight="700">▲ 自分（左手側に席順通り並べ、最上位者のみ名刺入れの上）</text>
        </svg>
      `;
    }

    // store
    return `
      <svg viewBox="0 0 460 270" class="meishi-svg" role="img" aria-label="打ち合わせ終了後の名刺のしまい方とメモ厳禁の図解">
        <rect x="16" y="16" width="428" height="238" rx="14" fill="#F8F5EE" stroke="#D8CEBE" stroke-width="1.5"/>
        <!-- OK side -->
        <rect x="38" y="48" width="184" height="174" rx="12" fill="#FFFFFF" stroke="#216E4E" stroke-width="1.8"/>
        <text x="130" y="74" text-anchor="middle" fill="#216E4E" font-size="12" font-weight="700">○ 終了時に丁寧に収納</text>
        <rect x="74" y="96" width="112" height="72" rx="8" fill="#253447"/>
        <rect x="86" y="86" width="88" height="44" rx="3" fill="#FFFFFF" stroke="#A67C37" stroke-width="1.5"/>
        <text x="130" y="112" text-anchor="middle" fill="#192332" font-size="10" font-weight="700">相手の名刺</text>
        <path d="M 130 134 L 130 152" stroke="#E3C178" stroke-width="2.4"/>
        <polygon points="130,156 125,148 135,148" fill="#E3C178"/>
        <text x="130" y="192" text-anchor="middle" fill="#4A5568" font-size="10">相手がしまう流れに合わせて</text>
        <text x="130" y="207" text-anchor="middle" fill="#4A5568" font-size="10">「失礼いたします」と収める</text>
        <!-- NG side -->
        <rect x="238" y="48" width="184" height="174" rx="12" fill="#FFFFFF" stroke="#A83B33" stroke-width="1.8"/>
        <text x="330" y="74" text-anchor="middle" fill="#A83B33" font-size="12" font-weight="700">× 目の前での書き込みNG</text>
        <rect x="278" y="98" width="104" height="64" rx="4" fill="#FFFDF8" stroke="#B8AC99" stroke-width="1.5"/>
        <line x1="292" y1="120" x2="366" y2="120" stroke="#94A3B8" stroke-width="1.5"/>
        <line x1="292" y1="138" x2="346" y2="138" stroke="#A83B33" stroke-width="1.5" stroke-dasharray="3 2"/>
        <line x1="296" y1="100" x2="364" y2="160" stroke="#A83B33" stroke-width="3" stroke-linecap="round"/>
        <line x1="364" y1="100" x2="296" y2="160" stroke="#A83B33" stroke-width="3" stroke-linecap="round"/>
        <text x="330" y="192" text-anchor="middle" fill="#4A5568" font-size="10">日付・特徴・会話内容のメモは</text>
        <text x="330" y="207" text-anchor="middle" fill="#4A5568" font-size="10">必ず退室後に記録する</text>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     名刺交換ガイド初期化
     ------------------------------------------------------------------------ */
  function initMeishiGuide() {
    const steps = DATA.meishiSteps;
    const navEl = document.getElementById("meishi-step-nav");
    const diagramEl = document.getElementById("meishi-diagram");
    const detailEl = document.getElementById("meishi-step-detail");
    const prevBtn = document.getElementById("meishi-prev");
    const nextBtn = document.getElementById("meishi-next");
    const qaEl = document.getElementById("meishi-qa-list");
    const ngEl = document.getElementById("meishi-ng-grid");

    if (!navEl || !detailEl) return;

    let currentStep = 0;

    function renderStep() {
      const s = steps[currentStep];
      navEl.innerHTML = steps
        .map(
          (item, idx) => `
            <button type="button" class="step-pill${idx === currentStep ? " is-active" : ""}" data-step="${idx}" id="meishi-step-btn-${item.step}">
              <span class="step-pill-num">0${item.step}</span>
              <span class="step-pill-title">${escapeHtml(item.title)}</span>
            </button>
          `
        )
        .join("");

      navEl.querySelectorAll(".step-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          currentStep = Number(btn.getAttribute("data-step"));
          renderStep();
        });
      });

      if (diagramEl) {
        diagramEl.innerHTML = getMeishiDiagramSvg(s.diagramType);
      }

      detailEl.innerHTML = `
        <div class="meishi-step-head">
          <span class="step-counter-label">STEP ${s.step} / ${steps.length}</span>
          <h3>${escapeHtml(s.title)}</h3>
          <p class="meishi-step-sub">${escapeHtml(s.subtitle)}</p>
        </div>
        <p class="meishi-step-summary">${escapeHtml(s.summary)}</p>
        <ul class="check-list">
          ${s.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
        </ul>
        <div class="phrase-callout">
          <span class="phrase-label">そのまま使えるフレーズ・所作</span>
          <p>${escapeHtml(s.phrase)}</p>
        </div>
      `;

      if (prevBtn) prevBtn.disabled = currentStep === 0;
      if (nextBtn) nextBtn.disabled = currentStep === steps.length - 1;
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (currentStep > 0) {
          currentStep -= 1;
          renderStep();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (currentStep < steps.length - 1) {
          currentStep += 1;
          renderStep();
        }
      });
    }

    // Q&A Accordion
    if (qaEl) {
      qaEl.innerHTML = DATA.meishiQA
        .map(
          (item, idx) => `
            <details class="qa-item"${idx === 0 ? " open" : ""}>
              <summary>
                <span class="qa-q-mark">Q</span>
                <span>${escapeHtml(item.q)}</span>
              </summary>
              <div class="qa-answer">
                <p>${escapeHtml(item.a)}</p>
              </div>
            </details>
          `
        )
        .join("");
    }

    // NG List
    if (ngEl) {
      ngEl.innerHTML = DATA.meishiNgs
        .map(
          (ng) => `
            <div class="ng-card">
              <div class="ng-card-head">
                <span class="ng-mark" aria-hidden="true">×</span>
                <h4>${escapeHtml(ng.title)}</h4>
              </div>
              <p>${escapeHtml(ng.detail)}</p>
            </div>
          `
        )
        .join("");
    }

    window.selectMeishiStep = function (stepNumber) {
      const idx = Math.max(0, Math.min(steps.length - 1, stepNumber - 1));
      currentStep = idx;
      renderStep();
      const sec = document.getElementById("meishi");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    renderStep();
  }

  /* ------------------------------------------------------------------------
     敬語・言葉遣い早見辞典（検索＆フィルタ）
     ------------------------------------------------------------------------ */
  function initKeigoDict() {
    const filterEl = document.getElementById("keigo-filters");
    const searchEl = document.getElementById("keigo-search");
    const listEl = document.getElementById("keigo-list");
    const countEl = document.getElementById("keigo-count");
    if (!filterEl || !listEl) return;

    const categories = [
      { id: "all", label: "すべて" },
      { id: "verb", label: "基本動作の敬語" },
      { id: "mistake", label: "NG敬語 → 正解" },
      { id: "cushion", label: "クッション言葉" },
      { id: "wording", label: "御社/貴社・使い分け" }
    ];

    let activeCat = "all";
    let query = "";

    function renderFilters() {
      filterEl.innerHTML = categories
        .map(
          (c) => `
            <button type="button" class="filter-chip${c.id === activeCat ? " is-active" : ""}" data-cat="${c.id}" id="keigo-filter-${c.id}">
              ${escapeHtml(c.label)}
            </button>
          `
        )
        .join("");

      filterEl.querySelectorAll(".filter-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCat = btn.getAttribute("data-cat");
          renderFilters();
          renderEntries();
        });
      });
    }

    function renderEntries() {
      const q = query.trim().toLowerCase();
      const filtered = DATA.keigoEntries.filter((entry) => {
        if (activeCat !== "all" && entry.category !== activeCat) return false;
        if (!q) return true;
        return JSON.stringify(entry).toLowerCase().includes(q);
      });

      if (countEl) {
        countEl.textContent = `${filtered.length} 件表示（全${DATA.keigoEntries.length}件）`;
      }

      if (!filtered.length) {
        listEl.innerHTML = `<div class="empty-state">「${escapeHtml(query)}」に一致する表現が見つかりませんでした。別のキーワード（例：了解、行く、御社、依頼）でお試しください。</div>`;
        return;
      }

      listEl.innerHTML = filtered
        .map((e, i) => {
          if (e.category === "verb") {
            return `
              <article class="keigo-card keigo-card-verb">
                <div class="keigo-card-top">
                  <span class="keigo-tag is-verb">${escapeHtml(e.categoryLabel)}</span>
                  <h3 class="keigo-base-word">${escapeHtml(e.base)}</h3>
                </div>
                <dl class="keigo-triple">
                  <div><dt>尊敬語（相手）</dt><dd>${escapeHtml(e.sonkeigo)}</dd></div>
                  <div><dt>謙譲語（自分）</dt><dd>${escapeHtml(e.kenjogo)}</dd></div>
                  <div><dt>丁寧語</dt><dd>${escapeHtml(e.teineigo)}</dd></div>
                </dl>
                <p class="keigo-note">${escapeHtml(e.note)}</p>
              </article>
            `;
          }

          if (e.category === "mistake") {
            return `
              <article class="keigo-card keigo-card-mistake">
                <div class="keigo-card-top">
                  <span class="keigo-tag is-mistake">${escapeHtml(e.categoryLabel)}</span>
                </div>
                <div class="mistake-compare">
                  <div class="mistake-row is-ng">
                    <span class="cmp-badge">× NG</span>
                    <span>${escapeHtml(e.wrong)}</span>
                  </div>
                  <div class="mistake-row is-ok">
                    <span class="cmp-badge">○ 正解</span>
                    <strong>${escapeHtml(e.correct)}</strong>
                  </div>
                </div>
                <p class="keigo-note">${escapeHtml(e.note)}</p>
              </article>
            `;
          }

          if (e.category === "cushion") {
            return `
              <article class="keigo-card keigo-card-cushion">
                <div class="keigo-card-top">
                  <span class="keigo-tag is-cushion">${escapeHtml(e.scene)}</span>
                  <button type="button" class="copy-mini-btn" data-copy-idx="${i}" aria-label="例文をコピー">コピー</button>
                </div>
                <h3 class="cushion-phrase">${escapeHtml(e.phrase)}</h3>
                <p class="cushion-example">${escapeHtml(e.example)}</p>
                <p class="keigo-note">${escapeHtml(e.note)}</p>
              </article>
            `;
          }

          // wording
          return `
            <article class="keigo-card keigo-card-wording">
              <div class="keigo-card-top">
                <span class="keigo-tag is-wording">${escapeHtml(e.categoryLabel)}</span>
              </div>
              <h3 class="wording-pair">${escapeHtml(e.pair)}</h3>
              <ul class="wording-split">
                <li><strong>会話・口頭：</strong>${escapeHtml(e.spoken)}</li>
                <li><strong>文書・メール：</strong>${escapeHtml(e.written)}</li>
              </ul>
              <p class="keigo-note">${escapeHtml(e.note)}</p>
            </article>
          `;
        })
        .join("");

      listEl.querySelectorAll(".copy-mini-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-copy-idx"));
          const item = filtered[idx];
          if (item) {
            copyToClipboard(item.example.replace(/^「|」$/g, ""), "クッション言葉の例文をコピーしました");
          }
        });
      });
    }

    if (searchEl) {
      searchEl.addEventListener("input", () => {
        query = searchEl.value;
        renderEntries();
      });
    }

    window.selectKeigoCategory = function (catId) {
      activeCat = catId;
      query = "";
      if (searchEl) searchEl.value = "";
      renderFilters();
      renderEntries();
      const sec = document.getElementById("keigo");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    renderFilters();
    renderEntries();
  }

  /* ------------------------------------------------------------------------
     メール・チャット・電話・オンライン会議セクション
     ------------------------------------------------------------------------ */
  function initCommunicationSection() {
    // Sub-tabs (Email / Chat / Phone / Online)
    const commTabs = Array.from(document.querySelectorAll("[data-comm-tab]"));
    const commPanels = Array.from(document.querySelectorAll("[data-comm-panel]"));

    commTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-comm-tab");
        commTabs.forEach((t) => {
          const active = t.getAttribute("data-comm-tab") === target;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        commPanels.forEach((p) => {
          p.hidden = p.getAttribute("data-comm-panel") !== target;
        });
      });
    });

    // Email templates
    const tplTabsEl = document.getElementById("email-tpl-tabs");
    const tplSubjectEl = document.getElementById("email-tpl-subject");
    const tplBodyEl = document.getElementById("email-tpl-body");
    const tplTagEl = document.getElementById("email-tpl-tag");
    const copyBtn = document.getElementById("email-copy-btn");

    if (!tplTabsEl || !tplBodyEl) return;
    let currentTpl = 0;

    function renderTpl() {
      const tpl = DATA.emailTemplates[currentTpl];
      tplTabsEl.innerHTML = DATA.emailTemplates
        .map(
          (item, idx) => `
            <button type="button" class="tpl-tab${idx === currentTpl ? " is-active" : ""}" data-tpl="${idx}" id="email-tpl-${item.id}">
              ${escapeHtml(item.title)}
            </button>
          `
        )
        .join("");

      tplTabsEl.querySelectorAll(".tpl-tab").forEach((b) => {
        b.addEventListener("click", () => {
          currentTpl = Number(b.getAttribute("data-tpl"));
          renderTpl();
        });
      });

      if (tplSubjectEl) tplSubjectEl.textContent = tpl.subject;
      if (tplBodyEl) tplBodyEl.textContent = tpl.body;
      if (tplTagEl) tplTagEl.textContent = tpl.tag;
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const tpl = DATA.emailTemplates[currentTpl];
        const full = `件名：${tpl.subject}\n\n${tpl.body}`;
        copyToClipboard(full, `「${tpl.title}」の件名と本文をコピーしました`);
      });
    }

    renderTpl();
  }

  /* ------------------------------------------------------------------------
     お辞儀の3角度 SVGイラスト
     ------------------------------------------------------------------------ */
  function buildBowingDiagramHtml() {
    const figures = [
      { angle: 15, name: "会釈（えしゃく）", use: "廊下でのすれ違い・入室", color: "#3B6488" },
      { angle: 30, name: "敬礼（けいれい）", use: "来客案内・商談の挨拶（基本）", color: "#1C3557" },
      { angle: 45, name: "最敬礼（さいけいれい）", use: "深い感謝・お詫び・見送り", color: "#A83B33" }
    ];

    return `
      <div class="bow-diagram-wrap">
        <div class="bow-diagram-grid">
          ${figures
            .map((f) => {
              // Waist pivot at (90, 128), legs down to (90, 190), torso length 58 tilted right by angle
              const rad = (f.angle * Math.PI) / 180;
              const torsoLen = 56;
              const shoulderX = 90 + Math.sin(rad) * torsoLen;
              const shoulderY = 128 - Math.cos(rad) * torsoLen;
              const headX = 90 + Math.sin(rad) * (torsoLen + 16);
              const headY = 128 - Math.cos(rad) * (torsoLen + 16);
              // Angle arc
              const arcR = 34;
              const arcEndX = 90 + Math.sin(rad) * arcR;
              const arcEndY = 128 - Math.cos(rad) * arcR;

              const labelX = f.angle === 15 ? 114 : 90 + Math.sin(rad * 0.52) * 48;
              const labelY = f.angle === 15 ? 46 : 128 - Math.cos(rad * 0.52) * 48;

              return `
                <div class="bow-card">
                  <svg viewBox="0 0 180 212" class="bow-svg" role="img" aria-label="${f.name} ${f.angle}度のお辞儀姿勢">
                    <!-- Floor -->
                    <line x1="28" y1="192" x2="152" y2="192" stroke="#C8BEAD" stroke-width="2"/>
                    <!-- Vertical reference axis -->
                    <line x1="90" y1="42" x2="90" y2="128" stroke="#9AA5B1" stroke-width="1.4" stroke-dasharray="4 3"/>
                    <!-- Angle arc -->
                    <path d="M 90 ${128 - arcR} A ${arcR} ${arcR} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}" fill="none" stroke="${f.color}" stroke-width="2.4"/>
                    <!-- Angle text -->
                    <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" fill="${f.color}" font-size="13" font-weight="700" text-anchor="middle">${f.angle}°</text>
                    <!-- Legs -->
                    <line x1="90" y1="128" x2="87" y2="190" stroke="#192332" stroke-width="6.5" stroke-linecap="round"/>
                    <line x1="90" y1="128" x2="93" y2="190" stroke="#192332" stroke-width="6.5" stroke-linecap="round"/>
                    <!-- Torso (straight back from waist) -->
                    <line x1="90" y1="128" x2="${shoulderX.toFixed(1)}" y2="${shoulderY.toFixed(1)}" stroke="${f.color}" stroke-width="8" stroke-linecap="round"/>
                    <!-- Arm hanging naturally -->
                    <line x1="${(90 + Math.sin(rad) * 44).toFixed(1)}" y1="${(128 - Math.cos(rad) * 44).toFixed(1)}" x2="${(90 + Math.sin(rad) * 20 + 6).toFixed(1)}" y2="${(128 - Math.cos(rad) * 20 + 24).toFixed(1)}" stroke="#4A5568" stroke-width="3.6" stroke-linecap="round"/>
                    <!-- Head aligned with spine -->
                    <circle cx="${headX.toFixed(1)}" cy="${headY.toFixed(1)}" r="12" fill="${f.color}"/>
                    <!-- Waist pivot dot -->
                    <circle cx="90" cy="128" r="3.5" fill="#E3C178"/>
                  </svg>
                  <div class="bow-caption">
                    <span class="bow-angle-pill" style="background:${f.color}">${f.angle}°</span>
                    <h4>${escapeHtml(f.name)}</h4>
                    <p>${escapeHtml(f.use)}</p>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     場面別・社会人マナーガイド（6タブ）
     ------------------------------------------------------------------------ */
  function initScenesGuide() {
    const tabsEl = document.getElementById("scenes-tabs");
    const contentEl = document.getElementById("scenes-content");
    if (!tabsEl || !contentEl) return;

    let activeIdx = 0;

    function render() {
      const scene = DATA.scenesGuide[activeIdx];
      tabsEl.innerHTML = DATA.scenesGuide
        .map(
          (item, idx) => `
            <button type="button" class="scene-tab${idx === activeIdx ? " is-active" : ""}" data-scene-idx="${idx}" id="guide-tab-${item.id}">
              ${escapeHtml(item.tabLabel)}
            </button>
          `
        )
        .join("");

      tabsEl.querySelectorAll(".scene-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeIdx = Number(btn.getAttribute("data-scene-idx"));
          render();
        });
      });

      const diagramHtml = scene.hasBowDiagram ? buildBowingDiagramHtml() : "";
      const cardsHtml = scene.cards
        .map(
          (card) => `
            <article class="guide-card">
              <span class="guide-card-badge">${escapeHtml(card.badge)}</span>
              <h4>${escapeHtml(card.title)}</h4>
              <ul class="check-list">
                ${card.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
              </ul>
            </article>
          `
        )
        .join("");

      contentEl.innerHTML = `
        <div class="scenes-panel-head">
          <h3>${escapeHtml(scene.title)}</h3>
          <p>${escapeHtml(scene.lead)}</p>
        </div>
        ${diagramHtml}
        <div class="guide-cards-grid">${cardsHtml}</div>
      `;
    }

    window.selectSceneGuide = function (guideId) {
      const idx = DATA.scenesGuide.findIndex((s) => s.id === guideId);
      if (idx >= 0) {
        activeIdx = idx;
        render();
      }
      const sec = document.getElementById("scenes");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    render();
  }

  /* ------------------------------------------------------------------------
     社会人マナー実践検定クイズ（全15問）
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const container = document.getElementById("quiz-container");
    if (!container) return;

    const categories = [
      { id: "all", label: "全15問（総合検定）" },
      { id: "seating", label: "上座・下座のみ（5問）" },
      { id: "meishi", label: "名刺交換のみ（3問）" },
      { id: "keigo", label: "敬語・メールのみ（4問）" },
      { id: "scenes", label: "訪問・服装・慶弔（3問）" }
    ];

    let activeCategory = "all";
    let questionPool = DATA.quizQuestions.slice();
    let idx = 0;
    let score = 0;
    let answered = false;
    let selectedOpt = -1;
    let wrongItems = [];
    let finished = false;

    function startQuiz(catId, customPool) {
      activeCategory = catId;
      questionPool =
        customPool ||
        (catId === "all"
          ? DATA.quizQuestions.slice()
          : DATA.quizQuestions.filter((q) => q.category === catId));
      idx = 0;
      score = 0;
      answered = false;
      selectedOpt = -1;
      wrongItems = [];
      finished = false;
      render();
    }

    function getRank(ratio) {
      if (ratio >= 0.9) return { grade: "Sランク · マナー師範代", msg: "どのビジネスシーンでも堂々と振る舞える完璧な所作知識です！" };
      if (ratio >= 0.75) return { grade: "Aランク · スマートビジネスパーソン", msg: "実務で困らない高いマナー力です。細かな例外ルールも押さえています。" };
      if (ratio >= 0.5) return { grade: "Bランク · 実用レベル", msg: "基本は身についています。間違えた設問だけ復習すれば現場でも安心です。" };
      return { grade: "Cランク · 基礎から総復習", msg: "上座・下座シミュレーターや名刺ステップ図解でポイントをおさらいしましょう！" };
    }

    function render() {
      const catBarHtml = `
        <div class="quiz-cat-bar" role="tablist" aria-label="クイズ出題カテゴリ">
          ${categories
            .map(
              (c) => `
                <button type="button" class="filter-chip${c.id === activeCategory ? " is-active" : ""}" data-qcat="${c.id}">
                  ${escapeHtml(c.label)}
                </button>
              `
            )
            .join("")}
        </div>
      `;

      if (finished) {
        const total = questionPool.length;
        const ratio = total > 0 ? score / total : 0;
        const rank = getRank(ratio);
        container.innerHTML = `
          ${catBarHtml}
          <div class="quiz-result">
            <span class="quiz-rank-badge">${escapeHtml(rank.grade)}</span>
            <h3>スコア：${score} / ${total} 問正解（正答率 ${Math.round(ratio * 100)}%）</h3>
            <p>${escapeHtml(rank.msg)}</p>
            <div class="quiz-result-actions">
              <button type="button" class="btn btn-primary" id="quiz-retry-all">もう一度挑戦する</button>
              ${
                wrongItems.length > 0
                  ? `<button type="button" class="btn btn-outline" id="quiz-retry-wrong">間違えた ${wrongItems.length} 問だけ復習する</button>`
                  : ""
              }
            </div>
          </div>
        `;
        bindCatBar();
        const retryAll = document.getElementById("quiz-retry-all");
        if (retryAll) retryAll.addEventListener("click", () => startQuiz(activeCategory));
        const retryWrong = document.getElementById("quiz-retry-wrong");
        if (retryWrong) retryWrong.addEventListener("click", () => startQuiz(activeCategory, wrongItems.slice()));
        return;
      }

      const q = questionPool[idx];
      const progressPct = Math.round(((idx + (answered ? 1 : 0)) / questionPool.length) * 100);

      container.innerHTML = `
        ${catBarHtml}
        <div class="quiz-card">
          <div class="quiz-meta">
            <span class="quiz-cat-pill">${escapeHtml(q.categoryLabel)}</span>
            <span class="quiz-progress-text">第 ${idx + 1} 問 / 全 ${questionPool.length} 問 · 現在 ${score} 問正解</span>
          </div>
          <div class="quiz-bar"><div class="quiz-bar-fill" style="width:${progressPct}%"></div></div>
          <h3 class="quiz-question">${escapeHtml(q.question)}</h3>
          <div class="quiz-options">
            ${q.options
              .map((opt, optIdx) => {
                let cls = "quiz-opt";
                if (answered) {
                  if (optIdx === q.answer) cls += " is-correct";
                  else if (optIdx === selectedOpt) cls += " is-wrong";
                  else cls += " is-muted";
                }
                const prefix = ["A", "B", "C", "D"][optIdx];
                return `
                  <button type="button" class="${cls}" data-opt="${optIdx}" ${answered ? "disabled" : ""}>
                    <span class="quiz-opt-letter">${prefix}</span>
                    <span class="quiz-opt-text">${escapeHtml(opt)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
          ${
            answered
              ? `
                <div class="quiz-feedback ${selectedOpt === q.answer ? "is-correct" : "is-wrong"}">
                  <strong>${selectedOpt === q.answer ? "○ 正解です！" : "× 不正解"}</strong>
                  <p>${escapeHtml(q.explanation)}</p>
                  <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">
                    ${idx + 1 < questionPool.length ? "次の問題へ →" : "結果を見る →"}
                  </button>
                </div>
              `
              : ""
          }
        </div>
      `;

      bindCatBar();

      container.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          selectedOpt = Number(btn.getAttribute("data-opt"));
          answered = true;
          if (selectedOpt === q.answer) {
            score += 1;
          } else {
            wrongItems.push(q);
          }
          render();
        });
      });

      const nextBtn = document.getElementById("quiz-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (idx + 1 < questionPool.length) {
            idx += 1;
            answered = false;
            selectedOpt = -1;
          } else {
            finished = true;
          }
          render();
        });
      }
    }

    function bindCatBar() {
      container.querySelectorAll("[data-qcat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          startQuiz(btn.getAttribute("data-qcat"));
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     ヒーロー クイック早引きボタン接続
     ------------------------------------------------------------------------ */
  function initQuickShortcuts() {
    document.querySelectorAll("[data-quick-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-quick-action");
        if (action.startsWith("seating:")) {
          const id = action.split(":")[1];
          if (typeof window.selectSeatingScene === "function") {
            window.selectSeatingScene(id);
          }
        } else if (action.startsWith("meishi:")) {
          const step = Number(action.split(":")[1]);
          if (typeof window.selectMeishiStep === "function") {
            window.selectMeishiStep(step);
          }
        } else if (action.startsWith("keigo:")) {
          const cat = action.split(":")[1];
          if (typeof window.selectKeigoCategory === "function") {
            window.selectKeigoCategory(cat);
          }
        } else if (action.startsWith("scene:")) {
          const id = action.split(":")[1];
          if (typeof window.selectSceneGuide === "function") {
            window.selectSceneGuide(id);
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    if (typeof window.initBMSeatingSimulator === "function") {
      window.initBMSeatingSimulator();
    }
    initMeishiGuide();
    initKeigoDict();
    initCommunicationSection();
    initScenesGuide();
    initQuiz();
    initQuickShortcuts();
    if (typeof window.initBMVisitorCounter === "function") {
      window.initBMVisitorCounter();
    }
  });
})();
