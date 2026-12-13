// ===== v4: specialist side, earnings, cases, works feed =====
Object.assign(S, {taken: [false, false, false], jobBrief: -1, earn: ['paid', 'review', 'active'], busy: [2, 3, 9], myPins: [], hired: {}, saved: {}});
const isPro = () => S.role >= 3;
const PRO = S => S.role - 3; // 0 art, 1 pattern maker, 2 stylist, 3 manager, 4 workshop, 5 retail
const BASE = [300000, 250000, 200000, 200000, 1100000, 150000], MULT = [1, 1.6, 4], JDAYS = [21, 30, 25], JMATCH = [96, 88, 81];
const EARN = [250000, 120000, 300000];
const AUTHORS = [['Madina R.', 3], ['Aziz T.', 4], ['Nodira S.', 3], ['Bekzod U.', 7], ['Kamola Y.', 5], ['Nur Tikuv', 7]];
Object.assign(NAVMAP, {jobs: 'jobs', earn: 'earn'});
function navItems() {
  return isPro() ? [['jobs', 'navJobs'], ['ideas', 'navFeed'], ['catalog', 'navCat'], ['earn', 'navEarn'], ['profile', 'navProfile']]
                 : [['market', 'navMarket'], ['ideas', 'navStudio'], ['catalog', 'navCat'], ['proc', 'navProj'], ['profile', 'navProfile']];
}
const proBriefFor = () => { const r = PRO(S); return r === 2 ? t('proBrief2')[0] : r === 5 ? t('proBrief2')[1] : t('proBrief')[[0, 1, 0, 3, 2, 0][r]]; };
const earnList = () => {
  const items = t('earnItems').map((n, i) => ({n, s: EARN[i], st: S.earn[i], i}));
  S.taken.forEach((on, j) => { if (on) items.push({n: t('jobs')[j][0], s: BASE[PRO(S)] * MULT[j], st: S.earn[3 + j] || 'active', i: 3 + j}); });
  return items;
};
function celTitle() { return S.cel.type === 'ms' ? t('celebMs') : S.cel.type === 'pay' ? t('celebPay') : t('celebMk'); }
function celSub() { return S.cel.type === 'ms' ? f(t('celebMsSub'), {x: num(S.cel.x)}) : S.cel.type === 'pay' ? f(t('celebPaySub'), {x: num(S.cel.x)}) : t('celebMkSub'); }

SCR.jobs = () => {
  const r = PRO(S);
  const cap = r === 4 ? `<div class="card g8"><b class="small">${t('capacity')}</b><div class="days">${Array.from({length: 14}, (_, d) => `<button class="day${S.busy.includes(d) ? ' busy' : ''}" data-a="day" data-v="${d}" aria-pressed="${S.busy.includes(d)}">${13 + d > 31 ? 13 + d - 31 : 13 + d}</button>`).join('')}</div><span class="note">${t('capHint')}</span></div>` : '';
  const jobs = t('jobs').map(([title, who], j) => `<div class="card job g8">
      <div class="row"><b class="s16">${esc(title)}</b><span class="matchp">${JMATCH[j]}%<small>${t('match')}</small></span></div>
      <span class="mut">${esc(who)}</span>
      <div class="kv"><span>${t('yourPart')}</span><b>${num(BASE[r] * MULT[j])} ${t('sum')}</b></div><div class="kv"><span>${t('deadline')}</span><b>${JDAYS[j]} ${t('d')}</b></div>
      <span class="mut">${t('why')}:</span><div class="chips tight">${[t('rsnSkill')[r], t('rsnFree'), t('rsnRating')].map(x => `<span class="tag">✓ ${esc(x)}</span>`).join('')}</div>
      ${S.taken[j] ? `<span class="pill ok">✓ ${t('taken')}</span>` : `<div class="row2"><button class="ghost sm" data-a="jobBrief" data-v="${j}">${t('seeBrief')}</button><button class="btn small" data-a="take" data-v="${j}">${t('take')}</button></div>`}</div>`).join('');
  return `<div class="pad">${head(f(t('jobsSub'), {r: t('roles')[S.role]}), t('jobsHi'))}
    <div class="totals"><div><span>${t('stFree')}</span><b>${t('stFreeV')}</b></div><div><span>${t('stRating')}</span><b>★ 4.8</b></div><div><span>${t('stDone')}</span><b>${12 + S.earn.filter(x => x === 'paid').length - 1}</b></div></div>
    <div class="alert good">${t('noBid')}</div>${cap}${jobs}</div>`;
};
SCR.earn = () => {
  const items = earnList(), paid = items.filter(x => x.st === 'paid').reduce((a, x) => a + x.s, 0), esc2 = items.filter(x => x.st !== 'paid').reduce((a, x) => a + x.s, 0);
  return `<div class="pad"><h1>${t('earnTitle')}</h1>
    <div class="grid2"><div class="card dark"><span class="lbl">${t('earnPaid')}</span><span class="big s22">${num(paid)}</span><span class="unit">${t('sum')}</span></div><div class="card"><span class="lbl">${t('earnEscrow')}</span><span class="big s22">${num(esc2)}</span><span class="unit">${t('sum')}</span></div></div>
    <div class="steps">${items.map(x => `<div class="ms"><div class="sline"><span class="dot ${x.st === 'paid' ? 'done' : x.st === 'review' ? 'cur' : 'todo'}">${x.st === 'paid' ? '✓' : '•'}</span><b>${esc(x.n)}</b><span class="mut">${num(x.s)}</span></div>
      <span class="mut">${x.st === 'paid' ? t('stPaid') : x.st === 'review' ? t('stReview') : t('stActive')}</span>${x.st === 'active' ? `<button class="btn small" data-a="submitMs" data-v="${x.i}">${t('submit')}</button>` : ''}</div>`).join('')}</div>
    <p class="note">${t('earnFee')}</p></div>`;
};
const oldProfile = SCR.profile;
SCR.profile = () => {
  const base = oldProfile();
  if (!isPro()) return base;
  const cases = `<h2>${t('cases')}</h2>${t('caseItems').map(([n, q], i) => `<div class="card g8 casec"><div class="row"><b>${esc(n)}</b><span class="pill ok">✓ ${t('caseVerified')}</span></div><div class="caserow"><span class="tag">${t('stepNames')[0]}</span>→<span class="tag">${['PDF', 'tech pack'][i]}</span>→<span class="tag">★ 5.0</span></div><span class="note">${esc(q)}</span></div>`).join('')}`;
  return base.replace(`<button class="ghost" data-a="switchRole">`, cases + `<button class="ghost" data-a="switchRole">`);
};
const oldIdeas = SCR.ideas;
SCR.ideas = () => {
  let h = oldIdeas();
  if (S.itab !== 'base') return h;
  // author labels on pins
  AUTHORS.forEach(([n], i) => { h = h.replace(`<span>${esc(t('pins')[i])}</span></button>`, `<span>${esc(t('pins')[i])}</span><em class="auth">${n}</em></button>`); });
  const mine = S.myPins.map(u => `<div class="pin mine"><img src="${u}" alt=""><span>${t('you')}</span></div>`).join('');
  h = h.replace('<div class="pins">', `<div class="pins">${mine}`);
  if (isPro()) {
    h = h.replace(esc(t('ideasSub')), esc(t('feedSub'))).replace(`<h1>${esc(t('ideas'))}</h1>`, `<h1>${t('feedTitle')}</h1>`)
      .replace(`<button class="ghost" data-a="go" data-v="build">${t('ownDesign')}</button>`, `<label class="btn"><input type="file" accept="image/*" id="pubFile" class="sr">${t('publish')}</label>`)
      .replace(`<button class="linkish" data-a="go" data-v="chat">${t('orChat')}</button>`, '');
  } else {
    h = h.replace(esc(t('ideasSub')), esc(t('feedSub')));
  }
  return h;
};
function pinSheet() {
  const i = S.pin, [n, ri] = AUTHORS[i];
  return `<div class="sheet"><div class="row"><b class="s16">${esc(t('pins')[i])}</b><button class="linkish" data-a="closeSheet">${t('close')}</button></div>
    <div class="row author"><div class="av">${n[0]}</div><div class="grow"><b>${n}</b><span class="mut">${esc(t('roles')[ri])} · ${t('city')} · ★ 4.${9 - i % 3}</span></div><button class="ghost sm heart" data-a="savePin" data-v="${i}" aria-pressed="${!!S.saved[i]}">${S.saved[i] ? '♥ ' + t('saved3') : '♡ ' + t('save2')}</button></div>
    <div class="chips tight">${t('tags')[i].map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>
    <div class="row2">${S.hired[i] ? `<span class="pill ok">✓ ${t('hired')}</span>` : `<button class="ghost" data-a="hire" data-v="${i}">${t('hireAuthor')}</button>`}${isPro() ? '' : `<button class="btn" data-a="go" data-v="build">${t('sewThis')}</button>`}</div></div>`;
}
function extraOverlay(h) {
  if (S.scr === 'jobs' && S.jobBrief >= 0) {
    const j = S.jobBrief;
    return `<div class="scrim" data-a="closeJob"></div><div class="sheet"><div class="row"><b class="s16">${esc(t('jobs')[j][0])}</b><button class="linkish" data-a="closeJob">${t('close')}</button></div>
      <span class="sub">${f(t('briefFor'), {r: t('roles')[S.role]})}</span><div class="card soft">${esc(f(proBriefFor(), brief()))}</div>
      <div class="kv"><span>${t('yourPart')}</span><b>${num(BASE[PRO(S)] * MULT[j])} ${t('sum')}</b></div>
      <button class="btn" data-a="take" data-v="${j}">${t('take')}</button></div>`;
  }
  return typeof extraOverlay5 === 'function' ? extraOverlay5(h) : h;
}
Object.assign(ACT, {
  take: v => { S.taken[+v] = true; S.jobBrief = -1; render(); },
  jobBrief: v => { S.jobBrief = +v; render(); }, closeJob: () => { S.jobBrief = -1; render(); },
  day: v => { const d = +v; S.busy = S.busy.includes(d) ? S.busy.filter(x => x !== d) : [...S.busy, d]; render(); },
  submitMs: v => { const i = +v; S.earn[i] = 'review'; render(); later(1600, () => { S.earn[i] = 'paid'; const it = earnList().find(x => x.i === i); S.cel = {type: 'pay', x: it ? it.s : 0}; }); },
  hire: v => { S.hired[+v] = true; render(); }, savePin: v => { S.saved[+v] = !S.saved[+v]; render(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'pubFile') readImg(e.target, u => { S.myPins.unshift(u); render(); });
});
