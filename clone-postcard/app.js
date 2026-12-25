import { createMusic } from './music.js';
import {
  formatSlotParts,
  layoutSlotText,
  loadCardFonts,
  slotFontFamily,
} from './slotText.js';

const $ = (selector) => document.querySelector(selector);
const main = $('main');
const stage = $('#stage');
const button = $('#toggle');
const statusLine = $('#status');
const writing = $('.writing');
const editToggle = $('#edit-toggle');
const templateToggle = $('#template-toggle');
const templatePanel = $('#templates');
const templateList = $('#template-list');
const templateClose = $('#template-close');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const LETTER_KEYS = ['greeting', 'message', 'signature', 'date'];
const FIELD = {
  greeting: $('#greeting'),
  message: $('#message'),
  signature: $('#signature'),
  date: $('#letterdate'),
};
const STORAGE_KEY = 'hongyan.postcard.letter.v1';
let scene;
let card = null;
let music = { start() {} };
let open = false;
let activeTemplateId = null;
let paintTimer = 0;
let saveTimer = 0;

function todayChinese() {
  const d = new Date();
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

const LETTER_TEMPLATES = [
  {
    id: 'reply',
    name: '山河回信',
    preview: '山河已无恙，薪火正相传。',
    greeting: 'To：敬爱的先烈们：',
    message:
      '山河已无恙，薪火正相传。\n你们以热血守护的信仰，\n已化作今日的灯火与晨光。\n我们定当铭记来路，\n以青春续写未竟的理想。',
    signature: '新时代青年 敬上',
    date: todayChinese(),
  },
  {
    id: 'youth',
    name: '青春接力',
    preview: '你们用生命点亮的星火，如今已照亮山河。',
    greeting: 'To：敬爱的先烈们：',
    message:
      '你们用生命点亮的星火，\n如今已照亮山河。\n作为新时代青年，\n我们会把这份信念放在心上、落在行动里，\n不负青春，不负你们用热血换来的今天。',
    signature: '红岩青年 敬上',
    date: todayChinese(),
  },
  {
    id: 'memory',
    name: '红岩缅怀',
    preview: '青山埋忠骨，红岩铸忠魂。',
    greeting: 'To：长眠于红岩的英烈们：',
    message:
      '青山埋忠骨，红岩铸忠魂。\n今日神州锦绣，如你们所愿。\n我们不会忘记每一个名字，\n更不会忘记你们为何出发。',
    signature: '一名青年学子 敬上',
    date: todayChinese(),
  },
  {
    id: 'blank',
    name: '自由书写',
    preview: '留白，从称呼开始写下自己的话。',
    greeting: 'To：敬爱的先烈们：',
    message: '',
    signature: '',
    date: todayChinese(),
  },
];

const ORBIT_PER_PX = { yaw: 0.0065, pitch: 0.005 };
const TAP_MOVE_PX = 7;
const TAP_MAX_MS = 600;

function syncToggleButton() {
  button.setAttribute('aria-label', open ? '合上贺卡' : '翻开贺卡');
  button.setAttribute('title', open ? '合上' : '翻开');
  button.setAttribute('aria-expanded', String(open));
}

/* ── 编辑蒙层与 3D 墨迹对齐 ──────────────────────────────────────────────
 * 3D 墨迹（slotText.js）按信纸贴图尺寸自动收缩字号；DOM 编辑层用同一套
 * layoutSlotText 算出每个槽位的收缩比例 --fit，再配合 paper.css 里的 cqh
 * 字号，使「点击修改文字」时文字的位置、大小与渲染出的手写字完全一致。 */
const FIT_ASPECT = 1170 / 1695; // 与 scene.js 引用的 createBlankSheetCanvas() 贴图尺寸一致
const FIT_SLOT = { greeting: 'greeting', message: 'body', signature: 'signature', date: 'date' };
const fitCtx = document.createElement('canvas').getContext('2d');

function computeSlotFits(source) {
  if (!fitCtx) return {};
  const family = slotFontFamily(source?.font || 'hand-zh');
  const REF_PX = 96;
  fitCtx.font = `500 ${REF_PX}px ${family}`;
  const measure = (line) => fitCtx.measureText(line).width / REF_PX;
  const fits = {};
  for (const key of LETTER_KEYS) {
    const slot = FIT_SLOT[key];
    const parts = formatSlotParts(slot, source?.[key]);
    if (!parts) { fits[key] = 1; continue; }
    const layout = layoutSlotText(parts.prefix + parts.core + parts.suffix, slot, { measure, faceAspect: FIT_ASPECT });
    fits[key] = layout.fontScale;
  }
  return fits;
}

function applyDomFit(source) {
  const fits = computeSlotFits(source);
  for (const key of LETTER_KEYS) {
    const el = FIELD[key];
    if (el) el.style.setProperty('--fit', String(fits[key] ?? 1));
  }
}

function fillLetter(source) {
  for (const key of LETTER_KEYS) {
    const el = FIELD[key];
    if (el) el.textContent = source?.[key] || '';
  }
  applyDomFit({ ...(source || {}), font: source?.font || card?.font });
}

function readLetter() {
  const read = (el) => (el ? (el.innerText || el.textContent || '') : '').replace(/\u00a0/g, ' ').replace(/\r\n?/g, '\n');
  return {
    greeting: read(FIELD.greeting).replace(/\n+/g, ' ').trim(),
    message: read(FIELD.message).replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '').trimEnd(),
    signature: read(FIELD.signature).replace(/\n+/g, ' ').trim(),
    date: read(FIELD.date).replace(/\n+/g, ' ').trim(),
  };
}

function saveLetter() {
  if (!card) return;
  try {
    const payload = {};
    for (const key of LETTER_KEYS) payload[key] = card[key] || '';
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* storage can be unavailable in private browsing; edits still render */
  }
}

function readSavedLetter() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const out = {};
    for (const key of LETTER_KEYS) {
      if (typeof parsed[key] === 'string') out[key] = parsed[key];
    }
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}

function syncLetterNow() {
  clearTimeout(paintTimer);
  clearTimeout(saveTimer);
  if (!card) return;
  Object.assign(card, readLetter());
  scene?.updateLetter?.(card);
  saveLetter();
}

function scheduleLetterSync() {
  if (!card) return;
  Object.assign(card, readLetter());
  clearTimeout(paintTimer);
  paintTimer = setTimeout(() => {
    Object.assign(card, readLetter());
    scene?.updateLetter?.(card);
  }, 90);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveLetter, 240);
}

function placeCaretAtEnd(el) {
  if (!el) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

function renderTemplateList() {
  if (!templateList) return;
  templateList.replaceChildren();
  for (const tpl of LETTER_TEMPLATES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'template-card';
    btn.dataset.template = tpl.id;
    btn.setAttribute('aria-pressed', String(tpl.id === activeTemplateId));
    const title = document.createElement('strong');
    title.textContent = tpl.name;
    const preview = document.createElement('span');
    preview.textContent = tpl.preview;
    btn.append(title, preview);
    btn.addEventListener('click', () => applyTemplate(tpl));
    templateList.append(btn);
  }
}

function setTemplatePanel(show) {
  if (!templatePanel || !templateToggle) return;
  templatePanel.hidden = !show;
  templateToggle.setAttribute('aria-expanded', String(show));
}

function applyTemplate(tpl) {
  if (!card) return;
  Object.assign(card, {
    greeting: tpl.greeting,
    message: tpl.message,
    signature: tpl.signature,
    date: tpl.date,
  });
  fillLetter(card);
  activeTemplateId = tpl.id;
  renderTemplateList();
  if (!open) flip();
  scene?.updateLetter?.(card);
  saveLetter();
  setTemplatePanel(false);
}

function attachLetterEditor() {
  for (const key of LETTER_KEYS) {
    const el = FIELD[key];
    if (!el) continue;
    el.addEventListener('focus', () => {
      writing?.classList.add('is-editing');
    });
    el.addEventListener('blur', () => {
      setTimeout(() => {
        if (!writing?.contains(document.activeElement)) {
          writing?.classList.remove('is-editing');
          syncLetterNow();
        }
      }, 0);
    });
    el.addEventListener('input', () => {
      activeTemplateId = null;
      renderTemplateList();
      applyDomFit({ ...readLetter(), font: card?.font });
      scheduleLetterSync();
    });
  }
  for (const key of ['greeting', 'signature', 'date']) {
    const el = FIELD[key];
    if (!el) continue;
    el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        el.blur();
      }
    });
  }
  for (const key of LETTER_KEYS) {
    const el = FIELD[key];
    if (!el) continue;
    el.addEventListener('paste', (event) => {
      const text = event.clipboardData?.getData('text/plain');
      if (typeof text !== 'string') return;
      event.preventDefault();
      document.execCommand('insertText', false, text);
    });
  }
  editToggle?.addEventListener('click', () => {
    if (!card) return;
    setTemplatePanel(false);
    if (!open) flip();
    writing?.classList.add('is-editing');
    FIELD.message?.focus();
    placeCaretAtEnd(FIELD.message);
  });
  templateToggle?.addEventListener('click', () => {
    if (!card) return;
    setTemplatePanel(templatePanel.hidden);
  });
  templateClose?.addEventListener('click', () => setTemplatePanel(false));
  document.addEventListener('pointerdown', (event) => {
    if (!templatePanel || templatePanel.hidden) return;
    if (event.target.closest('#templates') || event.target.closest('#template-toggle')) return;
    setTemplatePanel(false);
  });
}

function flip() {
  if (button.disabled) return;
  const next = !open;
  if (next === false) {
    if (writing?.contains(document.activeElement)) document.activeElement.blur();
    writing?.classList.remove('is-editing');
    syncLetterNow();
  }
  open = next;
  main.dataset.open = String(open);
  $('#letter').hidden = !open;
  syncToggleButton();
  scene?.setOpen(open);
  if (open) music.start();
}

function attachControls() {
  let down = null;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let vx = 0;
  let vy = 0;

  button.addEventListener('click', flip);

  stage.addEventListener('pointerdown', (event) => {
    const onWriting = Boolean(event.target.closest('.writing'));
    if (!event.isPrimary || event.button !== 0) return;
    // Text fields are contenteditable: leave pointer events to the browser so
    // clicking places the caret and dragging selects characters.
    if (event.target.closest('.writing p')) return;
    const base = scene?.getOrbit ? scene.getOrbit() : { x: 0, y: 0 };
    down = {
      x0: event.clientX,
      y0: event.clientY,
      t0: performance.now(),
      moved: 0,
      baseX: base.x,
      baseY: base.y,
      onWriting,
    };
    lastX = event.clientX;
    lastY = event.clientY;
    lastT = down.t0;
    vx = 0;
    vy = 0;
    stage.setPointerCapture(event.pointerId);
  });

  stage.addEventListener('pointermove', (event) => {
    const now = performance.now();
    const dt = Math.max(0.004, (now - lastT) / 1000);
    const dxStep = event.clientX - lastX;
    const dyStep = event.clientY - lastY;
    vx = vx * 0.4 + (dxStep / dt) * 0.6;
    vy = vy * 0.4 + (dyStep / dt) * 0.6;
    lastX = event.clientX;
    lastY = event.clientY;
    lastT = now;

    if (down) {
      down.moved = Math.max(down.moved, Math.hypot(event.clientX - down.x0, event.clientY - down.y0));
      if (!reduced.matches && down.moved >= TAP_MOVE_PX) {
        const dx = event.clientX - down.x0;
        const dy = event.clientY - down.y0;
        scene?.setOrbit(
          down.baseX + dy * ORBIT_PER_PX.pitch,
          down.baseY + dx * ORBIT_PER_PX.yaw,
          true,
        );
      }
      if (!reduced.matches && !open) {
        scene?.setPointer(event.clientX, event.clientY, true, vx, vy);
      }
      return;
    }

    if (event.pointerType !== 'mouse' || reduced.matches || open) return;
    scene?.setPointer(event.clientX, event.clientY, true, vx, vy);
  });

  stage.addEventListener('pointerup', (event) => {
    if (!down) return;
    const heldMs = performance.now() - down.t0;
    const isTap = down.moved < TAP_MOVE_PX && heldMs < TAP_MAX_MS;
    const onWriting = down.onWriting;
    down = null;
    if (isTap) {
      if (onWriting) return;
      // Match ChristmasCard3D.tsx: clicking the card toggles open/close directly.
      const onCard = scene?.hitCard ? scene.hitCard(event.clientX, event.clientY) : true;
      if (onCard) flip();
    } else if (!reduced.matches) {
      scene?.releaseOrbit(vx, vy);
    }
    if (event.pointerType !== 'mouse' || open) {
      scene?.setPointer(0, 0, false, 0, 0);
    }
  });

  stage.addEventListener('pointercancel', () => {
    down = null;
    scene?.releaseOrbit(0, 0);
    scene?.setPointer(0, 0, false, 0, 0);
  });

  stage.addEventListener('pointerleave', () => {
    if (!down) scene?.setPointer(0, 0, false, 0, 0);
  });
}

async function load() {
  statusLine.textContent = '';
  const response = await fetch('./card.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`card.json: HTTP ${response.status}`);
  card = await response.json();
  for (const key of ['title', 'greeting', 'message', 'signature']) {
    if (typeof card?.[key] !== 'string') throw new Error(`card.json：${key} 必须是文本`);
  }
  if (typeof card.date !== 'string' || !card.date.trim()) card.date = todayChinese();
  const saved = readSavedLetter();
  if (saved) Object.assign(card, saved);
  $('h1').textContent = card.title;
  fillLetter(card);
  // 手写字体加载完成后重新量一次收缩比例，确保编辑蒙层与 3D 墨迹同尺寸
  loadCardFonts(card).then(() => { if (card) applyDomFit(card); }).catch(() => {});
  document.fonts?.ready?.then(() => { if (card) applyDomFit(card); });
  document.title = card.title;
  if (card.credit === false) $('#credit')?.remove();
  activeTemplateId =
    card.greeting === LETTER_TEMPLATES[0].greeting &&
    card.message === LETTER_TEMPLATES[0].message &&
    card.signature === LETTER_TEMPLATES[0].signature
      ? 'reply'
      : null;
  renderTemplateList();
  attachLetterEditor();
  music = createMusic(card.music, $('#bgm'), $('#music-toggle'));
  button.disabled = false;
  if (editToggle) editToggle.disabled = false;
  if (templateToggle) templateToggle.disabled = false;
  syncToggleButton();
  attachControls();
  try {
    const { createScene } = await import('./scene.js');
    scene = await createScene($('canvas'), card);
    scene.setOpen(open);
    main.dataset.renderer = 'webgl';
    statusLine.textContent = '';
  } catch (error) {
    main.dataset.renderer = 'flat';
    statusLine.textContent = '3D 未能载入，已切换为平面预览，仍可翻页。';
    console.warn('3D preview unavailable:', error);
  }
}
if (location.protocol !== 'file:') {
  load().catch((error) => {
    statusLine.textContent = `无法读取贺卡，请检查本地服务和配置。${error.message}`;
  });
}
