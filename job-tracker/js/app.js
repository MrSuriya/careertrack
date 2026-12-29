const STORAGE_KEY = 'careertrack_apps_v1';
let apps = [];
let editingId = null;

const STATUS_ORDER = ['Applied','Screening','Interview','Offer','Rejected','Withdrawn'];
const STATUS_COLORS = { Applied:'#60a5fa', Screening:'#fbbf24', Interview:'#a78bfa', Offer:'#34d399', Rejected:'#f87171', Withdrawn:'#9ca3af' };

function load() {
  try { apps = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch(e){ apps = []; }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(apps)); }

function uid(){ return 'app_' + Date.now() + '_' + Math.random().toString(36).slice(2,7); }
function fmtDate(d){ if(!d) return '—'; const dt = new Date(d); return dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
function daysBetween(a,b){ return Math.round((new Date(b)-new Date(a))/(86400000)); }

// Seed demo data if empty
function seed() {
  if (apps.length) return;
  const demo = [
    {company:'Stripe',role:'Software Engineer',status:'Interview',dateApplied:'2026-11-10',source:'LinkedIn',salary:'$180k-$220k',location:'Remote',followup:'2026-12-02',notes:'Passed phone screen. Onsite scheduled.'},
    {company:'Notion',role:'Frontend Engineer',status:'Applied',dateApplied:'2026-11-18',source:'Company Website',salary:'$160k-$190k',location:'SF',followup:'2026-12-05',notes:'Referred by friend.'},
    {company:'Linear',role:'Product Engineer',status:'Screening',dateApplied:'2026-11-22',source:'Referral',salary:'$170k-$200k',location:'Remote',followup:'2026-11-30',notes:'Recruiter call next week.'},
    {company:'Vercel',role:'Full Stack Dev',status:'Rejected',dateApplied:'2026-10-28',source:'LinkedIn',salary:'$150k-$180k',location:'Remote',followup:'',notes:'No fit.'},
    {company:'Figma',role:'UI Engineer',status:'Offer',dateApplied:'2026-10-15',source:'Referral',salary:'$190k-$230k',location:'NYC',followup:'',notes:'Offer received! Negotiating.'},
    {company:'GitHub',role:'Software Engineer',status:'Applied',dateApplied:'2026-11-25',source:'Indeed',salary:'$170k-$210k',location:'Remote',followup:'2026-12-08',notes:''},
    {company:'Anthropic',role:'AI Engineer',status:'Interview',dateApplied:'2026-11-05',source:'Company Website',salary:'$200k-$260k',location:'SF',followup:'2026-12-01',notes:'Technical round passed.'},
    {company:'Shopify',role:'Backend Engineer',status:'Withdrawn',dateApplied:'2026-10-20',source:'Glassdoor',salary:'$140k-$170k',location:'Remote',followup:'',notes:'Withdrew.'},
  ];
  demo.forEach(d => { apps.push({ id: uid(), ...d, url:'', resume:'v1', createdAt: Date.now() }); });
  save();
}

// Views
document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.nav-btn').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  const v = b.dataset.view;
  document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));
  document.getElementById('view-'+v).classList.add('active');
  renderAll();
}));

// Modal
const modal = document.getElementById('modal');
document.getElementById('addAppBtn').addEventListener('click', () => openModal());
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if(e.target===modal) closeModal(); });

function openModal(app=null) {
  editingId = app ? app.id : null;
  document.getElementById('modalTitle').textContent = app ? 'Edit Application' : 'Add Application';
  const form = document.getElementById('appForm');
  form.reset();
  if (app) {
    Object.keys(app).forEach(k => {
      const el = form.elements[k];
      if (el) el.value = app[k] || '';
    });
  } else {
    form.elements.dateApplied.value = new Date().toISOString().slice(0,10);
  }
  modal.classList.add('open');
}
function closeModal(){ modal.classList.remove('open'); editingId=null; }

document.getElementById('appForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const data = {};
  new FormData(form).forEach((v,k)=> data[k]=v);
  if (editingId) {
    const idx = apps.findIndex(a=>a.id===editingId);
    apps[idx] = { ...apps[idx], ...data };
  } else {
    apps.push({ id: uid(), ...data, createdAt: Date.now() });
  }
  save(); closeModal(); renderAll();
});

// Detail modal
const detailModal = document.getElementById('detailModal');
document.getElementById('detailClose').addEventListener('click', ()=>detailModal.classList.remove('open'));
detailModal.addEventListener('click', e=>{ if(e.target===detailModal) detailModal.classList.remove('open'); });

function showDetail(id) {
  const a = apps.find(x=>x.id===id);
  if(!a) return;
  document.getElementById('detailTitle').textContent = a.company + ' — ' + a.role;
  const rows = [
    ['Status', `<span class="badge badge-${a.status}">${a.status}</span>`],
    ['Date Applied', fmtDate(a.dateApplied)],
    ['Source', a.source],
    ['Salary', a.salary || '—'],
    ['Location', a.location || '—'],
    ['Follow-up', a.followup ? fmtDate(a.followup) : '—'],
    ['Resume Version', a.resume || '—'],
    ['Job URL', a.url ? `<a href="${a.url}" target="_blank">Open link</a>` : '—'],
    ['Notes', a.notes || '—'],
  ];
  document.getElementById('detailBody').innerHTML = rows.map(([k,v])=>`<div class="detail-row"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('') +
    `<div class="form-actions" style="margin-top:12px">
      <button class="btn btn-ghost" onclick="openModal(apps.find(x=>x.id==='${id}'))">Edit</button>
      <button class="btn btn-danger" onclick="deleteApp('${id}')">Delete</button>
    </div>`;
  detailModal.classList.add('open');
}

function deleteApp(id){
  if(!confirm('Delete this application?')) return;
  apps = apps.filter(a=>a.id!==id);
  save(); renderAll();
  detailModal.classList.remove('open');
}

// Filters/search
['searchInput','filterStatus','filterSource','sortSelect'].forEach(id=>{
  document.getElementById(id).addEventListener('input', renderTable);
  document.getElementById(id).addEventListener('change', renderTable);
});

function filteredApps() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const st = document.getElementById('filterStatus').value;
  const src = document.getElementById('filterSource').value;
  let list = apps.filter(a => {
    if (st && a.status !== st) return false;
    if (src && a.source !== src) return false;
    if (q && !(`${a.company} ${a.role} ${a.notes} ${a.location}`.toLowerCase().includes(q))) return false;
    return true;
  });
  const sort = document.getElementById('sortSelect').value;
  if (sort==='newest') list.sort((a,b)=>new Date(b.dateApplied)-new Date(a.dateApplied));
  else if (sort==='oldest') list.sort((a,b)=>new Date(a.dateApplied)-new Date(b.dateApplied));
  else if (sort==='company') list.sort((a,b)=>a.company.localeCompare(b.company));
  else if (sort==='status') list.sort((a,b)=>STATUS_ORDER.indexOf(a.status)-STATUS_ORDER.indexOf(b.status));
  return list;
}

function renderTable() {
  const tbody = document.getElementById('appTableBody');
  const list = filteredApps();
  tbody.innerHTML = list.map(a=>`
    <tr>
      <td><strong>${esc(a.company)}</strong></td>
      <td>${esc(a.role)}</td>
      <td><span class="badge badge-${a.status}">${a.status}</span></td>
      <td>${fmtDate(a.dateApplied)}</td>
      <td>${esc(a.source)}</td>
      <td>${a.followup?fmtDate(a.followup):'—'}</td>
      <td class="actions">
        <button class="btn btn-ghost btn-sm" onclick="showDetail('${a.id}')">View</button>
        <button class="btn btn-ghost btn-sm" onclick="openModal(apps.find(x=>x.id==='${a.id}'))">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteApp('${a.id}')">Del</button>
      </td>
    </tr>`).join('');
  document.getElementById('emptyState').style.display = apps.length ? 'none' : 'block';
  // populate source filter
  const sel = document.getElementById('filterSource');
  const cur = sel.value;
  const sources = [...new Set(apps.map(a=>a.source))];
  sel.innerHTML = '<option value="">All Sources</option>' + sources.map(s=>`<option ${s===cur?'selected':''}>${s}</option>`).join('');
}

function esc(s){ return String(s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// Dashboard
function renderDashboard() {
  document.getElementById('stat-total').textContent = apps.length;
  const active = apps.filter(a=>!['Rejected','Withdrawn'].includes(a.status)).length;
  document.getElementById('stat-active').textContent = active;
  document.getElementById('stat-interviews').textContent = apps.filter(a=>a.status==='Interview').length;
  document.getElementById('stat-offers').textContent = apps.filter(a=>a.status==='Offer').length;
  const responded = apps.filter(a=>['Screening','Interview','Offer','Rejected'].includes(a.status)).length;
  document.getElementById('stat-response').textContent = apps.length ? Math.round(responded/apps.length*100)+'%' : '0%';
  const days = apps.filter(a=>a.status!=='Applied' && a.dateApplied).map(a=>daysBetween(a.dateApplied,new Date().toISOString().slice(0,10)));
  const avg = days.length ? Math.round(days.reduce((x,y)=>x+y,0)/days.length) : null;
  document.getElementById('stat-avgdays').textContent = avg===null?'—':avg+'d';

  const recent = [...apps].sort((a,b)=>new Date(b.dateApplied)-new Date(a.dateApplied)).slice(0,6);
  document.getElementById('recentList').innerHTML = recent.map(a=>`
    <div class="list-item">
      <div><div class="title">${esc(a.company)}</div><div class="sub">${esc(a.role)} · ${fmtDate(a.dateApplied)}</div></div>
      <span class="badge badge-${a.status}">${a.status}</span>
    </div>`).join('') || '<div class="sub">No applications yet</div>';

  const today = new Date().toISOString().slice(0,10);
  const upcoming = apps.filter(a=>a.followup && a.followup>=today).sort((a,b)=>new Date(a.followup)-new Date(b.followup)).slice(0,6);
  document.getElementById('upcomingList').innerHTML = upcoming.map(a=>`
    <div class="list-item">
      <div><div class="title">${esc(a.company)}</div><div class="sub">${fmtDate(a.followup)}</div></div>
      <span class="badge badge-${a.status}">${a.status}</span>
    </div>`).join('') || '<div class="sub">No upcoming follow-ups</div>';

  const counts = {};
  STATUS_ORDER.forEach(s=>counts[s]=apps.filter(a=>a.status===s).length);
  document.getElementById('statusBreakdown').innerHTML = STATUS_ORDER.map(s=>`
    <div class="list-item">
      <div><span class="badge badge-${s}">${s}</span></div>
      <div class="title">${counts[s]}</div>
    </div>`).join('');

  const srcCounts = {};
  apps.forEach(a=> srcCounts[a.source]=(srcCounts[a.source]||0)+1);
  const srcSorted = Object.entries(srcCounts).sort((a,b)=>b[1]-a[1]);
  document.getElementById('sourceBreakdown').innerHTML = srcSorted.map(([s,n])=>`
    <div class="list-item"><div class="title">${esc(s)}</div><div class="title">${n}</div></div>`).join('') || '<div class="sub">No data</div>';
}

// Pipeline (Kanban)
function renderPipeline() {
  const kanban = document.getElementById('kanban');
  kanban.innerHTML = STATUS_ORDER.map(s=>{
    const items = apps.filter(a=>a.status===s);
    return `<div class="kanban-col" data-status="${s}">
      <h4>${s} <span>${items.length}</span></h4>
      ${items.map(a=>`
        <div class="kanban-card" draggable="true" data-id="${a.id}">
          <div class="kc-company">${esc(a.company)}</div>
          <div class="kc-role">${esc(a.role)}</div>
          <div class="kc-meta">${esc(a.source)} · ${fmtDate(a.dateApplied)}</div>
        </div>`).join('')}
    </div>`;
  }).join('');

  // drag & drop
  document.querySelectorAll('.kanban-card').forEach(card=>{
    card.addEventListener('dragstart', e=>{ e.dataTransfer.setData('text/plain', card.dataset.id); card.style.opacity='0.5'; });
    card.addEventListener('dragend', e=>{ card.style.opacity='1'; });
  });
  document.querySelectorAll('.kanban-col').forEach(col=>{
    col.addEventListener('dragover', e=>{ e.preventDefault(); col.style.outline='2px dashed var(--accent)'; });
    col.addEventListener('dragleave', e=>{ col.style.outline='none'; });
    col.addEventListener('drop', e=>{
      e.preventDefault(); col.style.outline='none';
      const id = e.dataTransfer.getData('text/plain');
      const app = apps.find(a=>a.id===id);
      if(app){ app.status = col.dataset.status; save(); renderAll(); }
    });
  });
  document.querySelectorAll('.kanban-card').forEach(card=>{
    card.addEventListener('dblclick', ()=> showDetail(card.dataset.id));
  });
}

// Follow-ups
function renderFollowups() {
  const today = new Date().toISOString().slice(0,10);
  const list = apps.filter(a=>a.followup).sort((a,b)=>new Date(a.followup)-new Date(b.followup));
  document.getElementById('followupList').innerHTML = list.map(a=>{
    const overdue = a.followup < today;
    return `<div class="list-item">
      <div>
        <div class="title">${esc(a.company)} — ${esc(a.role)}</div>
        <div class="sub">${fmtDate(a.followup)} ${overdue?'<span style="color:var(--danger)">· OVERDUE</span>':''}</div>
      </div>
      <span class="badge badge-${a.status}">${a.status}</span>
    </div>`;
  }).join('') || '<div class="sub">No follow-ups scheduled</div>';
}

// Insights
function renderInsights() {
  // by month
  const monthCounts = {};
  apps.forEach(a=>{ const m = (a.dateApplied||'').slice(0,7); if(m) monthCounts[m]=(monthCounts[m]||0)+1; });
  const months = Object.keys(monthCounts).sort();
  const maxM = Math.max(...Object.values(monthCounts),1);
  document.getElementById('chartMonths').innerHTML = months.length ? months.map(m=>`
    <div class="bar" style="height:${Math.round(monthCounts[m]/maxM*160)}px">
      <span class="bar-val">${monthCounts[m]}</span>
      <span class="bar-label">${m.slice(5)}</span>
    </div>`).join('') : '<div class="sub">No data</div>';

  // status distribution
  const stCounts = STATUS_ORDER.map(s=>({s,n:apps.filter(a=>a.status===s).length})).filter(x=>x.n>0);
  const total = apps.length||1;
  document.getElementById('chartStatus').innerHTML = `<div class="pie-legend">` + stCounts.map(x=>`
    <div class="pie-row">
      <div class="pie-dot" style="background:${STATUS_COLORS[x.s]}"></div>
      <div style="flex:1">${x.s}</div>
      <div>${x.n} (${Math.round(x.n/total*100)}%)</div>
    </div>`).join('') + `</div>`;

  // source effectiveness (interviews/offers per source)
  const srcMap = {};
  apps.forEach(a=>{
    if(!srcMap[a.source]) srcMap[a.source]={total:0,interviews:0,offers:0};
    srcMap[a.source].total++;
    if(a.status==='Interview') srcMap[a.source].interviews++;
    if(a.status==='Offer') srcMap[a.source].offers++;
  });
  const srcEntries = Object.entries(srcMap).sort((a,b)=>b[1].total-a[1].total);
  const maxS = Math.max(...srcEntries.map(e=>e[1].total),1);
  document.getElementById('chartSource').innerHTML = srcEntries.length ? srcEntries.map(([s,d])=>`
    <div style="margin-bottom:8px">
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span>${esc(s)}</span><span>${d.total} apps · ${d.interviews} iv · ${d.offers} offers</span></div>
      <div style="background:var(--bg-soft);border-radius:4px;height:8px;overflow:hidden">
        <div style="width:${Math.round(d.total/maxS*100)}%;background:linear-gradient(90deg,var(--accent),var(--accent-2));height:100%"></div>
      </div>
    </div>`).join('') : '<div class="sub">No data</div>';

  // time to response histogram
  const buckets = {'0-7d':0,'8-14d':0,'15-30d':0,'30+d':0};
  apps.forEach(a=>{
    if(a.status!=='Applied' && a.dateApplied){
      const d = daysBetween(a.dateApplied, new Date().toISOString().slice(0,10));
      if(d<=7) buckets['0-7d']++;
      else if(d<=14) buckets['8-14d']++;
      else if(d<=30) buckets['15-30d']++;
      else buckets['30+d']++;
    }
  });
  const maxB = Math.max(...Object.values(buckets),1);
  document.getElementById('chartResponse').innerHTML = Object.entries(buckets).map(([k,v])=>`
    <div class="bar" style="height:${Math.round(v/maxB*160)}px">
      <span class="bar-val">${v}</span>
      <span class="bar-label">${k}</span>
    </div>`).join('');
}

function renderAll() {
  renderDashboard();
  renderTable();
  renderPipeline();
  renderFollowups();
  renderInsights();
}

// Export / Import
document.getElementById('exportBtn').addEventListener('click', ()=>{
  const header = ['company','role','status','dateApplied','source','salary','location','followup','url','resume','notes'];
  const rows = [header.join(',')].concat(apps.map(a=>header.map(h=>`"${String(a[h]||'').replace(/"/g,'""')}"`).join(',')));
  const blob = new Blob([rows.join('\n')], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href=url; link.download='careertrack_export.csv'; link.click();
  URL.revokeObjectURL(url);
});
document.getElementById('importInput').addEventListener('change', e=>{
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const lines = ev.target.result.split(/\r?\n/).filter(Boolean);
    const header = lines[0].split(',').map(h=>h.replace(/^"|"$/g,'').trim());
    for(let i=1;i<lines.length;i++){
      const cols = parseCSVLine(lines[i]);
      const obj = {}; header.forEach((h,idx)=> obj[h]=cols[idx]||'');
      if(obj.company && obj.role) apps.push({ id: uid(), ...obj, createdAt: Date.now() });
    }
    save(); renderAll();
  };
  reader.readAsText(file);
  e.target.value='';
});
function parseCSVLine(line){
  const out=[]; let cur=''; let inQ=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(inQ){ if(c==='"' && line[i+1]==='"'){cur+='"';i++;} else if(c==='"') inQ=false; else cur+=c; }
    else { if(c==='"') inQ=true; else if(c===','){out.push(cur);cur='';} else cur+=c; }
  }
  out.push(cur); return out;
}

load();
seed();
renderAll();
