/* ============ UFC data layer — localStorage "database" ============
   Tables mirror a real relational schema. In production these would be
   PostgreSQL tables via an API; here they persist in this browser. */
const DB_KEY='ufc_db_v1', SES_KEY='ufc_session';
const uid=p=>p+'_'+Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 'h'+Math.abs(h)};
const today=()=>new Date().toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const fmt=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—';
const money=n=>'$'+Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

let DB=null;
function loadDB(){
  try{DB=JSON.parse(localStorage.getItem(DB_KEY))}catch(e){DB=null}
  if(!DB){DB=seedDB();saveDB();}
  autoExpire();
  return DB;
}
function saveDB(){localStorage.setItem(DB_KEY,JSON.stringify(DB))}
function autoExpire(){
  let ch=false;
  DB.subscriptions.forEach(s=>{
    if(s.status==='active'&&s.end_date<today()){s.status='expired';ch=true;
      notify(s.member_id,'Your membership expired on '+fmt(s.end_date)+'. Renew to keep training!','warning');}
  });
  if(ch)saveDB();
}
function notify(userId,text,type='info'){
  DB.notifications.unshift({id:uid('n'),user_id:userId,text,type,date:new Date().toISOString(),read:false});
  DB.notifications=DB.notifications.slice(0,200);
}
function notifyRole(role,text,type='info'){
  DB.users.filter(u=>u.role===role).forEach(u=>notify(u.id,text,type));
}

function seedDB(){
  const pw=hash('Pass@123');
  const users=[
    {id:uid('u'),name:'Admin Root',email:'admin@ufc.com',password:hash('Admin@123'),role:'admin',phone:'+1 555 0100',created:today()},
    {id:uid('u'),name:'Reception Desk',email:'reception@ufc.com',password:pw,role:'receptionist',phone:'+1 555 0101',created:today()},
    {id:uid('u'),name:'Marcus Steel',email:'trainer@ufc.com',password:pw,role:'trainer',phone:'+1 555 0110',created:today()},
    {id:uid('u'),name:'Ava Rodriguez',email:'ava@ufc.com',password:pw,role:'trainer',phone:'+1 555 0111',created:today()},
    {id:uid('u'),name:'Dwayne Carter',email:'member@ufc.com',password:pw,role:'member',phone:'+1 555 0120',created:today()},
  ];
  const trainers=[
    {id:uid('t'),user_id:users[2].id,name:'Marcus Steel',photo:'ph1',specialty:'Strength & Bodybuilding',quals:'NSCA-CSCS, 12 yrs',exp:12,salary:4200,avail:'Mon–Sat, 6am–8pm',phone:'+1 555 0110',email:'trainer@ufc.com'},
    {id:uid('t'),user_id:users[3].id,name:'Ava Rodriguez',photo:'ph2',specialty:'Weight Loss & Cardio',quals:'ACE-CPT, 8 yrs',exp:8,salary:3600,avail:'Mon–Fri, 8am–4pm',phone:'+1 555 0111',email:'ava@ufc.com'},
    {id:uid('t'),user_id:null,name:'Kenji Tanaka',photo:'ph3',specialty:'Powerlifting',quals:'IPF Coach, 10 yrs',exp:10,salary:3900,avail:'Tue–Sun, 10am–7pm',phone:'+1 555 0112',email:'kenji@ufc.com'},
    {id:uid('t'),user_id:null,name:'Lena Kovacs',photo:'ph4',specialty:'Yoga & Mobility',quals:'RYT-500, 6 yrs',exp:6,salary:2900,avail:'Mon–Fri, 7am–1pm',phone:'+1 555 0113',email:'lena@ufc.com'},
  ];
  const plans=[
    {id:'p_daily',name:'Daily Pass',price:15,days:1,facilities:'Full gym floor access',benefits:'Locker, one-day trial'},
    {id:'p_week',name:'Weekly Membership',price:35,days:7,facilities:'Gym + cardio zone',benefits:'7-day access, free WiFi'},
    {id:'p_month',name:'Monthly Membership',price:55,days:30,facilities:'Gym, cardio, locker',benefits:'Unlimited access, 1 fitness assessment'},
    {id:'p_quarter',name:'Quarterly Membership',price:145,days:90,facilities:'Gym, cardio, classes',benefits:'3 months, 2 PT sessions'},
    {id:'p_six',name:'Six-Month Membership',price:265,days:180,facilities:'All standard facilities',benefits:'5 PT sessions, diet guide'},
    {id:'p_year',name:'Annual Membership',price:490,days:365,facilities:'All facilities + sauna',benefits:'12 PT sessions, diet plan, t-shirt'},
    {id:'p_prem',name:'Premium Membership',price:790,days:365,facilities:'Everything + spa + pool',benefits:'24 PT sessions, nutrition coaching'},
    {id:'p_vip',name:'VIP Membership',price:1290,days:365,facilities:'All-inclusive private suite',benefits:'Unlimited PT, private locker, 24/7 access'},
  ];
  const members=[];const subs=[];const payments=[];const att=[];const workouts=[];const bookings=[];
  const mkMember=(name,email,phone,planId,daysAgo,assignedTrainer,goal)=>{
    const u={id:uid('u'),name,email,password:pw,role:'member',phone,created:addDays(today(),-daysAgo)};
    users.push(u);
    const m={id:uid('m'),user_id:u.id,member_no:'UFC-'+(1000+members.length+1),name,email,phone,gender:Math.random()>.5?'Male':'Female',
      age:22+Math.floor(Math.random()*20),weight:65+Math.floor(Math.random()*40),height:160+Math.floor(Math.random()*30),
      goal,joined:addDays(today(),-daysAgo),status:'active',trainer_id:assignedTrainer||null};
    members.push(m);
    const plan=plans.find(p=>p.id===planId);
    const s={id:uid('s'),member_id:m.id,plan_id:planId,start:addDays(today(),-daysAgo),end:addDays(today(),-daysAgo+plan.days),
      status:'active',price:plan.price};
    subs.push(s);
    payments.push({id:uid('pay'),member_id:m.id,subscription_id:s.id,amount:plan.price,method:['cash','card','online'][members.length%3],
      status:'paid',date:addDays(today(),-daysAgo),ref:'TXN-'+Math.floor(10000+Math.random()*89999)});
    for(let i=0;i<Math.min(daysAgo,10);i++){
      if(Math.random()>.35)att.push({id:uid('a'),member_id:m.id,date:addDays(today(),-i),in_time:'0'+(6+Math.floor(Math.random()*3))+':'+(10+Math.floor(Math.random()*40)),out_time:'0'+(7+Math.floor(Math.random()*2))+':30'});
    }
    return m;
  };
  const m1=mkMember('Dwayne Carter','member@ufc.com','+1 555 0120','p_year',40,trainers[0].id,'Muscle gain');
  const m2=mkMember('Sara Malik','sara@mail.com','+1 555 0121','p_month',12,trainers[1].id,'Weight loss');
  const m3=mkMember('John Okafor','john@mail.com','+1 555 0122','p_quarter',25,trainers[2].id,'Strength');
  const m4=mkMember('Priya Nair','priya@mail.com','+1 555 0123','p_prem',60,trainers[3].id,'Flexibility');
  const m5=mkMember('Leo Fernandes','leo@mail.com','+1 555 0124','p_month',3,null,'General fitness');
  // one pending payment + one expired membership for realistic dashboard
  payments.push({id:uid('pay'),member_id:m5.id,subscription_id:subs[4].id,amount:55,method:'cash',status:'pending',date:today(),ref:'TXN-77321'});
  subs[3].status='expired';subs[3].end=addDays(today(),-5);
  const wcat=['Chest','Back','Shoulders','Biceps','Triceps','Legs','Abs','Cardio','Full Body'];
  const exercises=[];const exNames={Chest:['Barbell Bench Press','Incline Dumbbell Press','Cable Fly'],Back:['Deadlift','Pull-Ups','Barbell Row'],Shoulders:['Overhead Press','Lateral Raise','Face Pull'],Biceps:['Barbell Curl','Hammer Curl','Preacher Curl'],Triceps:['Tricep Dip','Skull Crusher','Rope Pushdown'],Legs:['Squat','Leg Press','Romanian Deadlift'],Abs:['Plank','Hanging Leg Raise','Cable Crunch'],Cardio:['Treadmill Intervals','Rowing Machine','Jump Rope'],['Full Body']:['Clean & Press','Burpees','Kettlebell Swing']};
  wcat.forEach(cat=>exNames[cat].forEach((n,i)=>exercises.push({id:uid('ex'),name:n,category:cat,sets:3+(i%2),reps:i===2?'12–15':'8–12',level:i===0?'Intermediate':(i===1?'Beginner':'Advanced'),instructions:'Controlled tempo, full range of motion. Keep core braced and breathe out on the effort phase.'})));
  workouts.push({id:uid('w'),name:'Beginner Full Body',category:'Full Body',level:'Beginner',duration:45,trainer_id:trainers[1].id,member_id:m2.id,exercises:'Squat 3x10, Bench Press 3x8, Row 3x10, Plank 3x40s',notes:'Rest 90s between sets',created:addDays(today(),-10)});
  workouts.push({id:uid('w'),name:'Chest & Triceps Blast',category:'Chest',level:'Advanced',duration:60,trainer_id:trainers[0].id,member_id:m1.id,exercises:'Bench Press 4x8, Incline DB Press 3x10, Cable Fly 3x12, Dips 3x10, Pushdown 3x12',notes:'Progressive overload weekly',created:addDays(today(),-6)});
  const classes=[
    {id:uid('c'),name:'Morning Strength Camp',type:'Strength Training',trainer_id:trainers[0].id,date:addDays(today(),1),time:'07:00',dur:60,capacity:20,booked:1},
    {id:uid('c'),name:'HIIT Cardio Burn',type:'Cardio Classes',trainer_id:trainers[1].id,date:addDays(today(),2),time:'18:00',dur:45,capacity:25,booked:2},
    {id:uid('c'),name:'Power Yoga Flow',type:'Yoga Classes',trainer_id:trainers[3].id,date:addDays(today(),2),time:'09:00',dur:60,capacity:15,booked:1},
    {id:uid('c'),name:'1-on-1 PT Session',type:'Personal Training',trainer_id:trainers[0].id,date:addDays(today(),3),time:'17:00',dur:60,capacity:1,booked:0},
    {id:uid('c'),name:'Group Fitness Circuit',type:'Group Fitness',trainer_id:trainers[2].id,date:addDays(today(),4),time:'19:00',dur:50,capacity:30,booked:0},
  ];
  bookings.push({id:uid('b'),class_id:classes[0].id,member_id:m1.id,date:classes[0].date,status:'confirmed',created:today()});
  bookings.push({id:uid('b'),class_id:classes[1].id,member_id:m2.id,date:classes[1].date,status:'confirmed',created:today()});
  bookings.push({id:uid('b'),class_id:classes[1].id,member_id:m3.id,date:classes[1].date,status:'confirmed',created:today()});
  bookings.push({id:uid('b'),class_id:classes[2].id,member_id:m4.id,date:classes[2].date,status:'confirmed',created:today()});
  const nutrition=[
    {id:uid('nu'),name:'Muscle-Building Plan',type:'Muscle gain',calories:3000,protein:180,meals:'Breakfast: oats+eggs | Lunch: chicken+rice+veg | Snack: protein shake | Dinner: salmon+potato',trainer_id:null},
    {id:uid('nu'),name:'Weight-Loss Plan',type:'Weight loss',calories:1700,protein:130,meals:'Breakfast: greek yogurt+berries | Lunch: turkey salad | Snack: almonds | Dinner: grilled fish+veg',trainer_id:null},
    {id:uid('nu'),name:'High-Protein Cut',type:'Fat loss / lean',calories:2100,protein:200,meals:'5 balanced meals, protein at every meal, carbs around training',trainer_id:null},
  ];
  const reviews=[
    {id:uid('r'),name:'Dwayne Carter',role:'Member, 2 years',text:'The coaching here transformed my physique. Best equipment I have ever used.',rating:5},
    {id:uid('r'),name:'Sara Malik',role:'Member, 8 months',text:'Lost 14 kg with Ava\u2019s plan. The community keeps you showing up.',rating:5},
    {id:uid('r'),name:'John Okafor',role:'Member, 1 year',text:'Serious iron, serious people. My deadlift went from 100 kg to 180 kg.',rating:4},
  ];
  const blog=[
    {id:uid('bl'),title:'Progressive Overload: The Only Rule That Matters',date:addDays(today(),-3),cat:'Training',excerpt:'Why adding a little weight each week beats every fancy program you\u2019ll find online.'},
    {id:uid('bl'),title:'Protein Myths That Refuse to Die',date:addDays(today(),-9),cat:'Nutrition',excerpt:'How much protein do you actually need? A coach-backed, evidence-based answer.'},
    {id:uid('bl'),title:'Sleep: The Legal Performance Enhancer',date:addDays(today(),-16),cat:'Recovery',excerpt:'Muscle is built in bed, not just under the bar. Here\u2019s how to sleep like an athlete.'},
  ];
  const settings={gym_name:'Ultimate Fitness Club',email:'info@ufc.com',phone:'+1 555 0100',address:'77 Iron Street, Muscle District',hours:'Mon–Sat 5:00–23:00, Sun 7:00–21:00',currency:'USD',vat:5,notify_email:true,notify_expiry:true};
  const messages=[];const notifications=[];
  return {users,members,trainers,plans,subscriptions:subs,attendance:att,payments,workouts,exercises,classes,bookings,nutrition,notifications,reviews,blog,messages,settings};
}
loadDB();