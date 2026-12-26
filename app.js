'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-irpf-neto.language';
const stateKey = 'es-irpf-neto.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  gross: 30000,
  payments: 12,
  region: 'madrid',
  children: 0
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  return '€' + Math.round(amount).toLocaleString('en-US');
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-irpf-neto', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function renderSplitBar(res) {
  const svg = el('splitBarSvg');
  if (!svg) return;
  const W = 640;
  const H = 18;
  const g = Math.max(1, res.gross);
  const netW = (res.annualNet / g) * W;
  const irpfW = (res.irpf / g) * W;
  const ssW = Math.max(0, W - netW - irpfW);

  svg.replaceChildren(
    svgEl('rect', { x: 0, y: 0, width: netW.toFixed(1), height: H, fill: '#2f5746' }),
    svgEl('rect', { x: netW.toFixed(1), y: 0, width: irpfW.toFixed(1), height: H, fill: '#9a5b13' }),
    svgEl('rect', { x: (netW + irpfW).toFixed(1), y: 0, width: ssW.toFixed(1), height: H, fill: '#a63429' })
  );

  const t = messages[currentLang()];
  const netPct = (100 - res.effectiveTotalRate).toFixed(1);
  const irpfPct = res.effectiveIrpfRate.toFixed(1);
  const ssPct = res.effectiveSsRate.toFixed(1);
  el('splitSummary').textContent = t.splitBarSummary
    .replace('{net}', netPct)
    .replace('{irpf}', irpfPct)
    .replace('{ss}', ssPct);
}

function renderChart(res) {
  const svg = el('irpfSvg');
  if (!svg) return;
  const W = 640;
  const H = 236;
  const pad = { top: 24, right: 18, bottom: 28, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minG = CHART_MIN;
  const maxG = CHART_MAX;
  const maxY = 100000;

  const xOf = g => pad.left + ((Math.min(maxG, Math.max(minG, g)) - minG) / (maxG - minG)) * plotW;
  const yOf = v => pad.top + (1 - Math.min(maxY, Math.max(0, v)) / maxY) * plotH;

  const points = computeSalaryCurve(state);
  const nodes = [];

  // Horizontal gridlines (0k..100k)
  for (let val = 20000; val <= 100000; val += 20000) {
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, '€' + (val / 1000) + 'k'));
  }

  // X-axis labels
  for (let val = 20000; val <= 100000; val += 20000) {
    const x = xOf(val);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, '€' + (val / 1000) + 'k'));
  }

  // Stacked wedge areas:
  // Bottom: Net (0 -> net)
  // Middle: IRPF (net -> net + irpf)
  // Top: SS (net + irpf -> gross)
  const netArea = [
    ...points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net).toFixed(1)}`),
    `${xOf(maxG).toFixed(1)},${yOf(0).toFixed(1)}`,
    `${xOf(minG).toFixed(1)},${yOf(0).toFixed(1)}`
  ].join(' ');
  nodes.push(svgEl('polygon', { points: netArea, fill: '#2f5746', 'fill-opacity': 0.14 }));

  const irpfArea = [
    ...points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net + p.irpf).toFixed(1)}`),
    ...[...points].reverse().map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net).toFixed(1)}`)
  ].join(' ');
  nodes.push(svgEl('polygon', { points: irpfArea, fill: '#9a5b13', 'fill-opacity': 0.16 }));

  const ssArea = [
    ...points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.gross).toFixed(1)}`),
    ...[...points].reverse().map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net + p.irpf).toFixed(1)}`)
  ].join(' ');
  nodes.push(svgEl('polygon', { points: ssArea, fill: '#a63429', 'fill-opacity': 0.16 }));

  // Key reference markers (SS max cap ~58.9k)
  const capX = xOf(SS_MAX_BASE);
  nodes.push(svgEl('line', {
    x1: capX, y1: pad.top, x2: capX, y2: H - pad.bottom,
    stroke: '#a63429', 'stroke-width': 1, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.55
  }));
  nodes.push(svgEl('text', {
    x: capX + 4, y: pad.top + 11, fill: '#a63429', 'font-size': 10, 'font-weight': 600
  }, 'SS Cap €58.9k'));

  // 100% gross diagonal
  nodes.push(svgEl('line', {
    x1: xOf(minG), y1: yOf(minG), x2: xOf(maxG), y2: yOf(maxG),
    stroke: '#9d998b', 'stroke-width': 1.2, 'stroke-dasharray': '4 4'
  }));

  // Net take-home polyline
  const netLine = points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6, 'stroke-linejoin': 'round', points: netLine
  }));

  // Current salary vertical crosshair + dot
  const clampedG = Math.min(maxG, Math.max(minG, res.gross));
  const clampedEval = clampedG === res.gross ? res : evaluateSalary({ ...state, gross: clampedG });
  const cx = xOf(clampedG);
  const cy = yOf(clampedEval.annualNet);
  nodes.push(svgEl('line', {
    x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1.2, 'stroke-opacity': 0.4
  }));
  nodes.push(svgEl('circle', {
    cx, cy, r: 6, fill: '#fffef9', stroke: '#2f5746', 'stroke-width': 2.5
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateSalary(state);
  state = res.config;

  el('effRatePill').textContent = t.effRatePill.replace('{eff}', res.effectiveTotalRate.toFixed(1));
  el('monthlyNetValue').textContent = formatEur(res.activeMonthly) + ' ' + t.perMonth;
  el('paySubMetric').textContent = state.payments === 14 ? t.paySub14 : t.paySub12;
  el('annualNetValue').textContent = formatEur(res.annualNet);

  if (state.payments === 12) {
    el('compareLine').textContent = t.compareFrom12
      .replace('{reg}', formatEur(res.regularMonth14))
      .replace('{extra}', formatEur(res.extraPay14));
  } else {
    el('compareLine').textContent = t.compareFrom14
      .replace('{extra}', formatEur(res.extraPay14))
      .replace('{m12}', formatEur(res.monthly12));
  }

  for (const btn of document.querySelectorAll('[data-payments]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.payments) === state.payments));
  }
  for (const btn of document.querySelectorAll('[data-gross]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.gross) === state.gross));
  }
  for (const btn of document.querySelectorAll('[data-children]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.children) === state.children));
  }

  const grossInput = el('grossInput');
  if (document.activeElement !== grossInput) grossInput.value = String(state.gross);
  el('grossRange').value = String(Math.min(120000, Math.max(12000, state.gross)));
  el('regionSelect').value = state.region;

  el('bdGross').textContent = formatEur(res.gross);
  el('bdSs').textContent = '−' + formatEur(res.socialSecurity);
  el('bdIrpf').textContent = '−' + formatEur(res.irpf);
  el('bdMarginal').textContent = res.marginalIrpfRate.toFixed(1) + '%';

  renderSplitBar(res);
  renderChart(res);
}

for (const btn of document.querySelectorAll('[data-payments]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, payments: Number(btn.dataset.payments) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-gross]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, gross: Number(btn.dataset.gross) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-children]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, children: Number(btn.dataset.children) });
    saveState();
    render();
  };
}

function updateGross(next) {
  state = normalizeConfig({ ...state, gross: next });
  saveState();
  render();
}

el('grossDown').onclick = () => updateGross(state.gross - 1000);
el('grossUp').onclick = () => updateGross(state.gross + 1000);
el('grossInput').oninput = () => {
  const v = Number(el('grossInput').value);
  if (Number.isFinite(v) && v >= 10000) updateGross(v);
};
el('grossInput').onblur = () => { el('grossInput').value = String(state.gross); };
el('grossRange').oninput = () => updateGross(Number(el('grossRange').value));

el('regionSelect').onchange = () => {
  state = normalizeConfig({ ...state, region: el('regionSelect').value });
  saveState();
  render();
};

function scrubSvg(clientX) {
  const svg = el('irpfSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 52) / (640 - 52 - 18)));
  const raw = CHART_MIN + ratio * (CHART_MAX - CHART_MIN);
  updateGross(Math.round(raw / 500) * 500);
}

el('irpfSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateSalary(state);
  const regionName = el('regionSelect').selectedOptions[0]?.textContent || state.region;
  const extraPart = state.payments === 14 ? ` (+ 2× ${formatEur(res.extraPay14)})` : '';
  const text = t.summaryTemplate
    .replace('{region}', regionName)
    .replace('{payments}', String(state.payments))
    .replace('{gross}', formatEur(res.gross))
    .replace('{children}', String(state.children))
    .replace('{monthly}', formatEur(res.activeMonthly))
    .replace('{extraPart}', extraPart)
    .replace('{annualNet}', formatEur(res.annualNet))
    .replace('{ss}', formatEur(res.socialSecurity))
    .replace('{irpf}', formatEur(res.irpf))
    .replace('{eff}', res.effectiveTotalRate.toFixed(1));
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
