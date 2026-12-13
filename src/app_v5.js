// ===== v5: catalogue of companies and specialists, direct messages, teams =====
Object.assign(S, {ctab: 'firms', firm: -1, quoted: {}, team: [], threads: {}, dm: null, rfilt: -1});
Object.assign(NAVMAP, {catalog: 'catalog', dm: 'catalog'});
// [name, free %, MOQ, staff, rating, pro]
const FIRMS = [['Nur Tikuv', 40, 50, 28, 4.8, true], ['Andijon Trikotaj', 15, 300, 140, 4.6, true], ['Silk Road Wear', 60, 20, 12, 4.9, false], ['Namangan Uniform', 30, 100, 55, 4.5, false], ['Print Lab', 70, 10, 9, 4.7, false]];
// [name, role index, work colours, achievements, rating]
const PROS = [['Madina R.', 3, ['#2B2529', '#ff85a1', '#8fb3d9'], [0, 1, 4], 4.9], ['Aziz T.', 4, ['#3b5b85', '#2B2529', '#f4f1ee'], [1, 2], 4.8],
  ['Kamola Y.', 5, ['url(#adrasP)', '#ffd1dc', '#6b4e9b'], [3, 2], 4.9], ['Sardor K.', 4, ['#7d8b5a', '#d8c3a5', '#2B2529'], [0, 4], 4.7],
  ['Dilnoza A.', 3, ['#e0004a', '#f2c14e', '#3d8b7d'], [2, 3], 4.9], ['Jasur M.', 6, ['#9aa5b1', '#1f3a5f', '#2B2529'], [0, 1], 4.8]];
const who = id => id[0] === 'f' ? {n: FIRMS[+id.slice(1)][0], s: t('firmTypes')[+id.slice(1)] + ' · ' + t('cities')[+id.slice(1)]} : {n: PROS[+id.slice(1)][0], s: t('roles')[PROS[+id.slice(1)][1]]};
const avatar = n => `<div class="av">${esc(n[0])}</div>`;

SCR.catalog = () => {
  const n = Object.keys(S.threads).length;
  const tabs = `<div class="tabs">${[['firms', 'tFirms'], ['pros', 'tPros'], ['msgs', 'tMsgs']].map(([k, l]) => `<button class="${S.ctab === k ? 'on' : ''}" data-a="ctab" data-v="${k}">${t(l)}${k === 'msgs' && n ? ` (${n})` : ''}</button>`).join('')}</div>`;
  let body = '';
  if (S.ctab === 'firms') {
    const order = FIRMS.map((x, i) => i).sort((a, b) => FIRMS[b][5] - FIRMS[a][5]);
    body = `<div class="card adcard"><span class="adl">${t('adLabel')}</span><b>${t('ad')}</b><button class="linkish left" data-a="firm" data-v="2">${t('more')} →</button></div>`
      + order.map(i => { const [nm, free, moq, , r, pro] = FIRMS[i];
        return `<div class="card g8${pro ? ' procard' : ''}"><div class="row">${avatar(nm)}<div class="grow"><b>${nm}</b><span class="mut">${esc(t('firmTypes')[i])} · ${esc(t('cities')[i])} · ★ ${r}</span></div>${pro ? `<span class="probadge">${t('promoted')}</span>` : ''}</div>
          <span class="note">${esc(t('firmSpec')[i])}</span>
          <div class="kv"><span>${t('firmFree')}</span><b>${free}%</b></div><div class="bar b8"><div style="width:${free}%"></div></div>
          <div class="kv"><span>${t('firmStock')}</span><b>${esc(t('firmStockV')[i])}</b></div><div class="kv"><span>${t('firmMoq')}</span><b>${moq} ${t('pcs')}</b></div>
          <div class="row2"><button class="ghost sm" data-a="dmOpen" data-v="f${i}">${t('write')}</button><button class="btn small" data-a="firm" data-v="${i}">${t('more')}</button></div></div>`; }).join('')
      + `<p class="note">${t('pricing')}</p><span class="unit center">${t('demoData')}</span>`;
  } else if (S.ctab === 'pros') {
    const team = S.team.length ? `<div class="chips tight">${S.team.map(id => `<span class="tag">${esc(who(id).n)} · ${esc(who(id).s)}</span>`).join('')}</div>${S.team.length >= 2 ? `<span class="pill ok">✓ ${t('teamReady')}</span><button class="btn small" data-a="teamJobs">${t('teamJobs')} →</button>` : ''}` : `<span class="note">${t('teamEmpty')}</span>`;
    const roles = [...new Set(PROS.map(p => p[1]))];
    body = `<div class="card g8 teamcard"><b>${t('myTeam')} (${S.team.length})</b>${team}</div>
      <div class="chips scrollx"><button class="chip sm${S.rfilt < 0 ? ' sel' : ''}" data-a="rfilt" data-v="-1">${t('allRoles')}</button>${roles.map(r => `<button class="chip sm${S.rfilt === r ? ' sel' : ''}" data-a="rfilt" data-v="${r}">${esc(t('roles')[r])}</button>`).join('')}</div>`
      + PROS.map((p, i) => ({p, i})).filter(({p}) => S.rfilt < 0 || p[1] === S.rfilt).map(({p: [nm, ri, cols, ach, r], i}) => `<div class="card g8">
        <div class="row">${avatar(nm)}<div class="grow"><b>${nm}</b><span class="mut">${esc(t('roles')[ri])} · ${t('city')} · ★ ${r}</span></div></div>
        <span class="mut">${t('works')}</span><div class="worksrow">${cols.map(c => `<div class="wk">${shirt(c, 64)}</div>`).join('')}</div>
        <div class="chips tight">${ach.map(a => `<span class="tag ach">★ ${esc(t('achiev')[a])}</span>`).join('')}</div>
        <div class="row2"><button class="ghost sm" data-a="dmOpen" data-v="p${i}">${t('write')}</button>${S.team.includes('p' + i) ? `<span class="pill ok">✓ ${t('inTeam2')}</span>` : `<button class="btn small" data-a="toTeam" data-v="p${i}">${t('toTeam')}</button>`}</div></div>`).join('');
  } else {
    const ids = Object.keys(S.threads);
    body = ids.length ? `<div class="card list">${ids.map(id => { const m = S.threads[id], last = m[m.length - 1];
      return `<button data-a="dmOpen" data-v="${id}"><span class="row" style="gap:10px">${avatar(who(id).n)}<span class="grow" style="text-align:left"><b>${esc(who(id).n)}</b><span class="mut">${esc((last.me || last.them || '').slice(0, 42))}…</span></span></span></button>`; }).join('')}</div>`
      : `<div class="empty"><b>${t('msgsEmpty')}</b><span class="note">${t('msgsEmptyS')}</span></div>`;
  }
  return `<div class="pad">${head(t('catSub'), t('catTitle'))}${tabs}${body}</div>`;
};
SCR.dm = () => {
  const id = S.dm, w = who(id), msgs = S.threads[id] || [], person = id[0] === 'p';
  return `<div class="chatwrap"><div class="top"><button class="back" data-a="dmBack">${t('back')}</button><div class="row">${avatar(w.n)}<div class="grow"><b>${esc(w.n)}</b><span class="mut">${esc(w.s)}</span></div>
      ${person ? (S.team.includes(id) ? `<span class="pill ok">✓ ${t('inTeam2')}</span>` : `<button class="btn small" data-a="toTeam" data-v="${id}">${t('toTeam')}</button>`) : ''}</div></div>
    <div class="chat" id="chat">${msgs.map(m => m.me ? `<div class="me">${esc(m.me)}</div>` : `<div class="ai">${esc(m.them)}</div>`).join('')}
      <div class="chips">${t('quick').map((q, i) => `<button class="chip sm" data-a="quick" data-v="${i}">${esc(q)}</button>`).join('')}</div></div>
    <div class="input"><label for="dmIn" class="sr">${t('dmPh')}</label><input id="dmIn" placeholder="${t('dmPh')}"><button class="mic" data-a="dmSend" aria-label="${t('send2')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 16-3-7z"/></svg></button></div></div>`;
};
function sendDm(text) {
  const id = S.dm; (S.threads[id] = S.threads[id] || []).push({me: text}); render(false);
  const k = S.threads[id].filter(m => m.them).length % 3;
  setTimeout(() => { S.threads[id].push({them: t('autoReply')[k]}); if (S.scr === 'dm') render(false); }, 900);
}
function extraOverlay5(h) {
  if (S.scr === 'catalog' && S.firm >= 0) {
    const i = S.firm, [nm, free, moq, staff, r] = FIRMS[i];
    return `<div class="scrim" data-a="closeFirm"></div><div class="sheet"><div class="row"><b class="s16">${nm}</b><button class="linkish" data-a="closeFirm">${t('close')}</button></div>
      <span class="mut">${esc(t('firmTypes')[i])} · ${esc(t('cities')[i])} · ★ ${r}</span>
      <div class="kv"><span>${t('firmEquip')}</span><b>${esc(t('firmEquipV')[i])}</b></div><div class="kv"><span>${t('firmStock')}</span><b>${esc(t('firmStockV')[i])}</b></div>
      <div class="kv"><span>${t('firmFree')}</span><b>${free}%</b></div><div class="kv"><span>${t('firmMoq')}</span><b>${moq} ${t('pcs')}</b></div><div class="kv"><span>${t('firmStaff')}</span><b>${staff}</b></div>
      ${S.quoted[i] ? `<span class="pill ok">✓ ${t('reqSent')}</span>` : ''}
      <div class="row2"><button class="ghost" data-a="dmOpen" data-v="f${i}">${t('write')}</button>${S.quoted[i] ? '' : `<button class="btn" data-a="quote" data-v="${i}">${t('reqQuote')}</button>`}</div></div>`;
  }
  return h;
}
Object.assign(ACT, {
  ctab: v => { S.ctab = v; render(); }, firm: v => { S.firm = +v; render(); }, closeFirm: () => { S.firm = -1; render(); },
  quote: v => { S.quoted[+v] = true; render(); }, rfilt: v => { S.rfilt = +v; render(); },
  dmOpen: v => { S.firm = -1; S.dm = v; S.threads[v] = S.threads[v] || []; go('dm'); },
  dmBack: () => { S.ctab = 'msgs'; if (!S.threads[S.dm].length) delete S.threads[S.dm]; go('catalog'); },
  toTeam: v => { if (!S.team.includes(v)) S.team.push(v); render(); },
  quick: v => sendDm(t('quick')[+v]),
  dmSend: () => { const el = document.getElementById('dmIn'); if (el && el.value.trim()) sendDm(el.value.trim()); },
  teamJobs: () => go(isPro() ? 'jobs' : 'proc')
});
document.addEventListener('keydown', e => { if (e.target.id === 'dmIn' && e.key === 'Enter' && e.target.value.trim()) sendDm(e.target.value.trim()); });
