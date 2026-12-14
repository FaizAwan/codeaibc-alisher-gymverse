/* ============ Public site rendering ============ */
function planCard(p){
  return '<div class="card reveal"><h3>'+esc(p.name)+'</h3><div class="price">'+money(p.price)+'<small> / '+p.days+' days</small></div>'+
  '<p class="lead" style="font-size:.88rem;margin:.6rem 0">'+esc(p.facilities)+'</p>'+
  '<p style="font-size:.84rem;color:var(--metal)"><i class="fa-solid fa-check" style="color:var(--success)"></i> '+esc(p.benefits)+'</p>'+
  '<a class="btn btn-primary btn-sm" style="margin-top:1rem" href="register.html?plan='+p.id+'">Join with this plan</a></div>';
}
function renderHome(){
  const s=document.getElementById('statsStrip');
  if(s)s.innerHTML=[[DB.members.length,'Active Athletes'],[DB.trainers.length,'Elite Coaches'],[DB.exercises.length,'Exercises'],[DB.classes.length,'Weekly Classes'],[15,'Years Open']]
    .map(x=>'<div class="stat"><b>'+x[0]+'+</b><span>'+x[1]+'</span></div>').join('');
  const hp=document.getElementById('homePlans');
  if(hp)hp.innerHTML=DB.plans.slice(2,6).map(planCard).join('');
  const hr=document.getElementById('homeReviews');
  if(hr)hr.innerHTML=DB.reviews.map(r=>'<div class="card reveal"><div style="color:var(--warning)">'+'★'.repeat(r.rating)+'</div><p style="margin:.6rem 0;font-size:.92rem">“'+esc(r.text)+'”</p><b>'+esc(r.name)+'</b><br><small style="color:var(--muted)">'+esc(r.role)+'</small></div>').join('');
  // preselect plan from URL on register page
  const sel=document.getElementById('regPlan');
  if(sel){const p=new URLSearchParams(location.search).get('plan');if(p)sel.value=p;}
}
/* contact form (public) */
function initContactForm(){
  const f=document.getElementById('contactForm');if(!f)return;
  f.onsubmit=e=>{
    e.preventDefault();
    const d={};new FormData(f).forEach((v,k)=>d[k]=v.trim());
    if(!d.name||!d.email||!d.message)return showMsg('contactMsg','Please fill in your name, email and message.',true);
    DB.messages.unshift({id:uid('msg'),name:d.name,email:d.email,subject:d.subject||'General',message:d.message,date:new Date().toISOString(),read:false});
    notifyRole('admin','New contact message from '+d.name);
    saveDB();f.reset();showMsg('contactMsg','Message sent! Our team will reply within 24 hours.',false);
  };
}
function showMsg(id,text,isErr){const m=document.getElementById(id);if(!m)return;m.className='form-msg '+(isErr?'error':'ok');m.textContent=text;}
/* FAQ accordion */
function initFaq(){
  document.querySelectorAll('.faq-item button').forEach(b=>b.onclick=()=>{
    const it=b.parentElement;const open=it.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(x=>x.classList.remove('open'));
    if(!open)it.classList.add('open');
  });
}
/* gallery data (labelled gradient placeholders — replace with real gym photography) */
const GALLERY=[['Main free-weight floor','ph1'],['Competition squat racks','ph2'],['Cardio & HIIT zone','ph3'],['Olympic lifting platform','ph4'],['Recovery suite & sauna','ph5'],['Group class studio','ph6'],['Dumbbell alley','ph2'],['Boxing corner','ph1'],['Member lounge','ph6']];