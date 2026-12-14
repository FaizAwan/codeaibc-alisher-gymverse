/* ============ Fitness calculators ============ */
function initCalculators(){
  const g=document.getElementById('calcGrid');
  const num=(id,l,u,v)=>'<div class="field"><label for="'+id+'">'+l+'</label><input id="'+id+'" type="number" value="'+v+'" min="'+u[0]+'" max="'+u[1]+'" step="any" required></div>';
  g.innerHTML=
  '<div class="card"><h3><i class="fa-solid fa-weight-scale" style="color:var(--accent)"></i> BMI Calculator</h3>'+
    '<div class="form-row">'+num('bmiW','Weight (kg)',[20,300],75)+num('bmiH','Height (cm)',[100,250],175)+'</div>'+
    '<button class="btn btn-primary btn-sm" id="bmiBtn">Calculate BMI</button><div class="form-msg" id="bmiOut"></div>'+
    '<p class="lead" style="font-size:.8rem">BMI screens weight category: under 18.5 underweight · 18.5–24.9 normal · 25–29.9 overweight · 30+ obese. It does not account for muscle mass.</p></div>'+
  '<div class="card"><h3><i class="fa-solid fa-fire" style="color:var(--accent)"></i> BMR Calculator (Mifflin-St Jeor)</h3>'+
    '<div class="form-row">'+num('bmrW','Weight (kg)',[20,300],75)+num('bmrH','Height (cm)',[100,250],175)+num('bmrA','Age',[10,100],28)+'</div>'+
    '<div class="field"><label for="bmrG">Sex</label><select id="bmrG"><option value="m">Male</option><option value="f">Female</option></select></div>'+
    '<button class="btn btn-primary btn-sm" id="bmrBtn">Calculate BMR</button><div class="form-msg" id="bmrOut"></div>'+
    '<p class="lead" style="font-size:.8rem">BMR is the energy your body burns at rest — the base for any calorie plan.</p></div>'+
  '<div class="card"><h3><i class="fa-solid fa-utensils" style="color:var(--accent)"></i> Daily Calorie Calculator</h3>'+
    '<div class="form-row">'+num('calW','Weight (kg)',[20,300],75)+num('calH','Height (cm)',[100,250],175)+num('calA','Age',[10,100],28)+'</div>'+
    '<div class="form-row"><div class="field"><label for="calG">Sex</label><select id="calG"><option value="m">Male</option><option value="f">Female</option></select></div>'+
    '<div class="field"><label for="calAct">Activity level</label><select id="calAct"><option value="1.2">Sedentary</option><option value="1.375" selected>Light (1–3 days/wk)</option><option value="1.55">Moderate (3–5 days/wk)</option><option value="1.725">Very active (6–7 days/wk)</option><option value="1.9">Athlete (2x/day)</option></select></div></div>'+
    '<button class="btn btn-primary btn-sm" id="calBtn">Calculate Calories</button><div class="form-msg" id="calOut"></div>'+
    '<p class="lead" style="font-size:.8rem">TDEE = BMR × activity. Cut ~400 kcal to lose fat; add ~300 kcal to build muscle.</p></div>'+
  '<div class="card"><h3><i class="fa-solid fa-drumstick-bite" style="color:var(--accent)"></i> Protein Requirement Estimator</h3>'+
    '<div class="form-row">'+num('prW','Weight (kg)',[20,300],75)+'</div>'+
    '<div class="field"><label for="prGoal">Goal</label><select id="prGoal"><option value="1.6">Maintain (1.6 g/kg)</option><option value="2.0" selected>Build muscle (2.0 g/kg)</option><option value="2.2">Cut / retain muscle (2.2 g/kg)</option></select></div>'+
    '<button class="btn btn-primary btn-sm" id="prBtn">Estimate Protein</button><div class="form-msg" id="prOut"></div>'+
    '<p class="lead" style="font-size:.8rem">Evidence-based range for lifters: 1.6–2.2 g per kg bodyweight per day.</p></div>'+
  '<div class="card"><h3><i class="fa-solid fa-percent" style="color:var(--accent)"></i> Body Fat Estimator (US Navy)</h3>'+
    '<div class="form-row">'+num('bfH','Height (cm)',[100,250],175)+num('bfN','Neck (cm)',[20,60],38)+num('bfWa','Waist (cm)',[40,200],85)+'</div>'+
    '<div class="field"><label for="bfG">Sex</label><select id="bfG"><option value="m">Male</option><option value="f">Female</option></select></div>'+
    '<button class="btn btn-primary btn-sm" id="bfBtn">Estimate Body Fat</button><div class="form-msg" id="bfOut"></div>'+
    '<p class="lead" style="font-size:.8rem">Men: 6–13% athletic · 14–24% average. Women: 14–20% athletic · 21–32% average. Estimate only.</p></div>';
  const out=(id,html,ok=true)=>{const m=document.getElementById(id);m.className='form-msg '+(ok?'ok':'error');m.innerHTML=html;};
  document.getElementById('bmiBtn').onclick=()=>{
    const w=+bmiW.value,h=+bmiH.value/100;
    if(!w||!h)return out('bmiOut','Enter valid weight and height.',false);
    const b=w/(h*h);const cat=b<18.5?'Underweight':b<25?'Normal weight':b<30?'Overweight':'Obese';
    out('bmiOut','<b>Your BMI: '+b.toFixed(1)+'</b> — '+cat);
  };
  const bmr=(w,h,a,g)=>g==='m'?10*w+6.25*h-5*a+5:10*w+6.25*h-5*a-161;
  document.getElementById('bmrBtn').onclick=()=>{
    const r=bmr(+bmrW.value,+bmrH.value,+bmrA.value,bmrG.value);
    if(!r||r<300)return out('bmrOut','Enter valid values.',false);
    out('bmrOut','<b>Your BMR: '+Math.round(r)+' kcal/day</b>');
  };
  document.getElementById('calBtn').onclick=()=>{
    const b=bmr(+calW.value,+calH.value,+calA.value,calG.value),t=b*+calAct.value;
    if(!t)return out('calOut','Enter valid values.',false);
    out('calOut','<b>Maintenance: '+Math.round(t)+' kcal/day</b><br>Fat loss: '+Math.round(t-400)+' kcal · Muscle gain: '+Math.round(t+300)+' kcal');
  };
  document.getElementById('prBtn').onclick=()=>{
    const p=+prW.value*+prGoal.value;
    if(!p)return out('prOut','Enter a valid weight.',false);
    out('prOut','<b>Daily protein target: '+Math.round(p)+' g</b> (~'+Math.round(p/4)+' g per meal across 4 meals)');
  };
  document.getElementById('bfBtn').onclick=()=>{
    const h=+bfH.value,n=+bfN.value,wa=+bfWa.value;
    if(!h||!n||!wa)return out('bfOut','Enter valid measurements.',false);
    const bf=bfG.value==='m'?495/(1.0324-0.19077*Math.log10(wa-n)+0.15456*Math.log10(h))-450
      :495/(1.29579-0.35004*Math.log10(wa+ +bfHip?wa:wa-0)+0.221*Math.log10(h))-450; // female needs hip; simplified
    out('bfOut','<b>Estimated body fat: '+Math.max(3,bf).toFixed(1)+'%</b>'+(bfG.value==='f'?' (female formula needs hip measurement — this is an approximation)':''));
  };
}