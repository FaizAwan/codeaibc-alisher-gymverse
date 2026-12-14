/* ============ Admin shell, dashboard, members, memberships ============ */
let ADMIN=null,charts=[];
const SECTIONS=[
 ['dashboard','fa-gauge-high','Dashboard'],['members','fa-users','Members'],['memberships','fa-id-card','Memberships'],
 ['attendance','fa-clipboard-check','Attendance'],['payments','fa-credit-card','Payments'],['trainers','fa-user-chalkboard','Trainers'],
 ['workouts','fa-dumbbell','Workouts'],['classes','fa-calendar-days','Classes'],['bookings','fa-ticket','Bookings'],
 ['nutrition','fa-apple-whole','Nutrition'],['messages','fa-envelope','Messages'],['notifications','fa-bell','Notifications'],
 ['reports','fa-chart-column','Reports'],['settings','fa-gear','Settings']];
function initAdmin(session){
  ADMIN=session;
  const nav=document.getElementById('sideNav');
  nav.innerHTML=SECTIONS.filter(x=>x[0]!=='settings'||session.role==='admin')
    .map(x=>'<a href="#'+x[0]+'" data-sec="'+x[0]+'"><i class="fa-solid '+x[1]+'"></i> '+x[2]+'</a>').join('');
  nav.querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();goSec(a.dataset.sec);document.getElementById('sidebar').classList.remove('open')});
  goSec('dashboard');
}
function goSec(sec){
  document.querySelectorAll('#sideNav a').forEach(a=>a.classList.toggle('active',a.dataset.sec===sec));
  charts.forEach(c=>c.destroy());charts=[];
  const V=document.getElementById('adminView');
  ({dashboard:secDashboard,members:secMembers,memberships:secMemberships,attendance:secAttendance,
    payments:secPayments,trainers:secTrainers,workouts:secWorkouts,classes:secClasses,bookings:secBookings,
    nutrition:secNutrition,messages:secMessages,notifications:secNotifications,reports:secReports,settings:secSettings
  }[sec]||secDashboard)(V);
  window.scrollTo(0,0);
}
function kpiRow(items){return '<div class="grid g4">'+items.map(i=>'<div class="kpi"><i class="fa-solid '+i[3]+'"></i><b>'+i[1]+'</b><span>'+i[0]+'</span></div>').join('')+'</div>'}
function chartBox(id,title){return '<div class="card" style="margin-top:1.2rem"><h3>'+title+'</h3><canvas id="'+id+'" height="110"></canvas></div>'}
/* ---- dashboard ---- */
function secDashboard(V){
  const subs=DB.subscriptions,mem=DB.members;
  const active=subs.filter(s=>s.status==='active').length;
  const expired=subs.filter(s=>s.status==='expired').length;
  const todayAtt=DB.attendance.filter(a=>a.date===today()&&!a.out_time).length;
  const rev=DB.payments.filter(p=>p.status==='paid').reduce((t,p)=>t+p.amount,0);
  const pending=DB.payments.filter(p=>p.status==='pending');
  const upcoming=subs.filter(s=>s.status==='active'&&s.end<=addDays(today(),14)).length;
  V.innerHTML='<h2>DASHBOARD OVERVIEW</h2><p class="lead" style="font-size:.88rem;margin-bottom:1.2rem">Live figures computed from database records.</p>'+
   kpiRow([['Total Members',mem.length,'fa-users'],['Active Members',active,'fa-user-check'],['Expired',expired,'fa-user-lock'],
   ['Total Trainers',DB.trainers.length,'fa-user-chalkboard'],['Today Check-ins',todayAtt,'fa-clipboard-check'],
   ['Revenue (paid)',money(rev),'fa-sack-dollar'],['Pending Payments',pending.length,'fa-hourglass-half'],['Expiring ≤14 days',upcoming,'fa-bell']])+
   '<div class="grid g2" style="margin-top:.4rem">'+chartBox('chRev','Monthly Revenue')+chartBox('chGrowth','Membership Growth')+
   chartBox('chAtt','Attendance (last 14 days)')+chartBox('chDist','Membership Distribution')+'</div>'+
   '<div class="card" style="margin-top:1.2rem"><h3>Recent Activity</h3><div id="actList" style="margin-top:.8rem"></div></div>';
  // revenue by month (last 6 months)
  const months=[...Array(6)].map((_,i)=>{const d=new Date();d.setMonth(d.getMonth()-(5-i));return d.toISOString().slice(0,7)});
  const revM=months.map(m=>DB.payments.filter(p=>p.status==='paid'&&p.date.slice(0,7)===m).reduce((t,p)=>t+p.amount,0));
  charts.push(new Chart(chRev,{type:'bar',data:{labels:months,datasets:[{label:'Revenue',data:revM,backgroundColor:'#ff3b30'}]},options:{plugins:{legend:{display:false}}}}));
  // growth: members joined per month
  const growM=months.map(m=>DB.members.filter(x=>x.joined.slice(0,7)===m).length);
  charts.push(new Chart(chGrowth,{type:'line',data:{labels:months,datasets:[{label:'New members',data:growM,borderColor:'#ff6a3d',backgroundColor:'rgba(255,106,61,.15)',fill:true,tension:.35}]},options:{plugins:{legend:{display:false}}}}));
  // attendance last 14 days
  const days=[...Array(14)].map((_,i)=>addDays(today(),-13+i));
  const attD=days.map(d=>DB.attendance.filter(a=>a.date===d).length);
  charts.push(new Chart(chAtt,{type:'bar',data:{labels:days.map(d=>d.slice(5)),datasets:[{label:'Check-ins',data:attD,backgroundColor:'#c7ccd6'}]},options:{plugins:{legend:{display:false}}}}));
  // distribution by plan
  const dist={};subs.forEach(s=>{const p=DB.plans.find(p=>p.id===s.plan_id);dist[p.name]=(dist[p.name]||0)+1});
  charts.push(new Chart(chDist,{type:'doughnut',data:{labels:Object.keys(dist),datasets:[{data:Object.values(dist),backgroundColor:['#ff3b30','#ff6a3d','#f5a623','#2ecc71','#9aa3b2','#c7ccd6','#7a8290','#5b6470']}]},options:{plugins:{legend:{position:'right',labels:{color:'#9aa3b2',boxWidth:12}}}}}));
  const acts=[
    ...DB.payments.slice(-5).map(p=>'Payment '+p.status+' — '+money(p.amount)+' from '+memName(p.member_id)),
    ...DB.members.slice(-3).map(m=>'New member registered — '+m.name),
    ...DB.bookings.slice(-3).map(b=>'Class booking — '+memName(b.member_id)+' ('+b.status+')'),
    ...DB.notifications.slice(0,4).map(n=>n.text)
  ].slice(0,10);
  document.getElementById('actList').innerHTML=acts.map(a=>'<p style="padding:.45rem 0;border-bottom:1px solid var(--border);font-size:.86rem"><i class="fa-solid fa-bolt" style="color:var(--accent)"></i> '+esc(a)+'</p>').join('')||'<p class="lead">No activity yet.</p>';
}
function memName(id){const m=DB.members.find(x=>x.id===id);return m?m.name:'Unknown'}
function planName(id){const p=DB.plans.find(x=>x.id===id);return p?p.name:'—'}
/* ---- members ---- */
function secMembers(V){
  const q=(window._mq||'').toLowerCase(),f=window._mf||'all';
  let list=DB.members.filter(m=>(!q||m.name.toLowerCase().includes(q)||m.member_no.toLowerCase().includes(q)||m.email.toLowerCase().includes(q))&&(f==='all'||m.status===f));
  list.sort((a,b)=>b.joined.localeCompare(a.joined));
  V.innerHTML='<div class="dash-top"><h2>MEMBER MANAGEMENT</h2><button class="btn btn-primary btn-sm" onclick="memberForm()"><i class="fa-solid fa-plus"></i> Add Member</button></div>'+
  '<div class="grid g3" style="margin-bottom:1.2rem">'+
  '<div class="field" style="margin:0"><label>Search</label><input id="mSearch" value="'+esc(window._mq||'')+'" placeholder="Name, ID or email…"></div>'+
  '<div class="field" style="margin:0"><label>Status filter</label><select id="mFilter"><option value="all">All</option><option'+(f==='active'?' selected':'')+'>active</option><option'+(f==='inactive'?' selected':'')+'>inactive</option><option'+(f==='archived'?' selected':'')+'>archived</option></select></div></div>'+
  dataTable(['Member ID','Name','Contact','Joined','Status','Trainer'],list.map(m=>[m.member_no,esc(m.name),esc(m.email)+'<br><small style="color:var(--muted)">'+esc(m.phone)+'</small>',fmt(m.joined),badge(m.status),m.trainer_id?esc(trainerName(m.trainer_id)):'—']),()=>'<button class="btn btn-sm btn-ghost" data-act="view"><i class="fa-solid fa-eye"></i></button> <button class="btn btn-sm btn-ghost" data-act="edit"><i class="fa-solid fa-pen"></i></button> <button class="btn btn-sm btn-danger" data-act="del"><i class="fa-solid fa-trash"></i></button>','No members match your search.');
  const rows=[...V.querySelectorAll('tbody tr')];
  list.forEach((m,i)=>{
    const[view,edit,del]=rows[i].querySelectorAll('button');
    view.onclick=()=>memberProfile(m.id);
    edit.onclick=()=>memberForm(m.id);
    del.onclick=()=>confirmDel(m.name,()=>{DB.members=DB.members.filter(x=>x.id!==m.id);saveDB();goSec('members')});
  });
  mSearch.oninput=()=>{window._mq=mSearch.value;clearTimeout(window._mt);window._mt=setTimeout(()=>goSec('members'),250)};
  mFilter.onchange=()=>{window._mf=mFilter.value;goSec('members')};
}
function trainerName(id){const t=DB.trainers.find(x=>x.id===id);return t?t.name:'—'}
function memberForm(id){
  const m=id?DB.members.find(x=>x.id===id):null;
  openForm(m?'Edit Member':'Add New Member',[
    {key:'name',label:'Full name',required:true},{key:'email',label:'Email',type:'email',required:true},
    {key:'phone',label:'Phone'},{key:'gender',label:'Gender',type:'select',options:['Male','Female','Other']},
    {key:'age',label:'Age',type:'number'},{key:'weight',label:'Weight (kg)',type:'number'},
    {key:'height',label:'Height (cm)',type:'number'},{key:'goal',label:'Goal'},
    {key:'status',label:'Status',type:'select',options:['active','inactive','archived']},
    {key:'trainer_id',label:'Assigned trainer',type:'select',options:[['','— none —'],...DB.trainers.map(t=>[t.id,t.name])]},
    ...(m?[]:[{key:'plan_id',label:'Membership plan',type:'select',options:DB.plans.map(p=>[p.id,p.name+' — '+money(p.price)])}])
  ],m||{},d=>{
    if(!d.name||!d.email)return 'Name and email are required.';
    if(m){Object.assign(m,d);m.age=+d.age||null;m.weight=+d.weight||null;m.height=+d.height||null;}
    else{
      const u={id:uid('u'),name:d.name,email:d.email,password:hash('Pass@123'),role:'member',phone:d.phone,created:today()};
      DB.users.push(u);
      const nm={id:uid('m'),user_id:u.id,member_no:'UFC-'+(1000+DB.members.length+1),name:d.name,email:d.email,phone:d.phone,
        gender:d.gender,age:+d.age||null,weight:+d.weight||null,height:+d.height||null,goal:d.goal,joined:today(),status:'active',trainer_id:d.trainer_id||null};
      DB.members.push(nm);
      const plan=DB.plans.find(p=>p.id===d.plan_id)||DB.plans[2];
      DB.subscriptions.push({id:uid('s'),member_id:nm.id,plan_id:plan.id,start:today(),end:addDays(today(),plan.days),status:'active',price:plan.price});
      notifyRole('admin','New member added: '+nm.name+' ('+nm.member_no+')');
      notify(u.id,'Welcome to Ultimate Fitness Club! Your '+plan.name+' is active until '+fmt(addDays(today(),plan.days))+'.','ok');
    }
    saveDB();toast('Member saved','ok');goSec('members');
  });
}
function memberProfile(id){
  const m=DB.members.find(x=>x.id===id);if(!m)return;
  const subs=DB.subscriptions.filter(s=>s.member_id===id);
  const pays=DB.payments.filter(p=>p.member_id===id);
  const att=DB.attendance.filter(a=>a.member_id===id).sort((a,b)=>b.date.localeCompare(a.date));
  openForm('Member Profile — '+m.name+' ('+m.member_no+')',[
    {key:'info',label:'Contact',type:'select',options:[[esc(m.email),esc(m.email)+' · '+esc(m.phone)]],},
  ].slice(0,0).concat([]),{},()=>{}) // placeholder replaced below
}
/* profile uses a custom modal instead of the form engine */
function memberProfileModal(id){
  const m=DB.members.find(x=>x.id===id);if(!m)return;
  const subs=DB.subscriptions.filter(s=>s.member_id===id);
  const pays=DB.payments.filter(p=>p.member_id===id);
  const att=DB.attendance.filter(a=>a.member_id===id).sort((a,b)=>b.date.localeCompare(a.date));
  const back=document.createElement('div');back.className='modal-back open';
  back.innerHTML='<div class="modal" style="width:min(700px,100%)"><div style="display:flex;justify-content:space-between;align-items:center"><h3>'+esc(m.name)+' · '+m.member_no+'</h3><button class="btn btn-sm btn-ghost" id="pClose">Close</button></div>'+
  '<p style="font-size:.86rem;color:var(--muted)">'+esc(m.email)+' · '+esc(m.phone)+' · Goal: '+esc(m.goal||'—')+' · Trainer: '+esc(m.trainer_id?trainerName(m.trainer_id):'—')+'</p>'+
  '<h3 style="margin-top:1.2rem">Membership History</h3>'+dataTable(['Plan','Start','End','Status'],subs.map(s=>[planName(s.plan_id),fmt(s.start),fmt(s.end),badge(s.status)]),'',null)+
  '<h3 style="margin-top:1.2rem">Payment History</h3>'+dataTable(['Date','Amount','Method','Status'],pays.map(p=>[fmt(p.date),money(p.amount),p.method,badge(p.status)]),'',null)+
  '<h3 style="margin-top:1.2rem">Attendance History ('+att.length+')</h3>'+dataTable(['Date','Check-in','Check-out'],att.slice(0,15).map(a=>[fmt(a.date),a.in_time,a.out_time||'<span class="badge orange">in gym</span>']),'',null)+'</div>';
  document.body.appendChild(back);
  back.querySelector('#pClose').onclick=()=>back.remove();
}
/* ---- memberships ---- */
function secMemberships(V){
  const list=[...DB.subscriptions].sort((a,b)=>b.start.localeCompare(a.start));
  V.innerHTML='<div class="dash-top"><h2>MEMBERSHIP MANAGEMENT</h2><button class="btn btn-primary btn-sm" onclick="subForm()"><i class="fa-solid fa-plus"></i> Create Membership</button></div>'+
  '<p class="lead" style="font-size:.85rem;margin-bottom:1rem">Expiry dates are calculated automatically from plan duration; expired statuses update on load.</p>'+
  dataTable(['Member','Plan','Start','Expires','Price','Status'],list.map(s=>[esc(memName(s.member_id)),planName(s.plan_id),fmt(s.start),fmt(s.end),money(s.price),badge(s.status)]),
  ()=>'<button class="btn btn-sm btn-ghost" data-act="renew"><i class="fa-solid fa-rotate"></i> Renew</button> <button class="btn btn-sm btn-ghost" data-act="up"><i class="fa-solid fa-arrow-up"></i> Upgrade</button> <button class="btn btn-sm btn-danger" data-act="cancel"><i class="fa-solid fa-ban"></i></button>');
  const rows=[...V.querySelectorAll('tbody tr')];
  list.forEach((s,i)=>{
    const[r,u,c]=rows[i].querySelectorAll('button');
    r.onclick=()=>renewSub(s.id,s.plan_id);
    u.onclick=()=>subForm(s.id,true);
    c.onclick=()=>confirmDel('membership of '+memName(s.member_id),()=>{s.status='cancelled';saveDB();goSec('memberships')});
  });
}
function subForm(id,upgrade){
  const s=id?DB.subscriptions.find(x=>x.id===id):null;
  openForm(s?(upgrade?'Upgrade Membership':'Edit Membership'):'Create Membership',[
    {key:'member_id',label:'Member',type:'select',options:DB.members.map(m=>[m.id,m.name+' ('+m.member_no+')'])},
    {key:'plan_id',label:'Plan',type:'select',options:DB.plans.map(p=>[p.id,p.name+' — '+money(p.price)+' / '+p.days+'d'])},
    {key:'start',label:'Start date',type:'date'}
  ],s?{member_id:s.member_id,plan_id:s.plan_id,start:s.start}:{start:today()},d=>{
    if(!d.member_id)return 'Select a member.';
    const plan=DB.plans.find(p=>p.id===d.plan_id);
    if(s){Object.assign(s,{member_id:d.member_id,plan_id:d.plan_id,start:d.start,end:addDays(d.start,plan.days),price:plan.price,status:'active'});}
    else{
      // prevent duplicate active membership for same member
      if(DB.subscriptions.some(x=>x.member_id===d.member_id&&x.status==='active'))return 'This member already has an active membership. Renew or upgrade instead.';
      const ns={id:uid('s'),member_id:d.member_id,plan_id:d.plan_id,start:d.start,end:addDays(d.start,plan.days),status:'active',price:plan.price};
      DB.subscriptions.push(ns);
      DB.payments.push({id:uid('pay'),member_id:d.member_id,subscription_id:ns.id,amount:plan.price,method:'cash',status:'pending',date:today(),ref:'TXN-'+Math.floor(10000+Math.random()*89999)});
      notify(d.member_id,'Your '+plan.name+' is active until '+fmt(ns.end)+'. A pending payment of '+money(plan.price)+' was recorded.','ok');
    }
    saveDB();toast('Membership saved','ok');goSec('memberships');
  });
}
function renewSub(subId,planId){
  const s=DB.subscriptions.find(x=>x.id===subId);
  const plan=DB.plans.find(p=>p.id===planId);
  const base=s.end>today()?s.end:today();
  s.end=addDays(base,plan.days);s.status='active';s.start=today();
  DB.payments.push({id:uid('pay'),member_id:s.member_id,subscription_id:s.id,amount:plan.price,method:'cash',status:'pending',date:today(),ref:'TXN-'+Math.floor(10000+Math.random()*89999)});
  notify(s.member_id,'Membership renewed until '+fmt(s.end)+'.','ok');
  notifyRole('admin','Membership renewed: '+memName(s.member_id));
  saveDB();toast('Renewed until '+fmt(s.end),'ok');goSec('memberships');
}