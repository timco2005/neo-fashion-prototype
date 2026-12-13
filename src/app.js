{
const S = {lang:'ru', scr:'login', lstep:'start', role:0, itab:'base', pin:-1, own:null, sheet:false,
  fabric:0, color:0, print:0, printImg:null, text:'', patch:0, fromB:false,
  step:0, ans:[], extra:[], calcLoading:false, viz:null,
  tteam:'cand', cand:[0,0,0,0], cnt:[null,null,null,null], pro:-1, ms:['review','wait','wait','wait'], cel:null,
  mk:'retail', q:'', filt:-1, rfq:false, offer:-1, pool:false, ordered:false, size:'L',
  aiState:null, aiTags:[], aiSum:'', typing:false, urlSaved:false};
let AI_URL = '';
try { AI_URL = new URLSearchParams(location.search).get('ai') || localStorage.getItem('neoAI') || ''; } catch (e) {}
const view = document.getElementById('view'), nav = document.getElementById('nav'), layer = document.getElementById('layer');
const t = k => D[S.lang][k];
const f = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const dec = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', S.lang === 'en' ? '.' : ',');
const COLORS = ['#2B2529','#f4f1ee','#ff85a1','#8fb3d9','#7d8b5a','#d8c3a5','#e0004a','#1f3a5f','#6b4e9b','#f2c14e','#3d8b7d','#b5651d','#9aa5b1','#ffd1dc'];
const LIGHT = [1,2,3,5,9,12,13];
const TS = 'M70 30L40 42 8 82l30 22 14-16v112h116V88l14 16 30-22-32-40-30-12c-8 16-22 24-40 24S78 46 70 30z';
const PATCH = ['none','#7a4a2b','#3b5b85','#b07a4f'];
const DEF = [0,1,0,1,0,1,0,1,1];
const A = i => S.ans[i] ?? DEF[i];
const opt = i => t('opts')[i][A(i)];

// ---- derived numbers (code does the math) ----
function calc() {
  const qty = [20,50,100,300][A(1)], w = [150,160,180,160][A(3)];
  const m = qty * 0.78, kg = m * 11.2 / 39, simpleM = m / 0.882, savedKg = kg / 0.882 - kg;
  const extra = qty >= 300 ? 4 : qty >= 100 ? 2 : 0, days = 17 + extra, term = [14,21,30][A(8)];
  const base = [[0,2,300],[2,2,250],[2,3,1150],[5,2,120],[7,1,150],[8,1,400],[9,4,1100],[13,1,100],[14,1,150],[15,2,150]];
  const st = base.map(([s, d, k], i) => {
    const start = i > 6 ? s + extra : s, dur = i === 6 ? d + extra : d;
    return {start, dur, sum: k * 1000 * qty / 50};
  });
  return {qty, w, m, kg, simpleM, savedKg, days, term, total: qty * 77400, st};
}
const brief = () => ({item: opt(0), qty: [20,50,100,300][A(1)], fabric: opt(2), w: opt(3), color: opt(4), size: opt(5), logo: opt(6), budget: opt(7), term: opt(8)});

// ---- real AI through the n8n webhook ----
async function ai(body) {
  const c = new AbortController(), tm = setTimeout(() => c.abort(), 30000);
  try {
    const r = await fetch(AI_URL, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...body, lang: S.lang}), signal: c.signal});
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'AI error');
    return j;
  } finally { clearTimeout(tm); }
}
const shrink = url => new Promise(res => {
  const im = new Image();
  im.onload = () => { const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .85)); };
  im.onerror = () => res(url); im.src = url;
});
const FIELDS = ['item','qty','fabric','width','color','size','logo','budget','term'], MAXI = [3,3,3,2,3,2,2,2,2];
function applyBrief(r) {
  let n = 0;
  FIELDS.forEach((k, i) => {
    let v = r[k];
    if (v === null || v === undefined || v === '') return;
    if (k === 'qty') { const q = +v; if (!q) return; v = [20,50,100,300].reduce((b, x, j, arr) => Math.abs(x - q) < Math.abs(arr[b] - q) ? j : b, 0); }
    v = +v; if (!Number.isInteger(v) || v < 0 || v > MAXI[i]) return;
    S.ans[i] = v; n++;
  });
  if (Number.isInteger(r.color) && r.color >= 0 && r.color < 4) S.color = r.color;
  if (r.fabric === 3) S.fabric = 3; else if (Number.isInteger(r.fabric)) S.fabric = [0,0,2][r.fabric] ?? 0;
  return n;
}
const nextMissing = () => { for (let i = 0; i < 9; i++) if (S.ans[i] === undefined) return i; return 9; };
const filled = () => S.ans.filter(x => x !== undefined).length;
async function analyzePhoto() {
  S.sheet = true;
  if (!AI_URL) { S.aiState = 'demo'; render(); return; }
  S.aiState = 'loading'; render();
  try { const r = await ai({mode: 'photo', image: await shrink(S.own)}); S.aiTags = Array.isArray(r.tags) ? r.tags.slice(0, 6) : []; S.aiSum = r.summary || ''; applyBrief(r); S.aiState = 'real'; }
  catch (e) { S.aiState = 'fail'; }
  render();
}
async function sendText(text) {
  S.extra.push({me: text});
  if (!AI_URL) { S.extra.push({ai: t('demoReply')}); render(false); return; }
  S.typing = true; render(false);
  try { const r = await ai({mode: 'text', text}); applyBrief(r); S.step = nextMissing(); S.extra.push({ai: (r.reply ? r.reply + ' ' : '') + f(t('aiFilled'), {n: filled()})}); }
  catch (e) { S.extra.push({ai: t('aiFail'), retry: text}); }
  S.typing = false; render(false);
}

// ---- small pieces ----
const shirt = (fill, size, inner = '') => `<svg width="${size}" height="${size}" viewBox="0 0 220 220" aria-hidden="true"><path d="${TS}" fill="${fill}"/>${inner}</svg>`;
const chips = (arr, sel, act, cls = 'chip') => arr.map((x, i) => `<button class="${cls}${i === sel ? ' sel' : ''}" data-a="${act}" data-v="${i}">${esc(x)}</button>`).join('');
const back = to => `<button class="back" data-a="go" data-v="${to}">${t('back')}</button>`;
const head = (sub, title) => `<div><div class="sub">${esc(sub)}</div><h1>${esc(title)}</h1></div>`;
const swatches = (sel, act) => COLORS.map((c, i) => `<button class="sw${i === sel ? ' sel' : ''}" style="background:${c}" data-a="${act}" data-v="${i}" aria-label="${c}"></button>`).join('');

// ---- screens ----
const SCR = {};
SCR.login = () => {
  if (S.lstep === 'role') return `<div class="pad">${head(t('roleSub'), t('roleTitle'))}
    <div class="roles">${t('roles').map((r, i) => `<button class="rolec${i === S.role ? ' sel' : ''}" data-a="role" data-v="${i}"><b>${esc(r)}</b><span>${esc(t('roleDesc')[i])}</span></button>`).join('')}</div>
    <button class="btn" data-a="enter">${t('cont')}</button></div>`;
  const code = S.lstep === 'code' || S.lstep === 'ok' ? `<div class="card codebox"><b>${t('codeTitle')}</b><div class="code">482 913</div><span class="note">${t('codeHint')}</span>
    <span class="status ${S.lstep === 'ok' ? 'ok' : ''}">${S.lstep === 'ok' ? '✓ ' + t('confirmed') : t('waiting')}</span></div>` : '';
  return `<div class="pad center"><div class="logo">NEO<br>FASHION</div><p class="tagline">${t('tag')}</p>${code}
    <button class="btn tgbtn" data-a="tg"><svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M21.5 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM8.7 13.5l9.6-6c.5-.3.9-.1.5.2l-8.2 7.4-.3 3.4z"/></svg>${t('tg')}</button>
    <button class="ghost" data-a="demo">${t('demoLogin')}</button></div>`;
};
SCR.ideas = () => {
  const pins = [['#fae0e4',140,shirt('#2B2529',90)],['#efe9ea',170,`<svg width="90" height="90" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="40" r="34" fill="#8a8287"/><path d="${TS}" fill="#8a8287"/></svg>`],
    ['#fff1e0',190,'<svg width="90" height="110" viewBox="0 0 220 260" aria-hidden="true"><path d="M80 20h60l8 40-14 30 46 150H40L86 90 72 60z" fill="url(#adrasP)"/></svg>'],
    ['#e3ebf5',150,shirt('#3b5b85',90)],['#f6e7f0',160,shirt('url(#adrasP)',90)],['#fde6ec',140,shirt('#ff85a1',90)]];
  const body = S.itab === 'base'
    ? `<div class="pins">${pins.map(([bg, h, svg], i) => `<button class="pin${i === S.pin ? ' sel' : ''}" data-a="pin" data-v="${i}" style="background:${bg};min-height:${h}px">${svg}<span>${esc(t('pins')[i])}</span></button>`).join('')}</div>`
    : `<div class="drop">${S.own ? `<img src="${S.own}" alt="">` : ''}<span class="note">${t('uploadHint')}</span><label class="btn small"><input type="file" accept="image/*" id="ownFile" class="sr">${t('uploadBtn')}</label></div>`;
  return `<div class="pad">${head(t('ideasSub'), t('ideas'))}
    <div class="tabs"><button class="${S.itab === 'base' ? 'on' : ''}" data-a="itab" data-v="base">${t('tabBase')}</button><button class="${S.itab === 'own' ? 'on' : ''}" data-a="itab" data-v="own">${t('tabOwn')}</button></div>
    ${body}<button class="ghost" data-a="go" data-v="build">${t('ownDesign')}</button><button class="linkish" data-a="go" data-v="chat">${t('orChat')}</button></div>`;
};
SCR.build = () => {
  const fill = S.fabric === 3 ? 'url(#adrasP)' : COLORS[S.color];
  const tc = S.fabric !== 3 && LIGHT.includes(S.color) ? '#2B2529' : '#ffffff';
  const inner = (S.print === 1 && S.printImg ? `<defs><clipPath id="pc"><rect x="80" y="66" width="60" height="60" rx="6"/></clipPath></defs><image href="${S.printImg}" x="80" y="66" width="60" height="60" preserveAspectRatio="xMidYMid slice" clip-path="url(#pc)"/>` : '')
    + (S.print === 2 ? '<circle cx="110" cy="96" r="22" fill="none" stroke="#ff85a1" stroke-width="4"/><circle cx="110" cy="96" r="10" fill="#ffd24d"/><circle cx="110" cy="66" r="6" fill="#ff85a1"/><circle cx="110" cy="126" r="6" fill="#ff85a1"/><circle cx="80" cy="96" r="6" fill="#ff85a1"/><circle cx="140" cy="96" r="6" fill="#ff85a1"/>' : '')
    + `<text id="bText" x="110" y="160" text-anchor="middle" font-family="Manrope,sans-serif" font-size="16" font-weight="800" fill="${tc}">${esc(S.text)}</text>`
    + (S.patch ? `<rect x="134" y="58" width="24" height="28" rx="4" fill="${PATCH[S.patch]}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>` : '');
  return `<div class="pad">${back('ideas')}${head(t('builderSub'), t('builder'))}
    <div class="preview">${shirt(fill, 190, inner)}</div>
    <div class="opt"><b>${t('bFabric')}</b><div class="chips">${chips(t('fabrics'), S.fabric, 'fab', 'chip sm')}</div></div>
    <div class="opt"><b>${t('bColor')}</b><div class="chips">${swatches(S.color, 'col')}</div></div>
    <div class="opt"><b>${t('bPrint')}</b><div class="chips"><button class="chip sm${S.print === 0 ? ' sel' : ''}" data-a="prt" data-v="0">${t('prints')[0]}</button><label class="chip sm${S.print === 1 ? ' sel' : ''}"><input type="file" accept="image/*" id="printFile" class="sr">${t('prints')[1]}</label><button class="chip sm${S.print === 2 ? ' sel' : ''}" data-a="prt" data-v="2">${t('prints')[2]}</button></div></div>
    <div class="opt"><label for="bTextIn"><b>${t('bText')}</b></label><input id="bTextIn" class="txt" maxlength="16" placeholder="${t('textPh')}" value="${esc(S.text)}"></div>
    <div class="opt"><b>${t('bPatch')}</b><div class="chips">${chips(t('patches'), S.patch, 'pat', 'chip sm')}</div></div>
    <button class="btn" data-a="toChat">${t('toChat')}</button></div>`;
};
SCR.chat = () => {
  const msgs = [`<div class="ai">${t('hello')}</div>`];
  if (S.fromB) msgs.push(`<div class="ai">${t('fromBuilder')}</div>`);
  for (let i = 0; i < 9; i++) if (S.ans[i] !== undefined && i !== S.step) msgs.push(`<div class="ai">${esc(t('q')[i])}</div>`, `<div class="me">${esc(opt(i))}</div>`);
  S.extra.forEach(x => msgs.push(x.me ? `<div class="me">${esc(x.me)}</div>` : `<div class="ai">${esc(x.ai)}${x.retry ? `<br><button class="linkish left" data-a="retryText" data-v="${esc(x.retry)}">${t('retry')}</button>` : ''}</div>`));
  if (S.typing) msgs.push(`<div class="ai typing">${t('typing')}</div>`);
  if (S.step < 9) {
    msgs.push(`<div class="ai">${esc(t('q')[S.step])}</div>`);
    msgs.push(`<div class="chips">${t('opts')[S.step].map((o, i) => `<button class="chip${i === DEF[S.step] ? ' rec' : ''}" data-a="ans" data-v="${i}">${esc(o)}${i === DEF[S.step] ? ' · ' + t('rec') : ''}</button>`).join('')}</div>`);
  } else {
    const b = brief();
    msgs.push(`<div class="card summary"><b>${t('sumTitle')}</b>${t('stepNames').map((n, i) => `<div class="kv"><span>${esc(n)}</span><b>${esc(opt(i))}</b></div>`).join('')}
      <span class="note">${t('sumAsk')}</span><div class="row2"><button class="ghost" data-a="redo">${t('redo')}</button><button class="btn" data-a="yes">${t('yes')}</button></div></div>`);
  }
  const n = Math.min(S.step + 1, 9);
  return `<div class="chatwrap"><div class="top"><div class="row"><h1 class="h22">${t('navStudio')} <span class="aibadge ${AI_URL ? 'on' : ''}">${AI_URL ? t('aiOn') : t('aiOff')}</span></h1><span class="sub">${f(t('stepOf'), {n})} · ${esc(t('stepNames')[n - 1])}</span></div>
    <div class="bar"><div style="width:${S.step >= 9 ? 100 : n / 9 * 100}%"></div></div></div>
    <div class="chat" id="chat">${msgs.join('')}</div>
    <div class="input"><label for="msg" class="sr">msg</label><input id="msg" placeholder="${t('msgPh')}"><button class="mic" data-a="mic" aria-label="${t('mic')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg></button></div></div>`;
};
SCR.calc = () => {
  if (S.calcLoading) return `<div class="pad"><div class="sub">${t('calcing')}</div><div class="sk" style="height:34px;width:50%"></div><div class="sk" style="height:30px"></div>
    <div class="grid2"><div class="sk h90"></div><div class="sk h90"></div><div class="sk h90"></div><div class="sk h90"></div></div><div class="sk" style="height:200px"></div></div>`;
  const c = calc(), b = brief(), vz = S.viz ?? [0,1,2,3][A(4)];
  return `<div class="pad">${back('chat')}${head(t('briefOk'), t('calcTitle'))}
    <div class="chips tight">${[b.item, b.qty + ' ' + t('pcs'), b.fabric, b.w, b.color, b.logo].map((x, i) => `<span class="tag${i ? '' : ' dark'}">${esc(x)}</span>`).join('')}</div>
    <div class="grid2">
      <div class="card"><span class="lbl">${t('consumption')}</span><span class="big">${num(c.m)} ${t('m')}</span><span class="unit">${dec(c.kg)} ${t('kg')} · 180 g/m²</span></div>
      <div class="card"><span class="lbl">${t('saving')}</span><span class="big acc">11,8%</span><span class="unit">${dec(c.savedKg)} ${t('kg')}</span></div>
      <div class="card"><span class="lbl">${t('cost')}</span><span class="big s22">57 900</span><span class="unit">${t('sum')}</span></div>
      <div class="card dark"><span class="lbl">${t('recPrice')}</span><span class="big s22">~78 100</span><span class="unit">${t('sum')}</span></div></div>
    <div class="card g10"><div class="row"><h2>${t('nesting')}</h2><span class="unit">${t('fabW')} ${c.w} ${t('cm')}</span></div>
      <svg viewBox="0 0 322 150" class="nest" role="img" aria-label="${t('nesting')}"><rect width="322" height="150" rx="8" fill="#2B2529"/><path d="M8 8h62l8 14v58H0v-58z" fill="#ff477e"/><path d="M84 8h62l8 14v58h-78V22z" fill="#ff477e"/><path d="M160 8h62l8 14v58h-78V22z" fill="#ff85a1"/><path d="M236 8h62l8 14v58h-78V22z" fill="#ff85a1"/><path d="M8 88h48l-6 26H14z" fill="#fbb1bd"/><path d="M62 88h48l-6 26H68z" fill="#fbb1bd"/><path d="M116 88h48l-6 26h-36z" fill="#fbb1bd"/><path d="M170 88h48l-6 26h-36z" fill="#fbb1bd"/><rect x="226" y="88" width="88" height="10" rx="3" fill="#fae0e4"/><rect x="226" y="104" width="88" height="10" rx="3" fill="#fae0e4"/><rect x="8" y="122" width="306" height="20" rx="4" fill="none" stroke="#9a8d93" stroke-dasharray="4 4"/><text x="161" y="136" text-anchor="middle" font-family="Manrope,sans-serif" font-size="11" font-weight="600" fill="#f7cad0">${t('saved')}</text></svg>
      <div class="legend">${t('parts').map((p, i) => `<span><i style="background:${['#ff477e','#ff85a1','#fbb1bd','#fae0e4'][i]}"></i>${esc(p)}</span>`).join('')}</div>
      <b class="small">${t('compare')}</b>
      <div class="cmp"><span>${t('simple')}</span><div><i style="width:100%;background:#c9b8be"></i></div><b>${dec(c.simpleM)} ${t('m')}</b></div>
      <div class="cmp"><span>${t('optimal')}</span><div><i style="width:88.2%"></i></div><b>${num(c.m)} ${t('m')}</b></div>
      <p class="note">${t('codeNote')}</p></div>
    <div class="card g10"><h2>${t('viz')}</h2><div class="vizrow">${shirt(COLORS[vz], 110, A(6) < 2 ? `<text x="110" y="100" text-anchor="middle" font-family="Manrope,sans-serif" font-size="16" font-weight="800" fill="${LIGHT.includes(vz) ? '#2B2529' : '#ff85a1'}">LOGO</text>` : '')}<div class="chips sw-sm">${swatches(vz, 'viz')}</div></div><span class="note">${t('vizHint')}</span></div>
    <button class="btn" data-a="go" data-v="proc">${t('toProc')}</button><span class="unit center">${t('approx')}</span></div>`;
};
SCR.proc = () => {
  const c = calc(), late = c.term < c.days;
  return `<div class="pad">${back('calc')}${head(brief().qty + ' · ' + brief().item, t('procTitle'))}
    <div class="totals"><div><span>${t('term')}</span><b>${c.days} ${t('d')}</b></div><div><span>${t('total')}</span><b>${dec(c.total / 1e6)} ${t('mln')}</b></div><div><span>${t('perPc')}</span><b>~77 400</b></div></div>
    <div class="alert ${late ? 'bad' : 'good'}">${late ? f(t('warn'), {a: c.term, b: c.days}) : f(t('fits'), {a: c.term})}</div>
    <div class="steps">${t('stages').map((s, i) => { const st = c.st[i]; return `<div class="step"><div class="sline"><span class="dot ${i < 2 ? 'done' : i === 2 ? 'cur' : 'todo'}">${i + 1}</span><b>${esc(s)}</b><span class="mut">${esc(t('roleShort')[i])}</span></div>
      <div class="sline2"><span class="mut">${st.dur} ${t('d')} · ${num(st.sum)} ${t('sum')}</span><div class="gantt"><i style="left:${st.start / c.days * 100}%;width:${st.dur / c.days * 100}%"></i></div></div></div>`; }).join('')}</div>
    <span class="unit center">${t('demoCalc')}</span><button class="btn" data-a="go" data-v="team">${t('toTeam')}</button></div>`;
};
const CANDS = [['Dilnoza A.',4.9,300000,2],['Sardor K.',4.8,250000,2],['Nur Tikuv',4.7,1100000,4],['Jasur M.',4.9,200000,17]];
SCR.team = () => {
  const tabs = `<div class="tabs"><button class="${S.tteam === 'cand' ? 'on' : ''}" data-a="tteam" data-v="cand">${t('tabCand')}</button><button class="${S.tteam === 'ms' ? 'on' : ''}" data-a="tteam" data-v="ms">${t('tabMs')}</button></div>`;
  let body;
  if (S.tteam === 'cand') {
    body = CANDS.map(([n, r, p, d], i) => {
      const st = S.cand[i], cn = S.cnt[i];
      const act = st === 0 ? `<button class="btn small" data-a="invite" data-v="${i}">${t('invite')}</button>`
        : st === 1 ? `<span class="pill">${t('invited')}</span>`
        : st === 2 ? `<div class="counter"><b>${t('counterIn')}: ${num(cn.p)} ${t('sum')} · ${cn.d} ${t('d')}</b><div class="row2"><button class="ghost sm" data-a="dec" data-v="${i}">${t('decline')}</button><button class="btn small" data-a="acc" data-v="${i}">${t('accept')}</button></div></div>`
        : st === 3 ? `<span class="pill ok">✓ ${t('inTeam')}</span>` : `<span class="pill">${t('declined')}</span>`;
      return `<div class="card cand"><div class="row"><div class="av">${n[0]}</div><div class="grow"><b>${n}</b><span class="mut">${esc(t('candRole')[i])} · ${t('city')} · ★ ${r}</span></div><span class="price">${num(p)}<br><small>${d} ${t('d')}</small></span></div>
        ${act}<button class="linkish left" data-a="pro" data-v="${i}">${t('asPro')} →</button></div>`;
    }).join('') + `<span class="unit center">${t('moreRoles')}</span>`;
  } else {
    const c = calc(), sums = [c.st[0].sum, c.st[1].sum, c.st[3].sum, c.st[6].sum];
    body = `<div class="steps">${t('ms').map((m, i) => { const st = S.ms[i];
      const lbl = {done: t('msDone'), review: t('msReview'), wait: t('msWait'), ret: t('msRet')}[st];
      return `<div class="ms"><div class="sline"><span class="dot ${st === 'done' ? 'done' : st === 'review' ? 'cur' : 'todo'}">${st === 'done' ? '✓' : i + 1}</span><b>${esc(m)}</b><span class="mut">${num(sums[i])} ${t('sum')}</span></div>
        <span class="mut">${lbl}</span>${st === 'review' ? `<div class="row2"><button class="ghost sm" data-a="ret" data-v="${i}">${t('ret')}</button><button class="btn small" data-a="appr" data-v="${i}">${t('approve')}</button></div>` : ''}</div>`; }).join('')}</div>
      <button class="btn" data-a="launch">${t('launch')}</button>`;
  }
  return `<div class="pad">${back('proc')}${head(brief().qty + ' · ' + brief().item, t('teamTitle'))}${tabs}${body}</div>`;
};
const PRODS = [['#2B2529',78100,4.9,''],['url(#adrasP)',420000,4.8,'Marg\'ilon'],['#8a8287',189000,4.6,''],['url(#adrasP)',265000,4.7,'Namangan']];
const mkList = () => {
  const q = S.q.trim().toLowerCase();
  const names = t('prods').slice(); if (S.step >= 9) names[0] = opt(0) + ' · ' + opt(4).toLowerCase();
  const items = names.map((n, i) => ({n, i})).filter(x => (!q || x.n.toLowerCase().includes(q)) && (S.filt !== 4 || PRODS[x.i][2] >= 4.7));
  if (!items.length) return `<div class="empty"><b>${t('nothing')}</b><span class="note">${t('nothingS')}</span></div>`;
  return `<div class="grid2">${items.map(({n, i}) => `<button class="prod" data-a="${i === 0 ? 'go' : 'noop'}" data-v="pre"><div class="pimg">${shirt(i === 0 && S.step >= 9 ? COLORS[[0,1,2,3][A(4)]] : PRODS[i][0], 90)}${i === 0 ? `<span class="badge">${t('preBadge')}</span>` : ''}</div><b>${esc(n)}</b><span class="mut">★ ${PRODS[i][2]} · ${PRODS[i][3] || t('city')}</span><b>${num(PRODS[i][1])} ${t('sum')}</b></button>`).join('')}</div>`;
};
SCR.market = () => {
  const tabs = `<div class="tabs"><button class="${S.mk === 'retail' ? 'on' : ''}" data-a="mk" data-v="retail">${t('tabRetail')}</button><button class="${S.mk === 'whole' ? 'on' : ''}" data-a="mk" data-v="whole">${t('tabWhole')}</button></div>`;
  if (S.mk === 'retail') return `<div class="pad"><h1>${t('mkTitle')}</h1>${tabs}
    <label for="mkq" class="sr">${t('search')}</label><input id="mkq" class="txt" placeholder="${t('search')}" value="${esc(S.q)}">
    ${S.q ? '' : `<div class="mut small">${t('popular')}</div><div class="chips tight">${t('popTags').map(x => `<button class="chip sm" data-a="pop" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
    <div class="chips scrollx">${chips(t('filters'), S.filt, 'filt', 'chip sm')}</div><div id="mkList">${mkList()}</div></div>`;
  const offers = [['Nur Tikuv',168000,14,4.8],['Andijon Textile',155000,21,4.6],['Silk Road Wear',172000,10,4.9]];
  return `<div class="pad"><h1>${t('mkTitle')}</h1>${tabs}
    <div class="card g10"><h2>${t('rfqTitle')}</h2><span class="note">${t('rfqHint')}</span>
      <div class="form"><label>${t('rfqItem')}<input class="txt" value="${esc(t('rfqItemV'))}"></label><div class="row2"><label>${t('rfqQty')}<input class="txt" inputmode="numeric" value="200"></label><label>${t('rfqTerm')}<input class="txt" inputmode="numeric" value="21"></label></div><label>${t('rfqBudget')}<input class="txt" inputmode="numeric" value="170 000"></label></div>
      ${S.rfq ? '' : `<button class="btn" data-a="rfq">${t('send')}</button>`}</div>
    ${S.rfq ? `<h2>${t('offersT')} (3)</h2>${offers.map(([n, p, d, r], i) => `<div class="card offer${S.offer === i ? ' chosen' : ''}"><div class="row"><div><b>${n}</b><span class="mut"> · ★ ${r}</span></div><b>${num(p)} ${t('sum')}</b></div><div class="row"><span class="mut">${f(t('offDays'), {d})}</span>${S.offer === i ? `<span class="pill ok">✓ ${t('picked')}</span>` : `<button class="btn small" data-a="offer" data-v="${i}">${t('pick')}</button>`}</div></div>`).join('')}`
      : `<div class="empty"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#c9b8be" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4h16v12H5.2L4 17.2z"/><path d="M8 9h8M8 12h5"/></svg><b>${t('emptyT')}</b><span class="note">${t('emptyS')}</span></div>`}
    <div class="card g10"><h2>${t('poolT')}</h2><span class="note">${f(t('poolS'), {n: S.pool ? 240 : 180})}</span><div class="bar b8"><div style="width:${(S.pool ? 240 : 180) / 3}%"></div></div>
      ${S.pool ? `<span class="pill ok">✓ ${t('poolJoined')}</span>` : `<button class="ghost" data-a="pool">${t('poolJoin')}</button>`}</div></div>`;
};
SCR.pre = () => {
  const b = brief(), c = calc(), n = S.ordered ? 33 : 32, q = Math.max(c.qty, 50), col = [0,1,2,3][A(4)];
  return `<div class="pad">${back('market')}
    <div class="hero">${shirt(COLORS[col], 190, `<text x="110" y="110" text-anchor="middle" font-family="Manrope,sans-serif" font-size="18" font-weight="800" fill="${LIGHT.includes(col) ? '#2B2529' : '#ff85a1'}">FIRMA</text>`)}<span class="tag hero-tag">${t('preTag')}</span></div>
    <div><h1 class="h22">${esc(f(t('prodTitle'), {item: b.item, color: b.color.toLowerCase()}))}</h1><div class="mut">${esc(f(t('prodSub'), b))}</div></div>
    <span class="big s26">78 100 ${t('sum')}</span>
    <div class="card g8"><div class="row"><b>${t('batch')}</b><b class="acc">${n} / ${q}</b></div><div class="bar b8"><div style="width:${n / q * 100}%"></div></div><p class="note">${f(t('batchNote'), {q})}</p></div>
    <div class="opt"><b>${t('sizeLbl')}</b><div class="chips">${['S','M','L','XL'].map(s => `<button class="chip size${s === S.size ? ' sel' : ''}" data-a="size" data-v="${s}">${s}</button>`).join('')}</div></div>
    ${S.ordered ? `<div class="donebox"><b>${f(t('inBatch'), {s: S.size})}</b><span>${t('notify')}</span><button class="linkish light" data-a="go" data-v="market">${t('toMarket')} →</button></div>` : `<button class="btn" data-a="order">${t('orderBtn')}</button>`}</div>`;
};
SCR.profile = () => `<div class="pad"><h1>${t('profTitle')}</h1>
  <div class="card row"><div class="av big-av">T</div><div class="grow"><b>Demo</b><span class="mut">${t('roleNow')}: ${esc(t('roles')[S.role])}</span></div></div>
  <div class="card list"><button data-a="go" data-v="proc">${t('myProj')} <span>1</span></button><button data-a="go" data-v="pre">${t('myOrders')} <span>${S.ordered ? 1 : 0}</span></button><button data-a="mk2">${t('sellerPanel')} <span>→</span></button></div>
  <div class="card g8"><label class="small" for="aiUrlIn">${t('aiUrl')}</label><input id="aiUrlIn" class="txt" inputmode="url" placeholder="http://localhost:5678/webhook/neo-ai" value="${esc(AI_URL)}"><span class="note">${t('aiUrlHint')}</span>
    <button class="btn small" data-a="saveUrl">${S.urlSaved ? '✓ ' + t('saved2') : t('save')}</button></div>
  <button class="ghost" data-a="switchRole">${t('switchRole')}</button><button class="linkish" data-a="restart">${t('restart')}</button></div>`;

// ---- overlays ----
function overlay() {
  let h = '';
  if (S.scr === 'ideas' && S.sheet) {
    const own = S.itab === 'own';
    const st = own ? S.aiState : null;
    const tags = st === 'real' ? S.aiTags : own ? t('ownTags') : t('tags')[S.pin];
    const body = st === 'loading' ? `<div class="loadrow"><span class="spin"></span>${t('aiLoading')}</div>`
      : `<div class="chips tight">${tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>${st === 'real' && S.aiSum ? `<p class="note">${esc(S.aiSum)}</p>` : ''}
        ${st === 'fail' ? `<div class="alert bad">${t('aiFail')}</div><button class="ghost sm" data-a="retryPhoto">${t('retry')}</button>` : `<span class="unit">${st === 'real' ? '✓ ' + t('aiReal') : t('aiDemo')}</span>`}`;
    h = `<div class="sheet"><div class="row"><b class="s16">${t('aiSees')}</b><button class="linkish" data-a="closeSheet">${t('close')}</button></div>${body}${st === 'loading' ? '' : `<button class="btn" data-a="go" data-v="build">${t('toBuilder')}</button>`}</div>`;
  }
  if (S.scr === 'team' && S.pro >= 0) {
    const i = S.pro, b = brief(), cn = S.cnt[i] || {p: Math.round(CANDS[i][2] * 1.15 / 1000) * 1000, d: CANDS[i][3] + 1};
    h = `<div class="scrim" data-a="closePro"></div><div class="sheet"><div class="row"><b class="s16">${CANDS[i][0]}</b><button class="linkish" data-a="closePro">${t('close')}</button></div>
      <span class="sub">${f(t('briefFor'), {r: t('candRole')[i]})}</span><div class="card soft">${esc(f(t('proBrief')[i], b))}</div>
      <div class="row2"><label class="small">${t('price')}<input id="cp" class="txt" inputmode="numeric" value="${cn.p}"></label><label class="small">${t('daysL')}<input id="cd" class="txt" inputmode="numeric" value="${cn.d}"></label></div>
      <button class="btn" data-a="proSend">${t('counterSend')}</button></div>`;
  }
  if (S.cel) {
    const conf = Array.from({length: 26}, (_, k) => `<i style="left:${(k * 37) % 100}%;background:${['#e0004a','#ff85a1','#ffd24d','#2B2529','#8fb3d9'][k % 5]};animation-delay:${(k % 7) * .08}s"></i>`).join('');
    h = `<div class="cel"><div class="conf">${conf}</div><div class="celcard"><div class="celicon">✓</div><b>${S.cel.type === 'ms' ? t('celebMs') : t('celebMk')}</b><span>${S.cel.type === 'ms' ? f(t('celebMsSub'), {x: num(S.cel.x)}) : t('celebMkSub')}</span><button class="btn" data-a="great">${t('great')}</button></div></div>`;
  }
  layer.innerHTML = h;
}

// ---- render ----
const NAVMAP = {ideas:'studio', build:'studio', chat:'studio', calc:'proj', proc:'proj', team:'proj', market:'market', pre:'market', profile:'profile'};
function render(keepScroll = true) {
  const y = view.scrollTop, chatY = document.getElementById('chat')?.scrollTop;
  document.documentElement.lang = S.lang;
  view.className = S.scr === 'chat' ? 'fixed' : '';
  view.innerHTML = SCR[S.scr]();
  view.classList.toggle('withnav', S.scr !== 'login');
  nav.style.display = S.scr === 'login' ? 'none' : '';
  nav.innerHTML = `<div>${[['market','navMarket'],['ideas','navStudio'],['proc','navProj'],['profile','navProfile']].map(([to, k]) => `<button class="${NAVMAP[S.scr] === NAVMAP[to] ? 'on' : ''}" data-a="go" data-v="${to}">${t(k)}</button>`).join('')}</div>`;
  document.querySelectorAll('#langs button').forEach(b => b.classList.toggle('on', b.dataset.l === S.lang));
  if (keepScroll) view.scrollTop = y;
  const ch = document.getElementById('chat'); if (ch) ch.scrollTop = keepScroll && chatY != null ? chatY : ch.scrollHeight;
  overlay();
}
const go = to => { S.scr = to; render(false); };
const later = (ms, fn) => setTimeout(() => { fn(); render(); }, ms);

const ACT = {
  go: v => go(v), noop: () => {},
  tg: () => { S.lstep = 'code'; render(); later(1600, () => { S.lstep = 'ok'; later(800, () => S.lstep = 'role'); }); },
  demo: () => { S.lstep = 'role'; render(); },
  role: v => { S.role = +v; render(); },
  enter: () => go(S.role === 1 ? 'market' : 'ideas'),
  itab: v => { S.itab = v; S.sheet = false; render(); },
  pin: v => { S.pin = +v; S.sheet = true; S.aiState = null; const pr = [[0,0],[12,0],[0,3],[3,0],[0,3],[2,1]][+v]; S.color = pr[0]; S.fabric = pr[1]; render(); },
  closeSheet: () => { S.sheet = false; render(); },
  fab: v => { S.fabric = +v; render(); }, col: v => { S.color = +v; render(); }, prt: v => { S.print = +v; render(); }, pat: v => { S.patch = +v; render(); },
  toChat: () => { S.fromB = true; go('chat'); },
  ans: v => { S.ans[S.step] = +v; S.step = nextMissing(); render(false); },
  redo: () => { S.step = 0; S.ans = []; render(false); },
  yes: () => { S.calcLoading = true; go('calc'); later(900, () => S.calcLoading = false); },
  viz: v => { S.viz = +v; render(); },
  tteam: v => { S.tteam = v; render(); },
  invite: v => { const i = +v; S.cand[i] = 1; render(); later(1300, () => { S.cnt[i] = S.cnt[i] || {p: Math.round(CANDS[i][2] * 1.15 / 1000) * 1000, d: CANDS[i][3] + 1}; S.cand[i] = 2; }); },
  acc: v => { S.cand[+v] = 3; render(); }, dec: v => { S.cand[+v] = 4; render(); },
  pro: v => { S.pro = +v; render(); }, closePro: () => { S.pro = -1; render(); },
  proSend: () => { const i = S.pro; S.cnt[i] = {p: +String(document.getElementById('cp').value).replace(/\D/g, '') || CANDS[i][2], d: +document.getElementById('cd').value || CANDS[i][3]}; S.cand[i] = 2; S.pro = -1; render(); },
  appr: v => { const i = +v, c = calc(); S.ms[i] = 'done'; if (S.ms[i + 1] === 'wait') S.ms[i + 1] = 'review'; S.cel = {type: 'ms', x: [c.st[0].sum, c.st[1].sum, c.st[3].sum, c.st[6].sum][i]}; render(); },
  ret: v => { const i = +v; S.ms[i] = 'ret'; render(); later(1500, () => S.ms[i] = 'review'); },
  launch: () => { S.cel = {type: 'mk'}; render(); },
  great: () => { const mk = S.cel.type === 'mk'; S.cel = null; mk ? go('pre') : render(); },
  mk: v => { S.mk = v; render(); }, pop: v => { S.q = v; render(); }, filt: v => { S.filt = S.filt === +v ? -1 : +v; render(); },
  rfq: () => { S.rfq = true; render(); }, offer: v => { S.offer = +v; render(); }, pool: () => { S.pool = true; render(); },
  size: v => { S.size = v; render(); }, order: () => { S.ordered = true; render(); },
  mk2: () => { S.mk = 'whole'; go('market'); },
  switchRole: () => { S.lstep = 'role'; go('login'); },
  retryPhoto: () => analyzePhoto(),
  retryText: v => { S.extra = S.extra.filter(x => x.retry !== v); S.extra.pop(); sendText(v); },
  saveUrl: () => { AI_URL = document.getElementById('aiUrlIn').value.trim(); try { localStorage.setItem('neoAI', AI_URL); } catch (e) {} S.urlSaved = true; render(); },
  mic: () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { S.extra.push({ai: t('voiceNo')}); render(false); return; }
    const rec = new SR(), inp = document.getElementById('msg'), btn = document.querySelector('.mic');
    rec.lang = {uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US'}[S.lang]; rec.interimResults = true;
    inp.value = ''; inp.placeholder = t('listening'); btn.classList.add('rec');
    rec.onresult = e => { inp.value = Array.from(e.results).map(r => r[0].transcript).join(''); };
    rec.onerror = () => {};
    rec.onend = () => { btn.classList.remove('rec'); inp.placeholder = t('msgPh'); if (inp.value.trim()) sendText(inp.value.trim()); };
    try { rec.start(); } catch (e) { btn.classList.remove('rec'); }
  },
  restart: () => location.reload()
};
document.addEventListener('click', e => {
  const l = e.target.closest('[data-l]'); if (l) { S.lang = l.dataset.l; render(); return; }
  const a = e.target.closest('[data-a]'); if (a && ACT[a.dataset.a]) ACT[a.dataset.a](a.dataset.v);
});
const readImg = (input, cb) => { const fl = input.files && input.files[0]; if (!fl) return; const r = new FileReader(); r.onload = () => cb(r.result); r.readAsDataURL(fl); };
document.addEventListener('change', e => {
  if (e.target.id === 'ownFile') readImg(e.target, u => { S.own = u; analyzePhoto(); });
  if (e.target.id === 'printFile') readImg(e.target, u => { S.printImg = u; S.print = 1; render(); });
});
document.addEventListener('input', e => {
  if (e.target.id === 'bTextIn') { S.text = e.target.value; const tx = document.getElementById('bText'); if (tx) tx.textContent = S.text; }
  if (e.target.id === 'mkq') { S.q = e.target.value; document.getElementById('mkList').innerHTML = mkList(); }
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'msg' && e.key === 'Enter' && e.target.value.trim()) sendText(e.target.value.trim());
});
render();
}
