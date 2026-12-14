/* ============ Shared header/footer + UI behaviour ============ */
function initLayout(active){
  const s=Auth.user();
  const pubLinks=[['index.html','Home'],['about.html','About'],['membership.html','Membership'],['programs.html','Programs'],['trainers.html','Trainers'],['facilities.html','Facilities'],['exercises.html','Exercises'],['nutrition.html','Nutrition'],['calculators.html','Calculators'],['gallery.html','Gallery'],['testimonials.html','Testimonials'],['blog.html','Blog'],['faq.html','FAQ'],['contact.html','Contact']];
  const dashLink=s?['<a href="'+Auth.homeFor(s.role)+'" class="'+(active==='dash'?'active':'')+'">My Dashboard</a>']:['<a href="login.html" class="'+(active==='login'?'active':'')+'">Login</a>'];
  document.getElementById('site-header').innerHTML=
  '<div class="container nav"><a class="logo" href="index.html">ULTIMATE<span>FITNESS</span></a>'+
  '<button class="nav-toggle" id="navToggle" aria-label="Toggle menu"><i class="fa-solid fa-bars"></i></button>'+
  '<ul class="nav-links" id="navLinks">'+
    pubLinks.slice(0,7).map(l=>'<li><a href="'+l[0]+'" class="'+(active===l[0]?'active':'')+'">'+l[1]+'</a></li>').join('')+
    '<li class="nav-more-wrap"><a href="#" id="moreBtn">More <i class="fa-solid fa-chevron-down"></i></a></li>'+
    '<li>'+dashLink[0]+'</li>'+
    (s?'<li><button class="btn btn-sm btn-ghost" id="logoutBtn">Logout</button></li>':'<li><a class="btn btn-sm btn-primary" href="register.html">Join Now</a></li>')+
  '</ul></div>'+
  '<div id="moreMenu" style="display:none;background:var(--bg2);border-bottom:1px solid var(--border)"><div class="container" style="display:flex;flex-wrap:wrap;gap:.3rem;padding:.8rem 0">'+
    pubLinks.slice(7).map(l=>'<a href="'+l[0]+'" style="padding:.5rem .9rem;font-size:.86rem;color:var(--metal)">'+l[1]+'</a>').join('')+
  '</div></div>';
  document.getElementById('site-footer').innerHTML=
  '<div class="container"><div class="foot-grid">'+
  '<div><a class="logo" href="index.html">ULTIMATE<span>FITNESS</span></a><p class="lead" style="font-size:.88rem;margin-top:.7rem">'+esc(DB.settings.gym_name)+' — forge your strongest self with world-class equipment, elite coaches and a community that never quits.</p></div>'+
  '<div><h4>Club</h4><a href="about.html">About Us</a><a href="facilities.html">Facilities</a><a href="trainers.html">Trainers</a><a href="gallery.html">Gallery</a></div>'+
  '<div><h4>Train</h4><a href="programs.html">Programs</a><a href="exercises.html">Exercise Library</a><a href="nutrition.html">Nutrition</a><a href="calculators.html">Calculators</a></div>'+
  '<div><h4>Support</h4><a href="faq.html">FAQ</a><a href="contact.html">Contact</a><a href="membership.html">Membership</a><a href="login.html">Member Login</a></div>'+
  '</div><div class="copyright">© '+new Date().getFullYear()+' '+esc(DB.settings.gym_name)+' · '+esc(DB.settings.hours)+' · '+esc(DB.settings.phone)+'</div></div>';
  const tg=document.getElementById('navToggle'),nl=document.getElementById('navLinks');
  tg.onclick=()=>nl.classList.toggle('open');
  const mb=document.getElementById('moreBtn'),mm=document.getElementById('moreMenu');
  if(mb)mb.onclick=e=>{e.preventDefault();mm.style.display=mm.style.display==='none'?'block':'none'};
  const lb=document.getElementById('logoutBtn');if(lb)lb.onclick=()=>Auth.logout();
  // scroll reveal
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}
/* bodybuilder hero silhouette (original SVG artwork) */
function heroSVG(){
  return '<svg viewBox="0 0 300 420" width="320" role="img" aria-label="Silhouette of a muscular bodybuilder holding a dumbbell in each hand">'+
  '<defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4250"/><stop offset="1" stop-color="#14171c"/></linearGradient></defs>'+
  '<g fill="url(#gs)">'+
  '<circle cx="150" cy="60" r="30"/>'+
  '<path d="M120 95 Q150 82 180 95 L188 130 Q150 118 112 130 Z"/>'+ // traps/neck
  '<path d="M112 130 Q80 140 70 175 L60 230 Q72 245 88 238 L96 185 Q104 160 118 152 Z"/>'+ // left arm up
  '<path d="M188 130 Q220 140 230 175 L240 230 Q228 245 212 238 L204 185 Q196 160 182 152 Z"/>'+
  '<rect x="42" y="228" width="34" height="12" rx="6"/><rect x="224" y="228" width="34" height="12" rx="6"/>'+ // handles
  '<rect x="28" y="216" width="12" height="36" rx="4"/><rect x="60" y="216" width="12" height="36" rx="4"/>'+ // left plates
  '<rect x="228" y="216" width="12" height="36" rx="4"/><rect x="260" y="216" width="12" height="36" rx="4"/>'+
  '<path d="M118 150 L182 150 L192 250 Q150 268 108 250 Z"/>'+ // torso
  '<path d="M112 250 L188 250 L182 300 Q150 312 118 300 Z"/>'+ // waist
  '<path d="M118 300 L142 300 L138 395 L112 395 Z"/><path d="M158 300 L182 300 L188 395 L162 395 Z"/>'+ // legs
  '</g></svg>';
}