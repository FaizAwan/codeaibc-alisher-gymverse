/* ============ Auth + session + shared helpers ============ */
const Auth={
  user(){try{return JSON.parse(localStorage.getItem(SES_KEY))}catch(e){return null}},
  login(email,password){
    const u=DB.users.find(u=>u.email.toLowerCase()===email.toLowerCase().trim());
    if(!u||u.password!==hash(password))return{error:'Invalid email or password.'};
    localStorage.setItem(SES_KEY,JSON.stringify({id:u.id,role:u.role,name:u.name,email:u.email}));
    return{user:u};
  },
  logout(){localStorage.removeItem(SES_KEY);location.href='login.html'},
  register({name,email,password,phone,gender,age,weight,height,goal,plan_id}){
    if(DB.users.some(u=>u.email.toLowerCase()===email.toLowerCase().trim()))return{error:'This email is already registered.'};
    if(password.length<6)return{error:'Password must be at least 6 characters.'};
    const u={id:uid('u'),name:name.trim(),email:email.trim(),password:hash(password),role:'member',phone:phone||'',created:today()};
    DB.users.push(u);
    const m={id:uid('m'),user_id:u.id,member_no:'UFC-'+(1000+DB.members.length+1),name:name.trim(),email:email.trim(),phone:phone||'',
      gender:gender||'',age:+age||null,weight:+weight||null,height:+height||null,goal:goal||'',joined:today(),status:'active',trainer_id:null};
    DB.members.push(m);
    const plan=DB.plans.find(p=>p.id===plan_id)||DB.plans[2];
    const s={id:uid('s'),member_id:m.id,plan_id:plan.id,start:today(),end:addDays(today(),plan.days),status:'active',price:plan.price};
    DB.subscriptions.push(s);
    DB.payments.push({id:uid('pay'),member_id:m.id,subscription_id:s.id,amount:plan.price,method:'online',status:'pending',date:today(),ref:'TXN-'+Math.floor(10000+Math.random()*89999)});
    notifyRole('admin','New member registered: '+m.name+' ('+m.member_no+')');
    notify(u.id,'Welcome to Ultimate Fitness Club, '+m.name.split(' ')[0]+'! Your '+plan.name+' is active until '+fmt(s.end)+'.','ok');
    saveDB();
    return{member:m,user:u};
  },
  require(roles){ // guard for dashboard pages
    const s=this.user();
    if(!s){location.href='login.html';return null}
    if(roles&&!roles.includes(s.role)){location.href=s.role==='member'?'member.html':(s.role==='trainer'?'trainer.html':'admin.html');return null}
    return s;
  },
  homeFor(role){return role==='member'?'member.html':role==='trainer'?'trainer.html':'admin.html'}
};
/* toast */
function toast(msg,type=''){
  const t=document.createElement('div');t.className='toast '+type;t.textContent=msg;
  document.getElementById('toast').appendChild(t);
  setTimeout(()=>t.remove(),3500);
}
/* modal form engine: fields=[{key,label,type,options,required}] */
function openForm(title,fields,values,onSave){
  const back=document.createElement('div');back.className='modal-back open';
  const v=values||{};
  back.innerHTML='<div class="modal"><h3>'+title+'</h3><form id="mForm">'+
    fields.map(f=>{
      const val=v[f.key]??'';
      let inp;
      if(f.type==='select')inp='<select name="'+f.key+'">'+(f.options||[]).map(o=>{const[ov,ol]=Array.isArray(o)?o:[o,o];return '<option value="'+ov+'" '+(String(val)===String(ov)?'selected':'')+'>'+ol+'</option>'}).join('')+'</select>';
      else if(f.type==='textarea')inp='<textarea name="'+f.key+'" rows="3">'+val+'</textarea>';
      else inp='<input name="'+f.key+'" type="'+(f.type||'text')+'" value="'+val+'" '+(f.required?'required':'')+'>';
      return '<div class="field"><label>'+f.label+'</label>'+inp+'</div>';
    }).join('')+
    '<div class="form-msg" id="mMsg"></div><div style="display:flex;gap:.7rem;justify-content:flex-end"><button type="button" class="btn btn-ghost" id="mCancel">Cancel</button><button class="btn btn-primary">Save</button></div></form></div>';
  document.body.appendChild(back);
  back.querySelector('#mCancel').onclick=()=>back.remove();
  back.querySelector('#mForm').onsubmit=e=>{
    e.preventDefault();
    const data={};new FormData(e.target).forEach((val,k)=>data[k]=val.trim?val.trim():val);
    const err=onSave(data);
    if(err){const m=back.querySelector('#mMsg');m.className='form-msg error';m.textContent=err;return}
    back.remove();
  };
}
function confirmDel(msg,cb){
  openForm('Confirm deletion',[{key:'ack',label:'Type DELETE to confirm ('+msg+')',required:true}],{},d=>{
    if(d.ack!=='DELETE')return 'Type DELETE exactly to confirm.';
    cb();toast('Deleted','ok');
  });
}
function dataTable(cols,rows,actionsFn,emptyMsg){
  if(!rows.length)return '<div class="card center" style="padding:2.5rem;color:var(--muted)">'+(emptyMsg||'No records yet.')+'</div>';
  return '<div class="table-wrap"><table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+(actionsFn?'<th>Actions</th>':'')+'</tr></thead><tbody>'+
    rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+(actionsFn?'<td>'+actionsFn()+'</td>':'')+'</tr>').join('')+'</tbody></table></div>';
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function downloadCSV(filename,cols,rows){
  const csv=[cols.join(','),...rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=filename;a.click();
}
function badge(status){
  const map={active:'green',paid:'green',confirmed:'green',expired:'red',pending:'orange',cancelled:'red',inactive:'gray'};
  return '<span class="badge '+(map[status]||'gray')+'">'+esc(status)+'</span>';
}