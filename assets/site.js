/* Almou Cargo: shared site script.
   Loads content.json, picks the language (FR by default), renders the parts every page shares
   (wordmark, language switch, menu, footer, WhatsApp button, analytics) and the page-specific
   blocks (home sections, About, Legal notice). Exposes window.ALMOU for the home page engine. */
(() => {
  'use strict';
  const D = document, H = D.documentElement;
  const qs = new URLSearchParams(location.search);
  const PREVIEW = qs.get('preview') === '1';
  const PAGE = (D.body && D.body.dataset.page) || 'home';
  const LANGS = ['fr', 'en'];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  let lang = LANGS.includes(qs.get('lang')) ? qs.get('lang') : (LANGS.includes(store.get('almou-lang')) ? store.get('almou-lang') : 'fr');
  let content = null;

  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const list = v => Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]);
  const digits = s => String(s || '').replace(/[^\d]/g, '');
  const tel = s => 'tel:+' + digits(s);
  const nm = (o, base) => (lang === 'en' ? (o[base + 'En'] || o[base + 'Fr']) : (o[base + 'Fr'] || o[base + 'En'])) || '';
  const num = (v, d = 0) => Number(v).toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const onHome = PAGE === 'home';
  // links written as "#section" point to the home page when used on a sub-page
  const href = h => (!h ? '#' : (h.charAt(0) === '#' && !onHome) ? 'index.html' + h : h);
  const safeUrl = u => /^(https?:|mailto:|tel:|#|[\w./-]+(\.html)?(#[\w-]*)?$)/i.test(String(u || '').trim()) ? String(u).trim() : '#';

  H.classList.add('js');
  const ICONS = {
    plane: '<path d="M19 4C20.4 4 21 5.6 21 7V15L33 22V25L21 21.5V28.5L24.5 31V33.5L19 32L13.5 33.5V31L17 28.5V21.5L5 25V22L17 15V7C17 5.6 17.6 4 19 4Z"/>',
    ship: '<path d="M5 23H33L29.5 29H8.5Z"/><path d="M10 23V16H19V23"/><path d="M13 16V12H16V16"/><path d="M22 23V18H29V23"/><path d="M4 33.5Q7.75 31 11.5 33.5T19 33.5T26.5 33.5T34 33.5"/>',
    customs: '<path d="M10 4.5H24L30 10.5V33.5H10Z"/><path d="M24 4.5V10.5H30"/><path d="M14.5 20.5L18 24L25 16.5"/><path d="M14.5 28.5H25.5"/>',
    warehouse: '<path d="M4 15L19 6L34 15"/><path d="M7 13.5V33H31V13.5"/><path d="M13 33V21H25V33"/><path d="M13 25H25M13 29H25"/>',
    crane: '<path d="M19 3.5V8"/><path d="M16 8H22V12H16Z"/><path d="M19 12V15.5C19 17.6 22.2 17.6 22.2 15.5"/><path d="M19 18L9.5 25.5M19 18L28.5 25.5"/><path d="M7.5 25.5H30.5V33.5H7.5Z"/><path d="M15 25.5V33.5M23 25.5V33.5"/>',
    truck: '<path d="M3.5 10.5H23.5V27.5H3.5Z"/><path d="M23.5 15.5H30L34.5 21V27.5H23.5"/><circle cx="10" cy="29" r="3"/><circle cx="28" cy="29" r="3"/>',
    rail: '<path d="M11 4.5H27C29.5 4.5 31 6 31 8.5V24.5C31 26.5 29.5 28 27.5 28H10.5C8.5 28 7 26.5 7 24.5V8.5C7 6 8.5 4.5 11 4.5Z"/><path d="M7 17H31"/><path d="M12.5 22.5H13.5M24.5 22.5H25.5"/><path d="M12 28L8 34M26 28L30 34M10 31.5H28"/>',
    box: '<path d="M19 4.5L33 11.5V26.5L19 33.5L5 26.5V11.5Z"/><path d="M5 11.5L19 18.5L33 11.5M19 18.5V33.5"/><path d="M12 8L26 15"/>',
    globe: '<circle cx="19" cy="19" r="14.5"/><path d="M4.5 19H33.5"/><path d="M19 4.5C23 8.5 25 13.5 25 19S23 29.5 19 33.5C15 29.5 13 24.5 13 19S15 8.5 19 4.5Z"/>',
    clock: '<circle cx="19" cy="19" r="14.5"/><path d="M19 10V19L25 23"/>',
    shield: '<path d="M19 4L31 8.5V18C31 25.5 26 30.5 19 34C12 30.5 7 25.5 7 18V8.5Z"/><path d="M13.5 19L17.5 23L25 15"/>',
    chart: '<path d="M5 33.5H33"/><path d="M9 28V20M16 28V13M23 28V17M30 28V7"/>',
    pin: '<path d="M19 34C19 34 30 23.5 30 15.5C30 9.4 25.1 4.5 19 4.5S8 9.4 8 15.5C8 23.5 19 34 19 34Z"/><circle cx="19" cy="15.5" r="4"/>',
    phone: '<path d="M9 5H14.5L17 12L13.5 14.5C15 18 20 23 23.5 24.5L26 21L33 23.5V29C33 31.2 31.2 33 29 33C17 33 5 21 5 9C5 6.8 6.8 5 9 5Z"/>',
    mail: '<path d="M5 9.5H33V29.5H5Z"/><path d="M5 10L19 21L33 10"/>'
  };
  const icon = k => `<svg viewBox="0 0 38 38" aria-hidden="true">${ICONS[k] || ICONS.box}</svg>`;
  const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#f26b1d"/><rect x="8" y="13" width="24" height="15" rx="2" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M14 16.5v8M20 16.5v8M26 16.5v8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 6.9L3.2 29l6.6-1.7c1.9 1 4 1.6 6.2 1.6 7.2 0 13-5.7 13-12.8C29 8.7 23.2 3 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.8C5.1 9.9 10 5.2 16 5.2s10.9 4.7 10.9 10.6S22 26.6 16 26.6zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 .8.3 1.5.5 2 .7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';

  /* ---------------- view for the home page engine ---------------- */
  function view() {
    if (!content) return null;
    const L = content[lang] || content.fr || {}, S = content.settings || {};
    const g = S.globe || {}, md = S.media || {};
    const v = JSON.parse(JSON.stringify(L));
    v.lang = lang;
    v.brand = S.brand;
    v.globe = {
      startLon: g.startLon, speed: g.speed, motion: g.motion, swayAmplitude: g.swayAmplitude, swayPeriod: g.swayPeriod, routes: g.routes,
      cities: list(g.cities).map(c => ({ name: nm(c, 'name'), lat: c.lat, lon: c.lon, label: c.label }))
    };
    v.stats = Object.assign({}, v.stats, { photo: md.photo });
    if (Array.isArray(v.nav)) v.nav = v.nav.map(n => ({ label: n.label, href: href(safeUrl(n.href)) }));
    return v;
  }

  /* ---------------- shared pieces ---------------- */
  const L = () => (content && (content[lang] || content.fr)) || {};
  const S = () => (content && content.settings) || {};
  const waLink = text => {
    const n = digits((S().contact || {}).whatsapp);
    return n ? `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}` : '';
  };

  function renderBrand() {
    const brand = S().brand || 'Almou Cargo';
    const parts = brand.trim().split(/\s+/);
    $$('.wm').forEach(w => { w.innerHTML = `${MARK}<span><b>${esc(parts[0])}</b>${parts.length > 1 ? ` <i>${esc(parts.slice(1).join(' '))}</i>` : ''}</span>`; w.setAttribute('aria-label', brand); });
  }

  function renderLangSwitches() {
    $$('.lang-sw').forEach(sw => {
      sw.innerHTML = LANGS.map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lang}" lang="${l}" title="${l === 'fr' ? 'Français' : 'English'}">${l.toUpperCase()}</button>`).join('<span>/</span>');
    });
  }
  D.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.lang-sw button[data-l]');
    if (b && b.dataset.l !== lang) setLang(b.dataset.l);
  });

  function renderMenu() {
    const ui = L().ui || {}, nav = list(L().nav), c = S().contact || {};
    $$('.menu-btn').forEach(b => { b.textContent = ui.menu || 'Menu'; });
    let m = $('.mnav');
    if (!m) {
      m = D.createElement('div');
      m.className = 'mnav'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      D.body.appendChild(m);
    }
    const phone = list(c.phones)[0];
    m.setAttribute('aria-label', ui.menu || 'Menu');
    m.innerHTML = `<div class="mnav-top"><a class="wm" href="${onHome ? '#top' : 'index.html'}"></a><button type="button" class="mnav-close">${esc(ui.close || 'Fermer')}</button></div>
      <ul>${nav.map(n => `<li><a href="${esc(href(safeUrl(n.href)))}">${esc(n.label)}</a></li>`).join('')}</ul>
      <div class="mnav-foot"><a class="pbtn" href="${esc(href('#devis'))}">${esc((L().hero || {}).ctaPrimary || '')}</a><div class="lang-sw"></div>
        ${phone ? `<a href="${tel(phone.number)}">${esc(phone.number)}</a>` : ''}
        ${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}</div>`;
    renderBrand(); renderLangSwitches();
  }
  function openMenu() { const m = $('.mnav'); if (!m) return; m.hidden = false; D.body.style.overflow = 'hidden'; const c = $('.mnav-close'); c && c.focus(); }
  function closeMenu() { const m = $('.mnav'); if (!m || m.hidden) return; m.hidden = true; D.body.style.overflow = ''; }
  D.addEventListener('click', e => {
    if (e.target.closest('.menu-btn')) { e.preventDefault(); openMenu(); return; }
    if (e.target.closest('.mnav-close') || e.target.closest('.mnav ul a') || e.target.closest('.mnav-foot .pbtn') || (e.target.closest('.mnav .wm'))) closeMenu();
  });
  D.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  function renderFooter() {
    const f = $('#footer'); if (!f) return;
    const l = L(), ft = l.footer || {}, c = S().contact || {};
    const year = new Date().getFullYear();
    f.innerHTML = `<div class="ftr-in">
      <div><a class="wm" href="${onHome ? '#top' : 'index.html'}"></a><p class="tg">${esc(ft.tagline)}</p></div>
      <div><h4>${esc(ft.navTitle)}</h4><ul>${list(l.nav).map(n => `<li><a href="${esc(href(safeUrl(n.href)))}">${esc(n.label)}</a></li>`).join('')}</ul></div>
      <div><h4>${esc(ft.contactTitle)}</h4><ul>
        ${list(c.phones).map(p => `<li><a href="${tel(p.number)}">${esc(p.number)}</a></li>`).join('')}
        ${c.email ? `<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : ''}
        ${list(c.social).map(s => `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}
      </ul></div>
      <div><h4>${esc(ft.legalTitle)}</h4><ul>
        <li><a href="a-propos.html">${esc(ft.aboutLink)}</a></li>
        <li><a href="mentions-legales.html">${esc(ft.legalLink)}</a></li>
      </ul></div>
    </div>
    <div class="ftr-bot"><span>© ${year} ${esc(S().brand || 'Almou Cargo')}. ${esc(ft.rights)}</span><span class="lang-sw"></span></div>`;
  }

  function renderWhatsApp() {
    const ui = L().ui || {}, link = waLink(ui.whatsappMessage);
    let a = $('.wa-fab');
    if (!link) { if (a) a.remove(); return; }
    if (!a) { a = D.createElement('a'); a.className = 'wa-fab'; a.target = '_blank'; a.rel = 'noopener'; D.body.appendChild(a); a.addEventListener('click', () => track('WhatsApp')); }
    a.href = link;
    a.setAttribute('aria-label', ui.whatsapp || 'WhatsApp');
    a.innerHTML = WA_ICON + `<span>${esc(ui.whatsapp || 'WhatsApp')}</span>`;
  }

  function renderMeta() {
    const l = L();
    const m = PAGE === 'about' ? (l.about || {}).meta : PAGE === 'legal' ? (l.legal || {}).meta : l.meta;
    if (m && m.title) D.title = m.title;
    if (m && m.description != null) { const md = $('meta[name="description"]'); if (md) md.setAttribute('content', m.description); }
    H.lang = lang;
  }

  /* ---------------- header (every page) ---------------- */
  function renderHeader() {
    const h = $('header.top'); if (!h) return;
    const nav = list(L().nav), hero = L().hero || {};
    h.innerHTML = `<div class="top-in"><a class="wm" href="${onHome ? '#top' : 'index.html'}"></a>
      <nav class="top-nav" aria-label="Menu">${nav.map(n => { const u = href(safeUrl(n.href)); const cur = PAGE === 'about' && /a-propos\.html$/.test(u); return `<a href="${esc(u)}"${cur ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`; }).join('')}</nav>
      <div class="top-tools"><div class="lang-sw"></div>
        <a class="pbtn sm top-cta" href="${esc(href('#devis'))}">${esc(hero.ctaPrimary || '')}</a>
        <button type="button" class="menu-btn"></button></div></div>`;
  }
  const onScroll = () => { const h = $('header.top'); if (h) h.classList.toggle('scrolled', scrollY > 8); };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- section heads ---------------- */
  function head(o, center) {
    return `<div class="${center ? 'head-c' : 'head'}"><p class="ov">${esc(o.overline)}</p><h2 class="ttl">${esc(o.title)}</h2>${o.intro ? `<p class="lead-p">${esc(o.intro)}</p>` : ''}</div>`;
  }
  const joinLines = v => list(v).join(' ').replace(/\s+/g, ' ').trim();

  /* ---------------- home: hero ---------------- */
  function renderHero() {
    const el = $('.hero .copy'); if (!el) return;
    const h = L().hero || {}, dests = list(S().destinations);
    const lines = list(h.headline);
    el.innerHTML = `<p class="ov">${esc(h.overline)}</p>
      <h1>${lines.map(l => `<span class="ln">${esc(l)}</span>`).join(' ')}</h1>
      <p class="lede">${esc(h.lede)}</p>
      <div class="btns"><a class="pbtn" href="#devis">${esc(h.ctaPrimary)}</a>${h.ctaSecondary ? `<a class="pbtn ghost" href="#services">${esc(h.ctaSecondary)}</a>` : ''}</div>
      ${dests.length ? `<div class="dests">${dests.map(d => `<div class="dest"><i>${icon('ship')}</i><div><b>${esc(nm(d, 'name'))}</b>${+d.maxDays > 0 && h.destDays ? `<small>${esc(String(h.destDays).replace('{n}', num(+d.maxDays)))}</small>` : ''}</div></div>`).join('')}</div>` : ''}`;
  }

  /* ---------------- home: presentation + key figures ---------------- */
  function renderPresentation() {
    const el = $('#presentation'); if (!el) return;
    const st = L().stats || {}, md = S().media || {};
    const items = list(st.items);
    el.innerHTML = `<div class="wrap">
      <div class="intro-grid">
        <div class="photo rv" role="img" aria-label="${esc(st.photoAlt)}">${md.photo ? `<div style="background-image:url('${esc(String(md.photo).replace(/'/g, '%27'))}')"></div>` : ''}${st.photoTag ? `<span class="tag">${esc(st.photoTag)}</span>` : ''}</div>
        <div class="intro-txt rv">
          ${st.overline ? `<p class="ov">${esc(st.overline)}</p>` : ''}
          <h2 class="ttl">${esc(joinLines(st.headline))}</h2>
          ${list(st.intro).map(p => `<p class="ps">${esc(p)}</p>`).join('')}
          <div class="acts">${st.linkNetwork ? `<a class="pbtn" href="#devis">${esc(st.linkNetwork)}</a>` : ''}${st.linkServices ? `<a class="pbtn line" href="#services">${esc(st.linkServices)}</a>` : ''}</div>
        </div>
      </div>
      ${items.length ? `<ul class="figs">${items.map(it => {
        const val = String(it.value == null ? '' : it.value), isNum = it.count && /^-?\d+(\.\d+)?$/.test(val.trim());
        return `<li class="fig rv"><div class="n"${isNum ? ` data-to="${esc(val)}" data-dec="${+it.decimals || 0}" data-pre="${esc(it.prefix || '')}" data-suf="${esc(it.suffix || '')}"` : ''}>${esc((it.prefix || '') + (isNum ? num(+val, +it.decimals || 0) : val) + (it.suffix || ''))}</div><div class="c">${esc(it.caption)}</div></li>`;
      }).join('')}</ul>` : ''}
    </div>`;
  }
  function countUp(el) {
    const to = +el.dataset.to, dec = +el.dataset.dec || 0, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (!isFinite(to) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + num(to * e, dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- home: services ---------------- */
  function renderServices() {
    const el = $('#services'); if (!el) return;
    const sv = L().services || {};
    el.innerHTML = `<div class="wrap">
      ${head({ overline: sv.giant, title: joinLines(sv.headline), intro: list(sv.paragraphs).join(' ') }, true)}
      <div class="svc-grid">
        ${list(sv.cards).map(cd => `<article class="svc rv"><div class="ic">${icon(cd.icon)}</div><h3>${esc(joinLines(cd.title))}</h3><p>${esc(cd.body)}</p></article>`).join('')}
        ${sv.ctaTitle || sv.pill ? `<article class="svc cta rv"><h3>${esc(sv.ctaTitle)}</h3>${sv.ctaText ? `<p>${esc(sv.ctaText)}</p>` : ''}<div class="sp"></div>${sv.pill ? `<a class="pbtn" href="#devis">${esc(sv.pill)}</a>` : ''}</article>` : ''}
      </div></div>`;
  }

  /* ---------------- home: how it works ---------------- */
  function renderHow() {
    const el = $('#fonctionnement'); if (!el) return;
    const h = L().how || {}, steps = list(h.steps);
    el.innerHTML = `<div class="wrap">${head(h, true)}<ol class="how-steps" style="--n:${Math.max(1, steps.length)}">${steps.map((s, i) => `<li class="rv"><div class="how-n">${i + 1}</div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('')}</ol></div>`;
  }

  /* ---------------- home: volume calculator ---------------- */
  const calcState = { rows: [{ l: 60, w: 40, h: 40, q: 10 }], dest: 0 };
  function renderCalc() {
    const el = $('#calculateur'); if (!el) return;
    const c = L().calc || {}, lb = c.labels || {};
    const dests = list(S().destinations);
    el.innerHTML = `<div class="wrap">` + head(c) + `<div class="calc-grid">
      <div class="calc-box calc-rows">
        <div class="calc-list"></div>
        <button type="button" class="calc-add">+ ${esc(String(lb.addRow || '').replace(/^\+\s*/, ''))}</button>
      </div>
      <aside class="calc-res" aria-live="polite">
        <div><div class="k">${esc(lb.total)}</div><div class="calc-vol"><span class="cv">0</span><small>m³</small></div></div>
        ${dests.length ? `<label class="fld"><span>${esc(lb.destination)}</span><select class="calc-dest">${dests.map((d, i) => `<option value="${i}">${esc(nm(d, 'name'))}</option>`).join('')}</select></label>` : ''}
        <div><div class="k">${esc(lb.estimate)}</div><div class="calc-price"></div></div>
        <div class="calc-hint"></div>
        <div class="bars"></div>
        <a class="pbtn" href="#devis" data-calc-cta>${esc(lb.cta)}</a>
        <p class="calc-note">${esc(lb.disclaimer)}</p>
      </aside></div></div>`;
    const sel = $('.calc-dest', el); if (sel) { sel.value = String(Math.min(calcState.dest, dests.length - 1)); }
    drawCalcRows(); updateCalc();
  }
  function drawCalcRows() {
    const box = $('#calculateur .calc-list'); if (!box) return;
    const lb = (L().calc || {}).labels || {};
    box.className = 'calc-list calc-rows';
    box.innerHTML = calcState.rows.map((r, i) => `<div class="calc-row" data-i="${i}">
      <label class="fld"><span>${esc(lb.length)}</span><input type="number" inputmode="decimal" min="0" step="any" data-k="l" value="${r.l}"></label>
      <label class="fld"><span>${esc(lb.width)}</span><input type="number" inputmode="decimal" min="0" step="any" data-k="w" value="${r.w}"></label>
      <label class="fld"><span>${esc(lb.height)}</span><input type="number" inputmode="decimal" min="0" step="any" data-k="h" value="${r.h}"></label>
      <label class="fld"><span>${esc(lb.qty)}</span><input type="number" inputmode="numeric" min="1" step="1" data-k="q" value="${r.q}"></label>
      <button type="button" class="calc-del" aria-label="${esc(lb.remove)}" title="${esc(lb.remove)}" ${calcState.rows.length < 2 ? 'disabled' : ''}>×</button>
    </div>`).join('');
  }
  const calcTotal = () => calcState.rows.reduce((t, r) => {
    const v = (Math.max(0, +r.l || 0) * Math.max(0, +r.w || 0) * Math.max(0, +r.h || 0)) / 1e6 * Math.max(0, Math.round(+r.q || 0));
    return t + v;
  }, 0);
  function updateCalc() {
    const el = $('#calculateur'); if (!el) return;
    const lb = (L().calc || {}).labels || {}, cs = S().calculator || {};
    const dests = list(S().destinations), d = dests[calcState.dest] || {};
    const total = calcTotal();
    $('.cv', el).textContent = num(total, total < 10 ? 3 : 2);
    const price = +d.pricePerCbm || 0, billable = Math.max(total, +cs.minCbm || 0);
    const pe = $('.calc-price', el);
    if (price > 0 && total > 0) { pe.className = 'calc-price'; pe.textContent = `≈ ${num(Math.round(billable * price))} ${cs.currency || ''}`.trim(); }
    else { pe.className = 'calc-price na'; pe.textContent = lb.priceOnRequest || ''; }
    const cont = list(cs.containers).filter(c => +c.cbm > 0);
    const small = cont.length ? total < cont[0].cbm * 0.5 : true;
    $('.calc-hint', el).textContent = total > 0 ? (small ? lb.groupageHint : lb.containerHint) || '' : '';
    $('.bars', el).innerHTML = cont.map(c => {
      const pct = total / c.cbm * 100;
      return `<div class="bar${pct > 100 ? ' over' : ''}"><div><span>${esc(lb.fill)} ${esc(c.name)} (≈ ${num(c.cbm)} m³)</span><span>${num(Math.min(pct, 999))} %</span></div><i><b style="width:${Math.min(100, pct).toFixed(1)}%"></b></i></div>`;
    }).join('');
  }
  D.addEventListener('input', e => {
    const inp = e.target.closest && e.target.closest('#calculateur .calc-row input');
    if (!inp) return;
    const i = +inp.closest('.calc-row').dataset.i;
    calcState.rows[i][inp.dataset.k] = inp.value === '' ? '' : +inp.value;
    updateCalc();
  });
  D.addEventListener('change', e => {
    if (e.target.matches && e.target.matches('.calc-dest')) { calcState.dest = +e.target.value; updateCalc(); }
  });
  D.addEventListener('click', e => {
    if (e.target.closest('.calc-add')) {
      calcState.rows.push({ l: '', w: '', h: '', q: 1 }); drawCalcRows(); updateCalc();
      const ins = $$('#calculateur .calc-row:last-child input'); ins[0] && ins[0].focus();
    } else if (e.target.closest('.calc-del')) {
      const i = +e.target.closest('.calc-row').dataset.i;
      calcState.rows.splice(i, 1); drawCalcRows(); updateCalc();
    } else if (e.target.closest('[data-calc-cta]')) {
      // carry the volume and destination into the quote form
      const f = $('#qform');
      if (f) {
        const t = calcTotal();
        if (t > 0) f.elements.volume.value = (Math.round(t * 1000) / 1000).toString();
        if (f.elements.destination) f.elements.destination.value = String(calcState.dest);
      }
    }
  });

  /* ---------------- home: quote form ---------------- */
  function renderQuote() {
    const el = $('#devis'); if (!el) return;
    const q = L().quote || {}, lb = q.labels || {}, c = S().contact || {};
    const dests = list(S().destinations);
    const phone = list(c.phones)[0];
    const keep = {};
    const old = $('#qform');
    if (old) for (const e of old.elements) if (e.name) keep[e.name] = e.type === 'checkbox' ? e.checked : e.value;
    el.innerHTML = `<div class="wrap"><div class="quote-grid">
      <div class="quote-side">${head(q)}
        ${waLink() ? `<a class="pbtn wa" href="${esc(waLink((L().ui || {}).whatsappMessage))}" target="_blank" rel="noopener">${WA_ICON} WhatsApp</a>` : ''}
        ${phone ? `<div class="qphone"><i>${icon('phone')}</i><div><a href="${tel(phone.number)}">${esc(phone.number)}</a><small>${esc(nm(phone, 'label'))}</small></div></div>` : ''}
      </div>
      <form class="qform" id="qform" novalidate>
        <label class="fld"><span>${esc(lb.name)} *</span><input name="name" autocomplete="name" required></label>
        <label class="fld"><span>${esc(lb.phone)} *</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
        <label class="fld"><span>${esc(lb.email)}</span><input name="email" type="email" autocomplete="email"></label>
        <label class="fld"><span>${esc(lb.destination)}</span><select name="destination">${dests.map((d, i) => `<option value="${i}">${esc(nm(d, 'name'))}</option>`).join('')}</select></label>
        <label class="fld"><span>${esc(lb.mode)}</span><select name="mode">${list(lb.modeOptions).map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
        <label class="fld"><span>${esc(lb.goods)}</span><input name="goods"></label>
        <label class="fld"><span>${esc(lb.volume)}</span><input name="volume" type="number" min="0" step="any" inputmode="decimal"></label>
        <label class="fld"><span>${esc(lb.weight)}</span><input name="weight" type="number" min="0" step="any" inputmode="decimal"></label>
        <label class="fld"><span>${esc(lb.date)}</span><input name="date" type="date"></label>
        <label class="qcheck full"><input type="checkbox" name="sourcing"> <span>${esc(lb.sourcing)}</span></label>
        <label class="fld full"><span>${esc(lb.message)}</span><textarea name="message" rows="4"></textarea></label>
        <div class="qacts full">
          ${waLink() ? `<button type="submit" class="pbtn wa" data-via="wa">${WA_ICON} ${esc(lb.sendWhatsapp)}</button>` : ''}
          <button type="submit" class="pbtn line" data-via="email">${esc(lb.sendEmail)}</button>
        </div>
        <p class="qmsg full" role="status" aria-live="polite"></p>
        <p class="qpriv full">${esc(lb.privacy)} <a href="mentions-legales.html">${esc((L().footer || {}).legalLink || '')}</a></p>
      </form></div></div>`;
    const f = $('#qform');
    for (const [k, v] of Object.entries(keep)) { const e = f.elements[k]; if (!e) continue; if (e.type === 'checkbox') e.checked = v; else e.value = v; }
  }
  function quoteData(f) {
    const lb = (L().quote || {}).labels || {}, dests = list(S().destinations);
    const val = k => (f.elements[k] && f.elements[k].value || '').trim();
    const d = dests[+val('destination')];
    return [
      [lb.name, val('name')], [lb.phone, val('phone')], [lb.email, val('email')],
      [lb.destination, d ? nm(d, 'name') : ''], [lb.mode, val('mode')], [lb.goods, val('goods')],
      [lb.volume, val('volume')], [lb.weight, val('weight')], [lb.date, val('date')],
      [lb.sourcing, f.elements.sourcing && f.elements.sourcing.checked ? (lb.yes || '✓') : ''],
      [lb.message, val('message')]
    ].filter(([k, v]) => k && v).map(([k, v]) => [String(k).replace(/\s*\*$/, ''), v]);
  }
  function validQuote(f) {
    const lb = (L().quote || {}).labels || {};
    let ok = true;
    ['name', 'phone'].forEach(k => {
      const e = f.elements[k], wrap = e.closest('.fld');
      const bad = !e.value.trim();
      wrap.classList.toggle('bad', bad);
      let m = wrap.querySelector('.err');
      if (bad && !m) { m = D.createElement('span'); m.className = 'err'; m.textContent = lb.required || ''; wrap.appendChild(m); }
      if (!bad && m) m.remove();
      if (bad && ok) { e.focus(); ok = false; }
    });
    return ok;
  }
  D.addEventListener('submit', async e => {
    const f = e.target; if (f.id !== 'qform') return;
    e.preventDefault();
    const via = (e.submitter && e.submitter.dataset.via) || 'wa';
    if (!validQuote(f)) return;
    const q = L().quote || {}, lb = q.labels || {}, msg = $('.qmsg', f);
    const rows = quoteData(f);
    if (via === 'wa') {
      const text = (lb.waIntro || '') + '\n' + rows.map(([k, v]) => `• ${k} : ${v}`).join('\n');
      track('Devis WhatsApp');
      window.open(waLink(text), '_blank', 'noopener');
      return;
    }
    const fs = S().forms || {}, to = (S().contact || {}).email;
    const subject = `${S().brand || 'Almou Cargo'} · ${q.title || 'Devis'} · ${(rows[0] || [])[1] || ''}`;
    if (fs.web3formsKey || fs.formspreeUrl) {
      const btn = e.submitter; const label = btn.textContent;
      btn.disabled = true; btn.textContent = lb.sending || '…';
      msg.className = 'qmsg full'; msg.textContent = '';
      try {
        const payload = Object.fromEntries(rows);
        let r;
        if (fs.web3formsKey) {
          r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(Object.assign({ access_key: fs.web3formsKey, subject, from_name: S().brand || 'Almou Cargo' }, payload, f.elements.email.value ? { replyto: f.elements.email.value } : {})) });
        } else {
          r = await fetch(fs.formspreeUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.assign({ _subject: subject }, payload, f.elements.email.value ? { _replyto: f.elements.email.value } : {})) });
        }
        if (!r.ok) throw new Error(r.status);
        msg.className = 'qmsg full ok'; msg.textContent = lb.success || '';
        track('Devis e-mail');
        f.reset();
      } catch (err) {
        msg.className = 'qmsg full err'; msg.textContent = lb.error || '';
      }
      btn.disabled = false; btn.textContent = label;
    } else if (to) {
      track('Devis e-mail');
      location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(rows.map(([k, v]) => `${k} : ${v}`).join('\n'))}`;
    }
  });
  D.addEventListener('input', e => {
    const w = e.target.closest && e.target.closest('#qform .fld.bad');
    if (w && e.target.value.trim()) { w.classList.remove('bad'); const m = w.querySelector('.err'); m && m.remove(); }
  });

  /* ---------------- home: FAQ ---------------- */
  function renderFaq() {
    const el = $('#faq'); if (!el) return;
    const f = L().faq || {};
    el.innerHTML = `<div class="wrap"><div class="faq-grid"><div>${head(f)}</div><div class="faq-list">${list(f.items).map((it, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(it.q)}</summary><p>${esc(it.a)}</p></details>`).join('')}</div></div></div>`;
  }

  /* ---------------- home: contact ---------------- */
  function renderContact() {
    const el = $('#contact'); if (!el) return;
    const k = L().contact || {}, c = S().contact || {};
    const wa = waLink((L().ui || {}).whatsappMessage);
    el.innerHTML = `<div class="wrap">${head(k)}
      <div class="contact-cards">
        ${c.address ? `<div class="ccard rv"><div class="ci">${icon('pin')}</div><div class="k">${esc(k.addressLabel)}</div><p>${esc(c.address)}</p>${c.mapsUrl ? `<a class="lnk" href="${esc(safeUrl(c.mapsUrl))}" target="_blank" rel="noopener">${esc(k.mapLink)} ↗</a>` : ''}</div>` : ''}
        ${list(c.phones).length ? `<div class="ccard rv"><div class="ci">${icon('phone')}</div><div class="k">${esc(k.phonesLabel)}</div>${list(c.phones).map(p => `<div class="cph"><a href="${tel(p.number)}">${esc(p.number)}</a><small>${esc(nm(p, 'label'))}</small></div>`).join('')}</div>` : ''}
        <div class="ccard rv"><div class="ci">${icon('mail')}</div>
          ${c.email ? `<div class="k">${esc(k.emailLabel)}</div><a class="lnk" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}
          ${list(c.social).length ? `<div class="gap"></div><div class="k">${esc(k.socialLabel)}</div>${list(c.social).map(s => `<a class="lnk" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>`).join('')}` : ''}
          ${k.hours ? `<div class="gap"></div><div class="k">${esc(k.hoursLabel)}</div><p>${esc(k.hours)}</p>` : ''}
        </div>
      </div>
      <div class="acts">
        ${wa ? `<a class="pbtn wa" href="${esc(wa)}" target="_blank" rel="noopener">${WA_ICON} WhatsApp</a>` : ''}
        <a class="pbtn ghost" href="#devis">${esc((L().hero || {}).ctaPrimary || '')}</a>
      </div></div>`;
  }

  /* ---------------- sub-pages ---------------- */
  function renderAbout() {
    const el = $('#page'); if (!el || PAGE !== 'about') return;
    const a = L().about || {}, md = S().media || {}, photo = md.aboutPhoto || md.photo;
    el.innerHTML = `<section class="page-hero"><div class="wrap"><p class="ov">${esc(a.overline)}</p><h1 class="ttl">${esc(a.title)}</h1><p class="lead-p">${esc(a.lede)}</p></div></section>
      <div class="page-body wrap">
        ${photo ? `<div class="about-ph" role="img" aria-label="${esc(a.photoAlt)}"><div style="background-image:url('${esc(String(photo).replace(/'/g, '%27'))}')"></div></div>` : ''}
        <div class="about-grid">${list(a.sections).map(s => `<section class="about-sec rv"><h2>${esc(s.title)}</h2>${list(s.paragraphs).map(p => `<p>${esc(p)}</p>`).join('')}</section>`).join('')}</div>
        ${list(a.commitments).length ? `<section class="commit"><h2 class="ttl">${esc(a.commitmentsTitle)}</h2><ul>${list(a.commitments).map(c => `<li class="rv">${esc(c)}</li>`).join('')}</ul></section>` : ''}
        <section class="cta-box"><div><h2>${esc(a.ctaTitle)}</h2><p>${esc(a.ctaText)}</p></div>
          <div class="acts"><a class="pbtn" href="index.html#devis">${esc(a.ctaButton)}</a>${waLink() ? `<a class="pbtn wa" href="${esc(waLink((L().ui || {}).whatsappMessage))}" target="_blank" rel="noopener">${WA_ICON} WhatsApp</a>` : ''}</div></section>
      </div>`;
  }
  function renderLegal() {
    const el = $('#page'); if (!el || PAGE !== 'legal') return;
    const g = L().legal || {};
    el.innerHTML = `<section class="page-hero"><div class="wrap"><p class="ov">${esc(g.overline)}</p><h1 class="ttl">${esc(g.title)}</h1>${g.updated ? `<p class="legal-upd">${esc(g.updated)}</p>` : ''}</div></section>
      <div class="page-body wrap"><div class="legal-wrap">${list(g.sections).map(s => `<section class="legal-sec"><h2>${esc(s.title)}</h2>${list(s.paragraphs).map(p => `<p>${esc(p)}</p>`).join('')}</section>`).join('')}</div></div>`;
  }

  /* ---------------- structured data (search engines) ---------------- */
  function renderJsonLd() {
    let s = $('#ld'); if (!s) { s = D.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld'; D.head.appendChild(s); }
    const c = S().contact || {}, l = L();
    const data = [{
      '@context': 'https://schema.org', '@type': 'LocalBusiness', name: S().brand, description: (l.meta || {}).description,
      email: c.email, telephone: (list(c.phones)[0] || {}).number,
      address: { '@type': 'PostalAddress', streetAddress: c.address, addressLocality: 'Lomé', addressCountry: 'TG' },
      sameAs: list(c.social).map(x => x.url), foundingDate: '2023'
    }];
    if (PAGE === 'home' && l.faq) data.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list(l.faq.items).map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })) });
    s.textContent = JSON.stringify(data);
  }

  /* ---------------- analytics ---------------- */
  let analyticsOn = false;
  function track(name, props) {
    try {
      if (window.plausible) window.plausible(name, props ? { props } : undefined);
      if (window.umami && window.umami.track) window.umami.track(name, props);
      if (window.gtag) window.gtag('event', name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), props || {});
    } catch (e) {}
  }
  function addScript(src, attrs) {
    const s = D.createElement('script'); s.defer = true; s.src = src;
    for (const k in attrs) s.setAttribute(k, attrs[k]);
    D.head.appendChild(s);
  }
  function analytics() {
    if (PREVIEW || analyticsOn || location.protocol === 'file:') return;
    const a = S().analytics || {};
    if (a.provider === 'plausible' && a.plausibleDomain) {
      analyticsOn = true;
      window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
      addScript(a.plausibleSrc || 'https://plausible.io/js/script.js', { 'data-domain': a.plausibleDomain });
    } else if (a.provider === 'umami' && a.umamiSrc && a.umamiWebsiteId) {
      analyticsOn = true;
      addScript(a.umamiSrc, { 'data-website-id': a.umamiWebsiteId });
    } else if (a.provider === 'ga4' && /^G-[A-Z0-9]+$/i.test(a.ga4Id || '')) {
      const choice = store.get('almou-consent');
      if (choice === 'yes') loadGa(a.ga4Id);
      else if (choice !== 'no') cookieBanner(a.ga4Id);
    }
  }
  function loadGa(id) {
    analyticsOn = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', id, { anonymize_ip: true });
    addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id), {});
  }
  function cookieBanner(id) {
    if ($('.cookie')) return;
    const ui = L().ui || {};
    const b = D.createElement('div'); b.className = 'cookie'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-live', 'polite');
    b.innerHTML = `<p>${esc(ui.cookieText)} <a href="mentions-legales.html">${esc((L().footer || {}).legalLink || '')}</a></p><div><button type="button" class="ok">${esc(ui.cookieAccept)}</button><button type="button" class="no">${esc(ui.cookieRefuse)}</button></div>`;
    b.addEventListener('click', e => {
      if (e.target.closest('.ok')) { store.set('almou-consent', 'yes'); b.remove(); loadGa(id); }
      else if (e.target.closest('.no')) { store.set('almou-consent', 'no'); b.remove(); }
    });
    D.body.appendChild(b);
  }

  /* ---------------- reveal on scroll ---------------- */
  let io = null;
  function reveal() {
    const els = $$('.rv:not(.in)');
    if (!('IntersectionObserver' in window) || PREVIEW) { els.forEach(e => e.classList.add('in')); $$('.fig .n[data-to]').forEach(e => { e.dataset.done = 1; }); return; }
    if (!io) io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const t = en.target; io.unobserve(t);
      const sib = t.parentElement ? Array.from(t.parentElement.children).filter(x => x.classList.contains('rv')) : [];
      t.style.transitionDelay = Math.min(5, Math.max(0, sib.indexOf(t))) * 70 + 'ms';
      t.classList.add('in');
      const n = t.querySelector('.n[data-to]'); if (n && !n.dataset.done) { n.dataset.done = 1; countUp(n); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(e => io.observe(e));
  }

  /* ---------------- render everything ---------------- */
  function renderAll() {
    if (!content) return;
    renderMeta();
    renderHeader();
    renderHero(); renderPresentation(); renderServices();
    renderHow(); renderCalc(); renderQuote(); renderFaq(); renderContact();
    renderAbout(); renderLegal();
    renderFooter(); renderMenu(); renderWhatsApp();
    renderBrand(); renderLangSwitches(); renderJsonLd();
    reveal(); onScroll();
  }

  function emit() { D.dispatchEvent(new CustomEvent('almou:content', { detail: view() })); }

  function setLang(l) {
    if (!LANGS.includes(l)) return;
    lang = l;
    if (!PREVIEW) {
      store.set('almou-lang', l);
      const u = new URL(location.href);
      if (l === 'fr') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
      history.replaceState(null, '', u);
    }
    renderAll(); emit();
  }

  /* links that leave the page keep the chosen language */
  D.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || lang === 'fr' || PREVIEW) return;
    const h = a.getAttribute('href');
    if (/^(index|a-propos|mentions-legales)\.html/.test(h)) {
      const u = new URL(h, location.href); u.searchParams.set('lang', lang); a.href = u.pathname.split('/').pop() + u.search + u.hash;
    }
  });

  /* ---------------- load ---------------- */
  let resolveReady;
  const ready = new Promise(r => { resolveReady = r; });
  let booted = false;
  function start(c) {
    if (booted) return;
    booted = true;
    if (c && typeof c === 'object' && (c.fr || c.en)) content = c;
    if (content && !content[lang]) lang = content.fr ? 'fr' : 'en';
    renderAll();
    analytics();
    resolveReady(view());
  }

  if (PREVIEW) {
    window.addEventListener('message', ev => {
      if (ev.source !== window.parent) return;
      if (location.protocol !== 'file:' && ev.origin !== location.origin) return;
      const d = ev.data;
      if (!d || d.type !== 'almou-content' || !d.content) return;
      if (d.lang && LANGS.includes(d.lang)) lang = d.lang;
      if (!booted) { start(d.content); return; }
      content = d.content; renderAll(); emit();
    });
  }

  function load() {
    if (!window.fetch || location.protocol === 'file:') return Promise.resolve(null);
    const ctl = window.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), 3000);
    return fetch('content.json', { cache: 'no-cache', signal: ctl ? ctl.signal : undefined })
      .then(r => r.ok ? r.json() : null).catch(() => null).then(c => { clearTimeout(t); return c; });
  }
  const go = () => load().then(start);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();
  if (PREVIEW) window.parent !== window && window.parent.postMessage({ type: 'almou-ready', page: PAGE }, '*');

  window.ALMOU = { ready, track, get lang() { return lang; }, setLang, view };
})();
