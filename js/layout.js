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
/* Realistic bodybuilder holding a dumbbell in each hand (original SVG artwork).
   Layered shading: base skin gradient, muscle shadow shapes, highlight shapes,
   rim light from the left, plus a moody gym backdrop with spotlights. */
function heroSVG(){
  const skin='url(#sk)';
  const shade='rgba(0,0,0,.38)';
  const hi='rgba(255,255,255,.14)';
  return '<svg viewBox="0 0 360 480" width="340" role="img" aria-label="Muscular professional bodybuilder standing confidently holding a heavy dumbbell in each hand inside a gym">'+
  '<defs>'+
    '<linearGradient id="sk" x1="0" y1="0" x2="1" y2="1">'+
      '<stop offset="0" stop-color="#8a5a3c"/><stop offset=".45" stop-color="#6e4429"/><stop offset="1" stop-color="#3f2517"/>'+
    '</linearGradient>'+
    '<linearGradient id="iron" x1="0" y1="0" x2="0" y2="1">'+
      '<stop offset="0" stop-color="#9aa3b2"/><stop offset=".5" stop-color="#565e6b"/><stop offset="1" stop-color="#22262d"/>'+
    '</linearGradient>'+
    '<radialGradient id="spot" cx=".5" cy=".2" r=".8">'+
      '<stop offset="0" stop-color="rgba(255,106,61,.22)"/><stop offset="1" stop-color="rgba(255,106,61,0)"/>'+
    '</radialGradient>'+
    '<radialGradient id="floor" cx=".5" cy="0" r="1">'+
      '<stop offset="0" stop-color="rgba(255,59,48,.14)"/><stop offset="1" stop-color="rgba(255,59,48,0)"/>'+
    '</radialGradient>'+
  '</defs>'+
  /* backdrop: gym haze, spotlights, floor glow */
  '<ellipse cx="180" cy="150" rx="200" ry="180" fill="url(#spot)"/>'+
  '<ellipse cx="180" cy="452" rx="190" ry="34" fill="url(#floor)"/>'+
  '<g stroke="rgba(255,255,255,.05)" stroke-width="1">'+
    '<line x1="0" y1="430" x2="360" y2="430"/><line x1="0" y1="446" x2="360" y2="446"/>'+
  '</g>'+
  /* --- LEFT ARM (viewer left) holding dumbbell --- */
  '<g>'+
    '<path d="M120 168 Q92 178 78 210 L64 252 Q60 268 72 274 Q84 279 90 266 L102 226 Q112 202 130 194 Z" fill="'+skin+'"/>'+ // upper arm + forearm
    '<path d="M78 210 L64 252 Q60 268 72 274 L78 268 L92 226 Z" fill="'+shade+'" opacity=".55"/>'+ // arm shadow
    '<path d="M120 168 Q104 174 96 186 L112 196 Q120 184 130 182 Z" fill="'+hi+'"/>'+ // delt highlight
    /* left dumbbell */
    '<g>'+
      '<rect x="34" y="286" width="96" height="10" rx="5" fill="url(#iron)"/>'+ // handle
      '<rect x="22" y="266" width="20" height="50" rx="6" fill="url(#iron)"/>'+ // inner plate
      '<rect x="14" y="258" width="14" height="66" rx="6" fill="url(#iron)"/>'+ // outer plate
      '<rect x="118" y="266" width="20" height="50" rx="6" fill="url(#iron)"/>'+
      '<rect x="130" y="258" width="14" height="66" rx="6" fill="url(#iron)"/>'+
      '<rect x="18" y="264" width="6" height="54" rx="3" fill="rgba(255,255,255,.25)"/>'+ // plate shine
      '<rect x="124" y="264" width="6" height="54" rx="3" fill="rgba(255,255,255,.25)"/>'+
    '</g>'+
    '<path d="M66 268 Q74 282 88 284 L92 276 Q80 274 74 264 Z" fill="'+skin+'"/>'+ // gripping hand
  '</g>'+
  /* --- RIGHT ARM (viewer right) --- */
  '<g>'+
    '<path d="M240 168 Q268 178 282 210 L296 252 Q300 268 288 274 Q276 279 270 266 L258 226 Q248 202 230 194 Z" fill="'+skin+'"/>'+
    '<path d="M282 210 L296 252 Q300 268 288 274 L282 268 L268 226 Z" fill="'+shade+'" opacity=".55"/>'+
    '<path d="M240 168 Q256 174 264 186 L248 196 Q240 184 230 182 Z" fill="'+hi+'"/>'+
    /* right dumbbell */
    '<g>'+
      '<rect x="230" y="286" width="96" height="10" rx="5" fill="url(#iron)"/>'+
      '<rect x="218" y="266" width="20" height="50" rx="6" fill="url(#iron)"/>'+
      '<rect x="210" y="258" width="14" height="66" rx="6" fill="url(#iron)"/>'+
      '<rect x="314" y="266" width="20" height="50" rx="6" fill="url(#iron)"/>'+
      '<rect x="326" y="258" width="14" height="66" rx="6" fill="url(#iron)"/>'+
      '<rect x="222" y="264" width="6" height="54" rx="3" fill="rgba(255,255,255,.25)"/>'+
      '<rect x="328" y="264" width="6" height="54" rx="3" fill="rgba(255,255,255,.25)"/>'+
    '</g>'+
    '<path d="M294 268 Q286 282 272 284 L268 276 Q280 274 286 264 Z" fill="'+skin+'"/>'+
  '</g>'+
  /* --- HEAD & NECK --- */
  '<g>'+
    '<path d="M158 118 Q180 108 202 118 L206 138 Q198 152 180 154 Q162 152 154 138 Z" fill="'+skin+'"/>'+ // neck/traps base
    '<ellipse cx="180" cy="92" rx="27" ry="31" fill="'+skin+'"/>'+ // head
    '<path d="M153 84 Q158 58 180 58 Q202 58 207 84 Q196 70 180 70 Q164 70 153 84 Z" fill="#241812"/>'+ // hair
    '<path d="M160 96 Q166 90 174 94" stroke="#241812" stroke-width="3" fill="none" stroke-linecap="round"/>'+ // brow
    '<path d="M186 96 Q194 90 200 96" stroke="#241812" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    '<path d="M170 112 Q180 116 190 112" stroke="#3a2318" stroke-width="2.5" fill="none" stroke-linecap="round"/>'+ // jaw line
    '<path d="M162 78 Q170 72 178 76" stroke="'+hi+'" stroke-width="3" fill="none" stroke-linecap="round"/>'+ // forehead light
  '</g>'+
  /* --- TORSO: chest, abs, lats --- */
  '<g>'+
    '<path d="M126 158 Q180 140 234 158 L246 200 Q240 250 232 282 Q180 300 128 282 Q120 250 114 200 Z" fill="'+skin+'"/>'+ // torso mass
    /* chest plates */
    '<path d="M132 166 Q158 156 178 162 L176 200 Q150 204 130 194 Z" fill="none" stroke="'+shade+'" stroke-width="3" opacity=".8"/>'+
    '<path d="M228 166 Q202 156 182 162 L184 200 Q210 204 230 194 Z" fill="none" stroke="'+shade+'" stroke-width="3" opacity=".8"/>'+
    '<path d="M178 164 L182 164 L181 236 L179 236 Z" fill="'+shade+'"/>'+ // sternum line
    /* abs */
    '<g fill="none" stroke="'+shade+'" stroke-width="3" opacity=".75">'+
      '<rect x="160" y="244" width="18" height="14" rx="5"/><rect x="182" y="244" width="18" height="14" rx="5"/>'+
      '<rect x="158" y="262" width="20" height="14" rx="5"/><rect x="182" y="262" width="20" height="14" rx="5"/>'+
      '<rect x="156" y="280" width="22" height="12" rx="5"/><rect x="182" y="280" width="22" height="12" rx="5"/>'+
    '</g>'+
    /* serratus + obliques */
    '<path d="M132 236 L146 244 L132 250 Z" fill="'+shade+'" opacity=".5"/>'+
    '<path d="M228 236 L214 244 L228 250 Z" fill="'+shade+'" opacity=".5"/>'+
    /* pec + lat highlights */
    '<path d="M134 168 Q156 158 174 164 Q168 178 148 180 Q136 176 134 168 Z" fill="'+hi+'"/>'+
    '<path d="M226 168 Q204 158 186 164 Q192 178 212 180 Q224 176 226 168 Z" fill="'+hi+'"/>'+
    '<path d="M126 200 Q118 232 126 262 L134 258 Q128 230 134 202 Z" fill="'+shade+'" opacity=".45"/>'+ // lat shadow
    '<path d="M234 200 Q242 232 234 262 L226 258 Q232 230 226 202 Z" fill="'+shade+'" opacity=".45"/>'+
  '</g>'+
  /* --- WAIST & SHORTS --- */
  '<path d="M132 292 Q180 306 228 292 L232 316 Q180 330 128 316 Z" fill="#1d222a"/>'+ // waistband
  '<path d="M128 316 Q180 330 232 316 L238 388 Q216 404 196 396 L188 344 Q180 340 172 344 L164 396 Q144 404 122 388 Z" fill="#161a20"/>'+ // shorts
  '<path d="M128 316 Q180 330 232 316 L233 326 Q180 340 127 326 Z" fill="rgba(255,59,48,.55)"/>'+ // red trim
  /* --- LEGS --- */
  '<g>'+
    '<path d="M132 388 L162 392 L158 448 L128 446 Z" fill="'+skin+'"/>'+ // left quad/shin
    '<path d="M198 392 L228 388 L232 446 L202 448 Z" fill="'+skin+'"/>'+
    '<path d="M132 388 L146 390 L140 446 L128 446 Z" fill="'+shade+'" opacity=".4"/>'+
    '<path d="M228 388 L214 390 L220 446 L232 446 Z" fill="'+shade+'" opacity=".4"/>'+
    '<ellipse cx="140" cy="462" rx="18" ry="9" fill="#242a33"/>'+ // shoes
    '<ellipse cx="220" cy="462" rx="18" ry="9" fill="#242a33"/>'+
    '<path d="M124 456 L156 456 L156 462 L124 462 Z" fill="#2e3540"/>'+
    '<path d="M204 456 L236 456 L236 462 L204 462 Z" fill="#2e3540"/>'+
  '</g>'+
  /* rim light down the left side for cinematic depth */
  '<path d="M126 158 Q114 200 120 260 Q124 300 130 330" stroke="rgba(255,255,255,.16)" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  '</svg>';
}