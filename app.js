'use strict';

const $ = id => document.getElementById(id);
const icons = {
  sprout: '<path d="M12 22v-8m0 3C5 17 3 13 3 7c6 0 9 4 9 10Zm0-3c0-7 3-11 9-11 0 7-3 11-9 11Z"/>',
  sparkle: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m10 2-.7 3-2 .9-2.7-1.4-2 3.5 2.3 2v3l-2.3 2 2 3.5 2.7-1.4 2 .9.7 3h4l.7-3 2-.9 2.7 1.4 2-3.5-2.3-2v-3l2.3-2-2-3.5-2.7 1.4-2-.9L14 2Z"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6Z"/>',
  flag: '<path d="M5 22V3m0 1c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  heart: '<path d="M20 5a5 5 0 0 0-8 2 5 5 0 0 0-8-2C-1 10 5 16 12 21c7-5 13-11 8-16Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h2m3 0h2m3 0h1"/>',
  users: '<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-17a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v2"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8 12-3 9 4-2 3 3 2-8m2-2 3 9-4-2"/>',
  chart: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm6 11v-7h6v7"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  play: '<path d="m8 5 12 7-12 7Z"/>'
};
function make(tag, content, kind) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (kind) node.className = kind;
  return node;
}
function glyph(name) {
  const holder = make('span');
  holder.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
  return holder.firstChild;
}
document.querySelectorAll('[data-icon]').forEach(node => node.prepend(glyph(node.dataset.icon)));
const storageKey = 'social-quest-v2';
const oldKey = 'jen-social-quest-v1';
const energyLevels = ['เหนื่อยมาก', 'พอไหว', 'สบายใจ'];
const familiar = ['รู้จักชื่อ', 'ทักทายกัน', 'คุยทั่วไป', 'คุยเล่นได้', 'ทำกิจกรรมร่วมกัน', 'สนิทใจทั้งสองฝ่าย'];
const eventLabels = ['ทักก่อน', 'ชวนคุย', 'ชวนทำกิจกรรม'];
const daysPerChapter = 30;
const chapters = ['เริ่มทำความรู้จัก', 'สร้างความไว้ใจ', 'ดูแลมิตรภาพ'];
const xpPerQuest = 10;
const xpPerLevel = 180;
const fresh = () => ({
  version: 3, day: 0, paused: false, checks: {}, journal: {}, people: [],
  unlocked: {}, legacy: { notes: {}, energy: {}, awards: {} }
});
const badgeList = [
  ['first', 'ก้าวแรก', 'ทำภารกิจแรกสำเร็จ', 'sprout', 'sage', () => total() >= 1],
  ['day', 'วันแห่งการเริ่มต้น', 'ทำครบทั้ง 3 ภารกิจในวันเดียว', 'sun', 'peach', () => completedDays() >= 1],
  ['five', 'รากเริ่มหยั่งลึก', 'ทำภารกิจครบ 5 วัน', 'sparkle', 'sage', () => completedDays() >= 5],
  ['journal', 'ใจที่ได้รับฟัง', 'บันทึกความรู้สึกหรือพลังใจครั้งแรก', 'heart', 'pink', () => Object.keys(state.journal).length > 0 || Object.values(state.legacy.notes).some(Boolean) || Object.keys(state.legacy.energy).length > 0],
  ['half', 'ก้าวมั่นใจ', 'ลงมือทำครบ 45 ภารกิจ', 'star', 'peach', () => total() >= 45],
  ['season', 'สวนแห่งมิตรภาพ', 'ทำภารกิจครบ 30 วัน', 'flag', 'sage', () => completedDays() >= 30],
  ['midpoint', 'ครึ่งทางแล้ว', 'ลงมือทำครบ 135 ภารกิจ', 'star', 'peach', () => total() >= 135],
  ['twoMonths', 'เพื่อนร่วมทาง', 'ทำภารกิจครบ 60 วัน', 'heart', 'pink', () => completedDays() >= 60],
  ['journey', 'ตำนานสามเดือน', 'ทำภารกิจครบ 90 วัน', 'award', 'peach', () => completedDays() === missions.length]
];

function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
function parseDate(key) {
  const date = new Date(0);
  const [year, month, day] = key.split('-').map(Number);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  return date;
}
const isDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(parseDate(value)) === value;
const isMap = value => value && typeof value === 'object' && !Array.isArray(value);
const validInt = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;
const isDay = (key, limit) => /^(0|[1-9][0-9]*)$/.test(key) && Number(key) < limit;
const isCheck = (key, limit) => /-[012]$/.test(key) && isDay(key.slice(0, -2), limit);
function requireValid(condition) {
  if (!condition) throw new Error('ไฟล์ข้อมูลไม่ถูกต้อง');
}
function cleanMap(value, keyOK, valueOK) {
  requireValid(isMap(value));
  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    requireValid(keyOK(key) && valueOK(item));
    return [key, item];
  }));
}
function cleanLegacy(data) {
  requireValid(isMap(data));
  return {
    notes: cleanMap(data.notes, key => isDay(key, daysPerChapter), item => typeof item === 'string'),
    energy: cleanMap(data.energy, key => isDay(key, daysPerChapter), item => energyLevels.includes(item)),
    awards: cleanMap(data.awards, key => /^[0-9]$/.test(key), item => typeof item === 'boolean')
  };
}
function decode(data) {
  requireValid(isMap(data) && Array.isArray(data.people));
  const legacy = data.version === undefined;
  requireValid(legacy || data.version === 2 || data.version === 3);
  const limit = data.version === 3 ? missions.length : daysPerChapter;
  requireValid(validInt(data.day, limit - 1));
  const result = fresh();
  result.day = data.day;
  result.legacy = cleanLegacy(legacy ? data : data.legacy);
  result.checks = cleanMap(data.checks, key => isCheck(key, limit), item => legacy ? typeof item === 'boolean' : item === null || isDate(item));
  if (legacy) {
    result.checks = Object.fromEntries(Object.keys(result.checks).filter(key => result.checks[key]).map(key => [key, null]));
  } else {
    requireValid(typeof data.paused === 'boolean');
    result.paused = data.paused;
    const journal = cleanMap(data.journal, isDate, item => isMap(item) && typeof item.note === 'string' && (item.energy === null || energyLevels.includes(item.energy)));
    result.journal = Object.fromEntries(Object.entries(journal).map(([key, item]) => [key, {note: item.note, energy: item.energy}]));
    result.unlocked = cleanMap(data.unlocked, key => badgeList.some(entry => entry[0] === key), isDate);
  }
  result.people = data.people.map(person => {
    requireValid(isMap(person) && ['name', 'interest', 'note'].every(key => typeof person[key] === 'string') && validInt(person.stage, 5));
    const events = legacy ? {} : cleanMap(person.events, isDate, counts => Array.isArray(counts) && counts.length === 3 && counts.every(count => validInt(count, 999999)));
    return {name: person.name, interest: person.interest, note: person.note, stage: person.stage, events};
  });
  return result;
}
let state = fresh();
let unreadable = false;
let oldData = false;
try {
  const current = localStorage.getItem(storageKey);
  const previous = current === null ? localStorage.getItem(oldKey) : null;
  if (current !== null || previous !== null) state = decode(JSON.parse(current ?? previous));
  oldData = previous !== null;
} catch {
  unreadable = true;
  $('storage-error').hidden = false;
  $('storage-error').textContent = 'อ่านข้อมูลในเครื่องไม่ได้ ลองกู้คืนจากไฟล์สำรองในเมนูตั้งค่า';
}

let shownDay = state.day;
let weekOffset = 0;
let toastTimer;
const total = () => Object.keys(state.checks).length;
const dayCount = day => [0, 1, 2].filter(task => Object.hasOwn(state.checks, day + '-' + task)).length;
const completedDays = () => missions.filter((_, i) => dayCount(i) === 3).length;

function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3200);
}
function storeState(value, replace = false) {
  if (unreadable && !replace) return false;
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
    unreadable = false;
    $('storage-error').hidden = true;
    return true;
  } catch {
    $('storage-error').textContent = 'บันทึกในเครื่องไม่ได้ กรุณาสำรองข้อมูลก่อนปิดแอป';
    $('storage-error').hidden = false;
    return false;
  }
}
function unlockBadges() {
  for (const [key, title,,, , reached] of badgeList) {
    if (!state.unlocked[key] && reached()) {
      state.unlocked[key] = dateKey();
      toast('ปลดล็อกความสำเร็จ · ' + title);
    }
  }
}
function save() {
  unlockBadges();
  storeState(state);
  renderStats();
  renderWeekly();
}
const adventurerRanks = [
  ['นักเดินทางมือใหม่', 'เสื้อผ้าฝ้าย กระเป๋าหนัง และไม้เท้าโอ๊ก'],
  ['นักสำรวจเส้นทาง', 'ผ้าคลุมเขียวและดาบสั้น'],
  ['นักผจญภัย', 'เกราะหนัง บ่าเกราะบรอนซ์ และดาบเหล็ก'],
  ['นักผจญภัยมากฝีมือ', 'เกราะขอบทองและดาบประดับอัญมณี'],
  ['นักผจญภัยระดับตำนาน', 'เกราะทอง ผ้าคลุมลายใบไม้ และดาบหยก'],
  ['ผู้พิทักษ์ป่าทองแดง', 'ผ้าคลุมแดงทองแดงและหอกบรอนซ์'],
  ['นักสำรวจยอดเขา', 'ชุดสีครามและง้าวเงิน'],
  ['ผู้พิทักษ์หิมะ', 'เกราะฟ้าน้ำแข็งและดาบจันทรา'],
  ['จอมเวทอำพัน', 'อาภรณ์ม่วงและคทาอำพัน'],
  ['ผู้พิทักษ์แห่งท้องทะเล', 'เกราะเขียวน้ำทะเลและตรีศูล'],
  ['อัศวินสุริยัน', 'เกราะขาวทองและดาบสุริยัน'],
  ['ผู้นำทางแห่งดวงดาว', 'ผ้าคลุมดวงดาวและคทาจันทร์เสี้ยว'],
  ['ผู้สืบทอดฟีนิกซ์', 'ชุดแดงทองและดาบอำพัน'],
  ['ผู้พิทักษ์ฟากฟ้า', 'ผ้าคลุมสีน้ำเงินและดาบไพลิน'],
  ['ตำนานแห่งมิตรภาพ', 'ชุดมรกตขลิบทองและดาบหยกเรืองแสง']
];
function renderAdventurer(level, xp) {
  const card = $('character');
  if (card.dataset.level !== String(level)) {
    const [title, gear] = adventurerRanks[level - 1];
    card.dataset.level = level;
    $('character-image').src = './assets/character-' + level + '.webp';
    $('character-title').textContent = title;
    $('character-gear').textContent = gear;
    const firstRank = Math.floor((level - 1) / 5) * 5 + 1;
    const markers = Array.from({length: 5}, (_, index) => {
      const number = firstRank + index;
      const marker = make('li', String(number));
      if (number === level) marker.setAttribute('aria-current', 'step');
      return marker;
    });
    card.querySelector('.character-ranks').replaceChildren(...markers);
  }
  $('character-next').textContent = level === adventurerRanks.length
    ? 'ปลดล็อกชุดครบทุกระดับแล้ว'
    : 'อีก ' + (level * xpPerLevel - xp) + ' XP ถึงชุดถัดไป';
}
function renderStats() {
  const count = total();
  const xp = xpPerQuest * count;
  const level = Math.min(adventurerRanks.length, 1 + Math.floor(xp / xpPerLevel));
  $('level').textContent = 'Level ' + level;
  renderAdventurer(level, xp);
  $('xp').textContent = xp + ' XP';
  $('finished').textContent = completedDays() + ' / ' + missions.length;
  $('progress').max = missions.reduce((sum, mission) => sum + mission.length - 1, 0);
  $('progress').value = count;
  $('progress-text').textContent = count + ' / ' + $('progress').max + ' ภารกิจ';
  $('next-level').textContent = level === adventurerRanks.length ? 'ถึงระดับสูงสุดแล้ว' : 'อีก ' + (level * xpPerLevel - xp) + ' XP ถึง Level ' + (level + 1);
}
function button(label, action, kind = 'soft', icon) {
  const node = make('button', label, kind);
  node.type = 'button';
  node.onclick = action;
  if (icon) node.prepend(glyph(icon), ' ');
  return node;
}
function renderQuest() {
  const day = shownDay;
  const [title, ...tasks] = missions[day];
  const current = day === state.day;
  $('quest-heading').textContent = current ? 'ภารกิจวันนี้' : 'ภารกิจวันที่ ' + (day + 1);
  $('pause').replaceChildren(glyph(state.paused ? 'play' : 'pause'), state.paused ? ' ทำภารกิจต่อ' : ' พักภารกิจ');
  $('pause').setAttribute('aria-pressed', String(state.paused));
  const card = make('div', undefined, 'quest-card');
  const head = make('div', undefined, 'quest-top between');
  const info = make('div', undefined, 'quest-info');
  const tile = make('span', undefined, 'tile');
  tile.append(glyph(day < 10 ? 'sprout' : day < 20 ? 'heart' : 'flag'));
  const description = make('div');
  description.append(make('small', 'วันที่ ' + (day + 1) + ' จาก ' + missions.length), make('h3', title));
  info.append(tile, description);
  const count = make('strong', dayCount(day) + ' / 3', 'reward');
  head.append(info, count);
  card.append(head);
  if (state.paused) card.append(make('p', 'กำลังพักอยู่ คะแนนและความคืบหน้าที่สะสมไว้ยังอยู่', 'notice'));
  const list = make('div', undefined, 'quest-list');
  tasks.forEach((task, index) => {
    const key = day + '-' + index;
    const label = make('label', undefined, 'task');
    const check = make('input');
    check.type = 'checkbox';
    check.checked = Object.hasOwn(state.checks, key);
    check.disabled = state.paused;
    check.onchange = () => {
      if (check.checked) state.checks[key] = dateKey();
      else delete state.checks[key];
      save();
      count.textContent = dayCount(day) + ' / 3';
    };
    label.append(check, make('span', task), make('span', '+10 XP', 'reward'));
    list.append(label);
  });
  card.append(list);
  const actions = make('div', undefined, 'actions quest-actions');
  if (!current) {
    actions.append(button('กลับไปภารกิจวันนี้', () => { shownDay = state.day; renderQuest(); }));
    const select = button('เลือกวันนี้เป็นภารกิจปัจจุบัน', () => { state.day = day; save(); renderQuest(); }, 'primary');
    select.disabled = state.paused;
    actions.append(select);
  } else if (day < missions.length - 1) {
    const next = button('ไปวันถัดไป', () => { state.day++; shownDay = state.day; save(); renderQuest(); }, 'soft', 'right');
    next.disabled = state.paused;
    actions.append(next);
  }
  if (actions.childElementCount) card.append(actions);
  const past = state.legacy.notes[day];
  const oldEnergy = state.legacy.energy[day];
  if (past || oldEnergy) {
    const details = make('details', undefined, 'legacy-note');
    details.append(make('summary', 'บันทึกภารกิจจากแอปรุ่นเดิม'));
    if (oldEnergy) details.append(make('p', 'พลังใจ · ' + oldEnergy));
    if (past) details.append(make('p', past));
    card.append(details);
  }
  $('quest').replaceChildren(card);
}
$('pause').onclick = () => {
  state.paused = !state.paused;
  save();
  renderQuest();
  toast(state.paused ? 'พักภารกิจแล้ว' : 'กลับมาทำภารกิจต่อได้แล้ว');
};

let journalDate = dateKey();
function updateJournal(change) {
  const entry = state.journal[journalDate] ?? {note: '', energy: null};
  Object.assign(entry, change);
  if (entry.note || entry.energy) state.journal[journalDate] = entry;
  else delete state.journal[journalDate];
  save();
}
function renderJournal() {
  journalDate = dateKey();
  const entry = state.journal[journalDate];
  const options = energyLevels.map(label => {
    const node = button(label, () => {
      updateJournal({energy: state.journal[journalDate]?.energy === label ? null : label});
      options.forEach(option => option.setAttribute('aria-pressed', String(option.textContent === state.journal[journalDate]?.energy)));
    });
    node.setAttribute('aria-pressed', String(label === entry?.energy));
    return node;
  });
  $('energy').replaceChildren(...options);
  $('note').value = entry?.note ?? '';
  const previous = Object.keys(state.journal).filter(key => key !== journalDate).sort().reverse();
  const format = new Intl.DateTimeFormat('th-TH', {dateStyle: 'long'});
  $('journal-history').replaceChildren(...previous.map(key => {
    const log = state.journal[key];
    const article = make('article');
    article.append(make('h3', format.format(parseDate(key))));
    if (log.energy) article.append(make('small', 'พลังใจ · ' + log.energy));
    if (log.note) article.append(make('p', log.note));
    return article;
  }));
  if (!previous.length) $('journal-history').append(make('p', 'ยังไม่มีบันทึกวันก่อน'));

}
$('note').oninput = () => updateJournal({note: $('note').value});
function refreshDate() {
  if (document.visibilityState === 'visible' && dateKey() !== journalDate) {
    renderJournal();
    refreshCounters.forEach(update => update());
    weekOffset = 0;
    renderWeekly();
  }
}
document.addEventListener('visibilitychange', refreshDate);
window.setInterval(refreshDate, 30000);

function renderDays() {
  $('days').replaceChildren();
  const chapter = Number($('calendar-chapter').value);
  const chapterStart = chapter * daysPerChapter;
  const chapterEnd = Math.min(chapterStart + daysPerChapter, missions.length);
  for (let start = chapterStart; start < chapterEnd; start += 7) {
    const group = make('section', undefined, 'calendar-week');
    const grid = make('div', undefined, 'day-grid');
    group.append(make('h3', 'สัปดาห์ภารกิจที่ ' + (1 + (start - chapterStart) / 7)), grid);
    missions.slice(start, Math.min(start + 7, chapterEnd)).forEach(([title], index) => {
      const day = start + index;
      const count = dayCount(day);
      const node = button('', () => {
        shownDay = day;
        navigate('home', 'quest-heading');
      }, 'day');
      const mark = make('span', count === 3 ? '●' : count ? '◐' : '○');
      mark.setAttribute('aria-hidden', 'true');
      node.append(String(day + 1), mark);
      node.dataset.state = count === 3 ? 'done' : count ? 'started' : 'empty';
      node.setAttribute('aria-label', 'วันที่ ' + (day + 1) + ' ' + title + ' ทำแล้ว ' + count + ' จาก 3');
      if (day === state.day) node.setAttribute('aria-current', 'true');
      grid.append(node);
    });
    $('days').append(group);
  }
}

chapters.forEach((title, index) => {
  const option = make('option', 'เดือนที่ ' + (index + 1) + ' · ' + title);
  option.value = index;
  $('calendar-chapter').append(option);
});
$('calendar-chapter').onchange = renderDays;

function inputField(person, key, label, multiline = false) {
  const wrap = make('label', label);
  const input = make(multiline ? 'textarea' : 'input');
  input.value = person[key];
  input.oninput = () => {
    person[key] = input.value;
    if (key === 'name') input.closest('.person').querySelector('h2').textContent = input.value.trim() || 'ยังไม่ระบุชื่อ';
    save();
  };
  wrap.append(input);
  return wrap;
}
function counterTotal(person, index) {
  return Object.values(person.events).reduce((sum, counts) => sum + counts[index], 0);
}
let refreshCounters = [];
function renderPeople() {
  refreshCounters = [];
  $('people').replaceChildren();
  if (!state.people.length) $('people').append(make('p', 'ยังไม่มีรายชื่อเพื่อนร่วมงาน', 'card'));
  state.people.forEach((person, index) => {
    const card = make('article', undefined, 'card person');
    const heading = make('h2', person.name.trim() || 'ยังไม่ระบุชื่อ');
    const stageLabel = make('label', 'ระดับความคุ้นเคย (ประเมินเอง)');
    const stage = make('select');
    familiar.forEach((label, number) => {
      const option = make('option', label);
      option.value = number;
      stage.append(option);
    });
    stage.value = person.stage;
    stage.onchange = () => { person.stage = Number(stage.value); save(); };
    stageLabel.append(stage);
    card.append(heading, inputField(person, 'name', 'ชื่อเล่นหรือนามสมมติ'), inputField(person, 'interest', 'ความสนใจหรือเรื่องที่ชอบคุย'), stageLabel, inputField(person, 'note', 'เรื่องที่อยากจำ', true));
    const counts = make('div', undefined, 'counter-list');
    const refreshers = [];
    eventLabels.forEach((label, eventIndex) => {
      const row = make('div', undefined, 'between counter');
      const controls = make('div');
      const output = make('output');
      output.setAttribute('aria-label', 'ยอดสะสม ' + label);
      function change(amount) {
        const today = dateKey();
        const values = person.events[today] ?? [0, 0, 0];
        const next = values[eventIndex] + amount;
        if (!validInt(next, 999999)) return;
        values[eventIndex] = next;
        if (values.some(Boolean)) person.events[today] = values;
        else delete person.events[today];
        refreshers.forEach(update => update());
        save();
      }
      const minus = button('−', () => change(-1), 'round');
      minus.setAttribute('aria-label', 'ลดจำนวนวันนี้ · ' + label);
      const plus = button('+', () => change(1), 'round');
      plus.setAttribute('aria-label', 'เพิ่มจำนวนวันนี้ · ' + label);
      refreshers.push(() => {
        const todayCount = person.events[dateKey()]?.[eventIndex] ?? 0;
        minus.disabled = todayCount === 0;
        plus.disabled = todayCount >= 999999;
        output.textContent = counterTotal(person, eventIndex);
      });
      controls.append(minus, output, plus);
      row.append(make('span', label), controls);
      counts.append(row);
    });
    refreshers.forEach(update => update());
    refreshCounters.push(...refreshers);
    counts.prepend(make('p', 'ยอดสะสม · กด + หรือ − เพื่อแก้รายการของวันนี้'));
    card.append(counts, button('ลบรายชื่อ', () => {
      if (!confirm('ลบรายชื่อและบันทึกของคนนี้?')) return;
      state.people.splice(index, 1);
      save();
      renderPeople();
      $('person-name').focus();
    }, 'danger'));
    $('people').append(card);
  });
}
$('add-person').onsubmit = event => {
  event.preventDefault();
  const name = $('person-name').value.trim();
  if (!name) {
    $('person-name').value = '';
    $('person-name').reportValidity();
    return;
  }
  state.people.push({name, interest: '', stage: 0, note: '', events: {}});
  $('person-name').value = '';
  save();
  renderPeople();
  $('people').lastElementChild.querySelector('input').focus();
};

function renderBadges() {
  $('badge-total').textContent = 'ปลดล็อกแล้ว ' + Object.keys(state.unlocked).length + ' จาก ' + badgeList.length;
  $('awards').replaceChildren(...badgeList.map(([key, title, criterion, icon, color]) => {
    const unlocked = state.unlocked[key];
    const tile = make('span', undefined, 'tile ' + (unlocked ? color : 'sage'));
    tile.append(glyph(icon));
    const card = make('article', undefined, 'card ' + (unlocked ? 'unlocked' : 'locked'));
    card.append(tile, make('h2', title), make('p', criterion), make('small', unlocked ? 'ปลดล็อกแล้ว' : 'ยังไม่ปลดล็อก'));
    return card;
  }));
  const previous = awards.filter((_, index) => state.legacy.awards[index]);
  $('legacy-panel').hidden = previous.length === 0;
  $('legacy-awards').replaceChildren(...previous.map(award => make('li', award)));
}

function weekRange(offset) {
  const start = new Date();
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + offset * 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return [dateKey(start), dateKey(end)];
}
function weekValues([start, end]) {
  const within = key => key && key >= start && key <= end;
  const done = Object.values(state.checks).filter(within).length;
  const entries = Object.entries(state.journal).filter(([key]) => within(key)).map(([, entry]) => entry);
  const energy = entries.filter(entry => entry.energy).map(entry => energyLevels.indexOf(entry.energy) + 1);
  const counts = [0, 0, 0];
  state.people.forEach(person => Object.entries(person.events).forEach(([key, days]) => {
    if (within(key)) days.forEach((count, index) => { counts[index] += count; });
  }));
  return [done, done * 10, entries.length, energy.length ? energy.reduce((sum, level) => sum + level, 0) / energy.length : null, ...counts];
}
function renderWeekly() {
  const range = weekRange(weekOffset);
  const current = weekValues(range);
  const previous = weekValues(weekRange(weekOffset - 1));
  const mini = weekValues(weekRange(0));
  const difference = mini[0] - weekValues(weekRange(-1))[0];
  const change = difference ? (difference > 0 ? '+' : '') + difference + ' ภารกิจจากสัปดาห์ก่อน' : 'จำนวนภารกิจเท่ากับสัปดาห์ก่อน';
  $('week-mini').textContent = mini[0] + ' ภารกิจ · ' + mini[1] + ' XP · บันทึก ' + mini[2] + ' วัน';
  $('week-mini').append(make('small', change));
  const dates = new Intl.DateTimeFormat('th-TH', {day: 'numeric', month: 'short', year: 'numeric'});
  $('week-label').textContent = range.map(value => dates.format(parseDate(value))).join(' – ');
  $('next-week').disabled = weekOffset >= 0;
  const table = make('table', undefined, 'weekly-table');
  const thead = table.createTHead().insertRow();
  for (const label of ['รายการ', 'สัปดาห์นี้', 'สัปดาห์ก่อน', 'เปลี่ยนแปลง']) {
    const th = make('th', label);
    th.scope = 'col';
    thead.append(th);
  }
  const format = number => number === null ? '—' : Number(number.toFixed(1)).toLocaleString('th-TH');
  const body = table.createTBody();
  ['ภารกิจที่ทำ', 'XP จากภารกิจ', 'วันที่บันทึก', 'พลังใจเฉลี่ย (1–3)', ...eventLabels].forEach((label, index) => {
    const row = body.insertRow();
    const th = make('th', label);
    th.scope = 'row';
    row.append(th);
    const delta = current[index] === null || previous[index] === null ? null : current[index] - previous[index];
    row.insertCell().textContent = format(current[index]);
    row.insertCell().textContent = format(previous[index]);
    row.insertCell().textContent = (delta > 0 ? '+' : '') + format(delta);
  });
  $('week-report').replaceChildren(table);
  if (Object.values(state.checks).some(value => value === null)) $('week-report').append(make('p', 'ภารกิจจากแอปรุ่นเดิมที่ไม่มีวันที่ยังนับใน XP สะสม'));
}
$('prev-week').onclick = () => { weekOffset--; renderWeekly(); };
$('next-week').onclick = () => { if (weekOffset < 0) weekOffset++; renderWeekly(); };

function navigate(view, focusId) {
  document.querySelectorAll('.view').forEach(node => { node.hidden = node.id !== view; });
  document.querySelectorAll('.bottom button').forEach(node => {
    if (node.dataset.go === view) node.setAttribute('aria-current', 'page');
    else node.removeAttribute('aria-current');
  });
  if (view === 'calendar') {
    $('calendar-chapter').value = Math.floor(state.day / daysPerChapter);
    renderDays();
  }
  if (view === 'friends') renderPeople();
  if (view === 'badges') renderBadges();
  if (view === 'weekly') renderWeekly();
  if (view === 'home') { renderQuest(); renderJournal(); }
  const focus = focusId ? $(focusId) : $(view).querySelector('h1');
  focus.tabIndex = -1;
  focus.focus({preventScroll: true});
  if (focusId) focus.scrollIntoView({block: 'start'});
  else window.scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach(node => {
  node.onclick = () => {
    if (node.dataset.go === 'home') shownDay = state.day;
    navigate(node.dataset.go);
  };
});
$('settings-button').onclick = () => navigate('settings');

$('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], {type: 'application/json'}));
  const link = make('a');
  link.href = url;
  link.download = 'social-quest-' + dateKey() + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
$('import').onclick = () => $('backup-file').click();
$('backup-file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  let restored;
  try {
    restored = decode(JSON.parse(await file.text()));
  } catch {
    toast('ไฟล์สำรองไม่ถูกต้อง ข้อมูลปัจจุบันยังอยู่');
    return;
  }
  if (!confirm('แทนที่ข้อมูลปัจจุบันด้วยไฟล์สำรองนี้?')) return;
  if (!storeState(restored, true)) return;
  state = restored;
  shownDay = state.day;
  weekOffset = 0;
  save();
  toast('กู้คืนข้อมูลแล้ว');
};
$('reset').onclick = () => {
  if (!confirm('ล้างข้อมูลทั้งหมดในแอปนี้?')) return;
  const empty = fresh();
  if (!storeState(empty, true)) return;
  state = empty;
  shownDay = 0;
  weekOffset = 0;
  try { localStorage.removeItem(oldKey); } catch { /* The saved version takes precedence. */ }
  save();
  toast('ล้างข้อมูลแล้ว');
};

unlockBadges();
if (oldData) storeState(state);
renderStats();
renderQuest();
renderJournal();
renderWeekly();
const offlineStatus = $('offline-state');
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    offlineStatus.textContent = 'พร้อมเปิดแอปแบบออฟไลน์บนเบราว์เซอร์นี้';
  }).catch(() => {
    offlineStatus.textContent = 'เตรียมไฟล์ออฟไลน์ไม่สำเร็จ ลองเปิดใหม่ขณะออนไลน์';
  });
} else {
  offlineStatus.textContent = 'เปิดผ่าน HTTPS เพื่อใช้งานออฟไลน์';
}
