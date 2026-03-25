import "jsr:@supabase/functions-js/edge-runtime.d.ts";

function getHTML(): string {
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>NicheFlow - AI Startup Generator</title>
<script src="https://unpkg.com/@supabase/supabase-js@2"></script>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0a0a0f;color:#f0f0f8;font-family:'Syne',sans-serif;min-height:100vh}
.gt{background:linear-gradient(135deg,#7c6fff,#ff6b9d);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.card{background:#111118;border:1px solid #2a2a38;border-radius:12px}
.btn{background:#7c6fff;color:white;border:none;padding:10px 20px;border-radius:10px;font-family:'Syne';font-weight:600;cursor:pointer;transition:all 0.15s;font-size:13px;display:inline-flex;align-items:center;gap:6px}
.btn:hover{background:#9480ff;transform:translateY(-1px)}
.btn:disabled{opacity:0.5;cursor:not-allowed;transform:none}
.inp{background:#1a1a24;border:1px solid #2a2a38;border-radius:10px;padding:12px 16px;color:#f0f0f8;font-family:'Syne';font-size:14px;width:100%;outline:none;transition:border-color 0.15s}
.inp:focus{border-color:#7c6fff}
.inp::placeholder{color:#555570}
.nav-i{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;cursor:pointer;color:#8888aa;font-size:13px;font-weight:500;transition:all 0.15s;border:1px solid transparent;margin-bottom:2px}
.nav-i:hover,.nav-i.on{background:#22222f;color:#f0f0f8;border-color:#353548}
.pulse{animation:p 2s infinite}
@keyframes p{0%,100%{opacity:1}50%{opacity:0.4}}
.fi{animation:fi 0.4s ease-out}
@keyframes fi{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
::-webkit-scrollbar{width:4px}
::-webkit-scrollbar-thumb{background:#2a2a38;border-radius:2px}
</style>
</head>
<body>
<div id="root"></div>
<script>
const SBURL='https://aincmpxokmsygyghvtnm.supabase.co';
const SBKEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFpbmNtcHhva21zeWd5Z2h2dG5tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyODQ4NzAsImV4cCI6MjA4OTg2MDg3MH0.qy9k6S3pgNv7CPnvJlgqeGzgzHBB0J59cCWVsbSa75U';
const NVKEY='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';
const NPKEY='9Z5S7VS-F0G4K15-KMJSAJ9-BFZSV4Q';
const APPURL='https://aincmpxokmsygyghvtnm.supabase.co/functions/v1/nicheflow-app';
const sb=supabase.createClient(SBURL,SBKEY);

var S={pg:'home',user:null,profile:null,projects:[],activity:[],gen:false,step:0,out:{},proj:null};
function set(u){Object.assign(S,u);draw();}

async function ai(sys,usr){
  try{
    const r=await fetch('https://integrate.api.nvidia.com/v1/chat/completions',{
      method:'POST',
      headers:{'Authorization':'Bearer '+NVKEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:'meta/llama-3.3-70b-instruct',messages:[{role:'system',content:sys},{role:'user',content:usr}],temperature:0.7,max_tokens:1000})
    });
    const d=await r.json();
    return d.choices&&d.choices[0]?d.choices[0].message.content:'{}';
  }catch(e){return '{}';}
}

function pj(raw){
  try{
    var c=raw.trim();
    var s=c.indexOf('{'),s2=c.indexOf('[');
    var start=s===-1?s2:(s2===-1?s:Math.min(s,s2));
    var e=Math.max(c.lastIndexOf('}'),c.lastIndexOf(']'));
    if(start===-1||e===-1)return{};
    return JSON.parse(c.slice(start,e+1));
  }catch(x){return{};}
}

var MODS=[
  {k:'idea',l:'Idea Engine',i:'💡'},
  {k:'market',l:'Market Analysis',i:'📊'},
  {k:'product',l:'Product Builder',i:'🏗️'},
  {k:'brand',l:'Brand Studio',i:'🎨'},
  {k:'landing',l:'Landing Page',i:'📄'},
  {k:'content',l:'Content Gen',i:'📣'},
  {k:'growth',l:'Growth Plan',i:'🗺️'}
];

async function runMod(k,niche,o){
  var ps={
    idea:['Startup idea generator. JSON only no extra text.',
      'Niche: "'+niche+'". Return this JSON filled in: {"businessName":"","tagline":"","description":"","problemSolved":"","uniqueValue":"","nicheScore":80,"keywords":["","",""]}'],
    market:['Market analyst. JSON only.',
      'Business "'+( o.idea&&o.idea.businessName||niche)+'" in "'+niche+'". Return: {"marketSize":"","targetAudience":"","competitionLevel":"medium","competitors":["","",""],"opportunities":["","",""],"nicheScore":75,"demandScore":80}'],
    product:['Product architect. JSON only.',
      'MVP for "'+( o.idea&&o.idea.businessName||niche)+'". Return: {"mvpFeatures":["","","","",""],"techStack":["","","",""],"monetizationModel":"","usp":"","pricingStrategy":""}'],
    brand:['Brand strategist. JSON only.',
      'Brand for "'+(o.idea&&o.idea.businessName||niche)+'" target "'+(o.market&&o.market.targetAudience||'professionals')+'". Return: {"brandName":"","tagline":"","primaryColor":"#7C3AED","secondaryColor":"#06B6D4","brandVoice":"","brandValues":["","",""],"missionStatement":""}'],
    landing:['Copywriter. JSON only.',
      'Landing page for "'+(o.brand&&o.brand.brandName||niche)+'". Return: {"headline":"","subheadline":"","heroCTA":"Get Started Free","features":[{"title":"","description":"","icon":"⚡"},{"title":"","description":"","icon":"🎯"},{"title":"","description":"","icon":"🚀"}],"seoTitle":"","seoDescription":""}'],
    content:['Content marketer. JSON only.',
      'Launch content for "'+(o.brand&&o.brand.brandName||niche)+'". Return: {"blogPosts":[{"title":"","outline":["","","",""]},{"title":"","outline":["","","",""]}],"socialPosts":[{"platform":"Twitter","content":""},{"platform":"LinkedIn","content":""}],"emailSubject":"","adCopy":["","",""]}'],
    growth:['Growth strategist. JSON only.',
      '90-day growth for "'+(o.idea&&o.idea.businessName||niche)+'". Return: {"channels":[{"name":"","priority":"high","tactic":""},{"name":"","priority":"high","tactic":""},{"name":"","priority":"medium","tactic":""}],"launchPlan":["","","","",""],"monthlyMilestones":[{"month":1,"goal":""},{"month":2,"goal":""},{"month":3,"goal":""}]}']
  };
  var p=ps[k];
  var raw=await ai(p[0],p[1]);
  return pj(raw);
}

async function runGen(niche){
  set({gen:true,step:0,out:{}});
  var slug=niche.toLowerCase().replace(/\s+/g,'-')+'-'+Date.now();
  var pr=await sb.from('projects').insert({user_id:S.user.id,name:niche+' Project',slug:slug,niche:niche,status:'building',pipeline_step:0}).select().single();
  var pid=pr.data&&pr.data.id;
  var o={};
  for(var i=0;i<MODS.length;i++){
    var m=MODS[i];
    set({step:i+1,out:Object.assign({},o)});
    var r=await runMod(m.k,niche,o);
    o[m.k]=r;
    if(pid){
      await sb.from('project_modules').upsert({project_id:pid,module_type:m.k,status:'complete',output:r,tokens_used:300});
    }
  }
  if(pid){
    var bname=(o.idea&&o.idea.businessName)||niche;
    await sb.from('projects').update({name:bname,status:'live',pipeline_step:7,niche_score:o.idea&&o.idea.nicheScore,market_size:o.market&&o.market.marketSize,target_audience:o.market&&o.market.targetAudience}).eq('id',pid);
    await sb.from('activity_feed').insert({user_id:S.user.id,project_id:pid,type:'complete',message:bname+' fully generated by AI',metadata:{}});
    await sb.from('profiles').update({generations_used:(S.profile&&S.profile.generations_used||0)+1}).eq('id',S.user.id);
  }
  await load();
  set({gen:false,step:8,out:o,pg:'results'});
}

async function load(){
  var r1=await sb.from('profiles').select('*').eq('id',S.user.id).single();
  var r2=await sb.from('projects').select('*,project_modules(*)').eq('user_id',S.user.id).order('updated_at',{ascending:false});
  var r3=await sb.from('activity_feed').select('*').eq('user_id',S.user.id).order('created_at',{ascending:false}).limit(8);
  set({profile:r1.data,projects:r2.data||[],activity:r3.data||[]});
}

async function auth(email,pass,signup,name){
  var r;
  if(signup){r=await sb.auth.signUp({email:email,password:pass,options:{data:{full_name:name}}});}
  else{r=await sb.auth.signInWithPassword({email:email,password:pass});}
  if(r.error){toast(r.error.message,'e');return;}
  if(signup){toast('Check email to confirm account!','s');return;}
  set({user:r.data.user,pg:'dash'});
  await load();
}

async function upgrade(plan){
  var amt={pro:29,premium:79};
  var oid=S.user.id+'_'+plan+'_'+Date.now();
  var r=await fetch('https://api.nowpayments.io/v1/invoice',{
    method:'POST',
    headers:{'x-api-key':NPKEY,'Content-Type':'application/json'},
    body:JSON.stringify({price_amount:amt[plan],price_currency:'usd',order_id:oid,order_description:'NicheFlow '+plan,ipn_callback_url:APPURL,success_url:APPURL+'?upgraded=1',cancel_url:APPURL})
  });
  var d=await r.json();
  if(d.invoice_url)window.open(d.invoice_url,'_blank');
  else toast('Payment error: '+JSON.stringify(d),'e');
}

function toast(msg,t){
  var el=document.createElement('div');
  el.style.cssText='position:fixed;top:20px;right:20px;z-index:9999;padding:12px 20px;border-radius:10px;font-size:13px;font-family:Syne;font-weight:500;max-width:300px;';
  el.style.background=t==='e'?'rgba(255,107,157,0.15)':'rgba(0,212,168,0.15)';
  el.style.border=t==='e'?'1px solid rgba(255,107,157,0.4)':'1px solid rgba(0,212,168,0.4)';
  el.style.color=t==='e'?'#ff6b9d':'#00d4a8';
  el.textContent=msg;document.body.appendChild(el);setTimeout(function(){el.remove();},4000);
}

function ft(d){
  var diff=Date.now()-new Date(d).getTime(),m=Math.floor(diff/60000),h=Math.floor(diff/3600000),dy=Math.floor(diff/86400000);
  if(m<1)return'just now';if(m<60)return m+'m ago';if(h<24)return h+'h ago';return dy+'d ago';
}

function sidebar(){
  var p=S.profile,used=p&&p.generations_used||0,lim=p&&p.generations_limit||7,pct=Math.min((used/lim)*100,100);
  var nav=[['dash','◧','Dashboard'],['gen','🪄','Generator'],['projs','📁','Projects'],['analytics','📊','Analytics'],['billing','💳','Billing']];
  return '<aside style="width:220px;flex-shrink:0;background:#111118;border-right:1px solid #2a2a38;display:flex;flex-direction:column;height:100vh">'
    +'<div style="padding:20px 16px;border-bottom:1px solid #2a2a38"><div style="display:flex;align-items:center;gap:10px">'
    +'<div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#7c6fff,#ff6b9d);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-family:DM Mono;font-size:10px;flex-shrink:0">NF</div>'
    +'<div><div style="font-weight:700;font-size:14px">NicheFlow</div><div style="font-size:9px;font-family:DM Mono;color:#8888aa">AI STARTUP OS</div></div></div></div>'
    +'<nav style="flex:1;padding:12px;overflow-y:auto">'
    +nav.map(function(n){return '<div class="nav-i'+(S.pg===n[0]?' on':'')+'" onclick="set({pg:\''+n[0]+'\'})">'+n[1]+' '+n[2]+'</div>';}).join('')
    +'</nav>'
    +'<div style="padding:12px;border-top:1px solid #2a2a38">'
    +'<div style="background:#1a1a24;border:1px solid #2a2a38;border-radius:10px;padding:12px;margin-bottom:8px">'
    +'<div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="font-size:10px;font-family:DM Mono;color:#7c6fff;text-transform:uppercase">'+(p&&p.plan||'free')+'</span><span style="font-size:10px;font-family:DM Mono;color:#8888aa">'+used+'/'+lim+'</span></div>'
    +'<div style="height:3px;background:#22222f;border-radius:2px;overflow:hidden"><div style="height:100%;background:linear-gradient(90deg,#7c6fff,#ff6b9d);width:'+pct+'%"></div></div>'
    +((p&&p.plan||'free')==='free'?'<div style="font-size:11px;color:#7c6fff;margin-top:8px;cursor:pointer;text-align:center" onclick="set({pg:\'billing\'})">Upgrade &#8594;</div>':'')
    +'</div><div class="nav-i" onclick="signout()" style="justify-content:center;font-size:12px">Sign out</div></div></aside>';
}

function topbar(){
  var init=((S.profile&&S.profile.full_name)||(S.user&&S.user.email)||'U').charAt(0).toUpperCase();
  return '<header style="height:52px;background:#111118;border-bottom:1px solid #2a2a38;display:flex;align-items:center;justify-content:space-between;padding:0 24px;flex-shrink:0">'
    +'<div style="display:flex;align-items:center;gap:8px"><div style="width:6px;height:6px;border-radius:50%;background:#00d4a8" class="pulse"></div><span style="font-size:11px;font-family:DM Mono;color:#8888aa">All systems operational</span></div>'
    +'<div style="display:flex;align-items:center;gap:10px"><button class="btn" style="font-size:12px;padding:7px 14px" onclick="set({pg:\'gen\'})">+ New Business</button>'
    +'<div style="width:32px;height:32px;border-radius:9px;background:rgba(124,111,255,0.15);border:1px solid rgba(124,111,255,0.3);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#7c6fff">'+init+'</div></div></header>';
}

function pgDash(){
  var p=S.profile,live=S.projects.filter(function(x){return x.status==='live';}).length;
  var stats=[['PROJECTS',S.projects.length,live+' live','#7c6fff'],['GENERATIONS',(p&&p.generations_used||0),(p&&p.generations_limit||7)+' limit','#ff6b9d'],['LIVE',live,'deployed','#00d4a8'],['PLAN',((p&&p.plan)||'free').toUpperCase(),'tier','#ffaa40']];
  return '<div class="fi" style="max-width:1100px;margin:0 auto">'
    +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px"><div><h1 style="font-size:24px;font-weight:700;margin:0 0 4px">Dashboard</h1><p style="font-size:13px;color:#8888aa;margin:0">Welcome back, '+((p&&p.full_name&&p.full_name.split(' ')[0])||'founder')+' 👋</p></div><button class="btn" onclick="set({pg:\'gen\'})">🪄 Generate Business</button></div>'
    +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">'
    +stats.map(function(s){return '<div class="card" style="padding:18px;position:relative;overflow:hidden"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:'+s[3]+'"></div><div style="font-size:10px;font-family:DM Mono;color:#8888aa;margin-bottom:8px">'+s[0]+'</div><div style="font-size:28px;font-weight:700;letter-spacing:-1px;margin-bottom:4px">'+s[1]+'</div><div style="font-size:11px;font-family:DM Mono;color:'+s[3]+'">'+s[2]+'</div></div>';}).join('')
    +'</div><div style="display:grid;grid-template-columns:1fr 300px;gap:16px">'
    +'<div class="card" style="overflow:hidden"><div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #2a2a38"><span style="font-size:13px;font-weight:600">Recent Projects</span><span style="font-size:11px;font-family:DM Mono;color:#7c6fff;cursor:pointer" onclick="set({pg:\'projs\'})">View all &rarr;</span></div>'
    +(S.projects.length===0?'<div style="padding:40px;text-align:center"><div style="font-size:36px;margin-bottom:12px">🚀</div><p style="color:#8888aa;font-size:13px;margin:0 0 14px">No projects yet.</p><button class="btn" style="font-size:12px;padding:8px 18px" onclick="set({pg:\'gen\'})">Generate First</button></div>'
    :S.projects.slice(0,5).map(function(proj){
      return '<div style="display:flex;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid #2a2a38;cursor:pointer;transition:background 0.12s" onmouseover="this.style.background=\'#1a1a24\'" onmouseout="this.style.background=\'transparent\'" onclick="viewProj(\''+proj.id+'\')">'
        +'<div style="width:36px;height:36px;border-radius:9px;background:#1a1a24;border:1px solid #2a2a38;display:flex;align-items:center;justify-content:center;font-size:16px">💡</div>'
        +'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+proj.name+'</div><div style="font-size:10px;font-family:DM Mono;color:#8888aa">'+(proj.niche||'')+' · '+ft(proj.updated_at)+'</div></div>'
        +'<span style="font-size:10px;padding:2px 8px;border-radius:20px;font-family:DM Mono;background:'+(proj.status==='live'?'rgba(0,212,168,0.1)':'rgba(124,111,255,0.1)')+';border:1px solid '+(proj.status==='live'?'rgba(0,212,168,0.3)':'rgba(124,111,255,0.3)')+';color:'+(proj.status==='live'?'#00d4a8':'#7c6fff')+'">'+proj.status+'</span></div>';
    }).join(''))
    +'</div><div class="card" style="overflow:hidden"><div style="padding:14px 18px;border-bottom:1px solid #2a2a38"><span style="font-size:13px;font-weight:600">Activity</span></div>'
    +(S.activity.length===0?'<div style="padding:20px;text-align:center;font-size:12px;color:#8888aa">No activity yet</div>'
    :S.activity.map(function(a){return '<div style="display:flex;gap:10px;padding:10px 14px;border-bottom:1px solid #2a2a38;align-items:flex-start"><div style="width:5px;height:5px;border-radius:50%;background:#7c6fff;margin-top:5px;flex-shrink:0"></div><div><div style="font-size:11px;color:#8888aa;line-height:1.5">'+a.message+'</div><div style="font-size:10px;font-family:DM Mono;color:#353548;margin-top:1px">'+ft(a.created_at)+'</div></div></div>';}).join(''))
    +'</div></div></div>';
}

function pgGen(){
  if(S.gen||S.step>=7){
    return '<div class="fi" style="max-width:640px;margin:0 auto">'
      +'<h1 style="font-size:22px;font-weight:700;margin:0 0 4px">'+(S.step>=7?'✅ Complete':'⚙️ Generating...')+'</h1>'
      +'<p style="font-size:13px;color:#8888aa;margin:0 0 24px">'+(S.step>=7?'Your business blueprint is ready.':'Running all 7 AI modules...')+'</p>'
      +'<div class="card" style="padding:16px;margin-bottom:18px">'
      +MODS.map(function(m,i){
        var done=S.step>i+1||S.step>=7,run=S.step===i+1&&S.gen;
        return '<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;margin-bottom:4px;opacity:'+(done||run?1:0.4)+';background:'+(done?'rgba(0,212,168,0.06)':run?'rgba(124,111,255,0.08)':'transparent')+';border:1px solid '+(done?'rgba(0,212,168,0.2)':run?'rgba(124,111,255,0.3)':'transparent')+'"><div style="width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;background:'+(done?'rgba(0,212,168,0.1)':run?'rgba(124,111,255,0.15)':'#1a1a24')+'">'+(done?'✅':run?'⏳':m.i)+'</div><div><div style="font-size:12px;font-weight:600">'+m.l+'</div><div style="font-size:10px;font-family:DM Mono;color:'+(done?'#00d4a8':run?'#7c6fff':'#555570')+'">'+(done?'Complete':run?'Running...':'Queued')+'</div></div></div>';
      }).join('')+'</div>'
      +(S.step>=7?'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px">'
        +(S.out.idea?'<div class="card" style="padding:14px"><div style="font-size:13px;font-weight:600;margin-bottom:8px">💡 '+(S.out.idea.businessName||'Business')+'</div><div style="font-size:11px;color:#8888aa;margin-bottom:6px">'+(S.out.idea.tagline||'')+'</div><div style="font-size:11px;font-family:DM Mono;color:#00d4a8">Score: '+(S.out.idea.nicheScore||0)+'/100</div></div>':'')
        +(S.out.brand?'<div class="card" style="padding:14px"><div style="font-size:13px;font-weight:600;margin-bottom:8px">🎨 '+(S.out.brand.brandName||'Brand')+'</div><div style="font-size:11px;color:#8888aa;margin-bottom:8px">'+(S.out.brand.tagline||'')+'</div><div style="display:flex;gap:5px"><div style="width:16px;height:16px;border-radius:4px;background:'+(S.out.brand.primaryColor||'#7c6fff')+'"></div><div style="width:16px;height:16px;border-radius:4px;background:'+(S.out.brand.secondaryColor||'#00d4a8')+'"></div><span style="font-size:10px;font-family:DM Mono;color:#8888aa">'+(S.out.brand.brandVoice||'')+'</span></div></div>':'')
        +(S.out.market?'<div class="card" style="padding:14px"><div style="font-size:13px;font-weight:600;margin-bottom:8px">📊 Market</div><div style="font-size:11px;color:#8888aa;margin-bottom:4px">Size: '+(S.out.market.marketSize||'')+'</div><div style="font-size:11px;color:#8888aa">Competition: '+(S.out.market.competitionLevel||'')+'</div></div>':'')
        +(S.out.growth&&S.out.growth.monthlyMilestones?'<div class="card" style="padding:14px"><div style="font-size:13px;font-weight:600;margin-bottom:8px">🗺️ Growth</div>'+S.out.growth.monthlyMilestones.map(function(m){return '<div style="font-size:10px;color:#8888aa;margin-bottom:3px"><span style="color:#7c6fff">M'+m.month+':</span> '+m.goal+'</div>';}).join('')+'</div>':'')
        +'</div><div style="display:flex;gap:10px"><button class="btn" onclick="set({pg:\'projs\',step:0})">View Projects &rarr;</button><button class="btn" style="background:transparent;border:1px solid #2a2a38;color:#8888aa" onclick="set({pg:\'gen\',step:0,out:{},gen:false})">Generate Another</button></div>':'');
  }
  return '<div class="fi" style="max-width:620px;margin:0 auto">'
    +'<div style="text-align:center;margin-bottom:28px"><div style="width:54px;height:54px;border-radius:16px;background:linear-gradient(135deg,#7c6fff,#ff6b9d);display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 12px">🚀</div><h1 style="font-size:26px;font-weight:700;margin:0 0 6px">AI Business Generator</h1><p style="color:#8888aa;margin:0">Enter a niche — get a complete business in 60 seconds.</p></div>'
    +'<div class="card" style="padding:28px"><label style="font-size:10px;font-family:DM Mono;color:#8888aa;text-transform:uppercase;letter-spacing:0.8px;display:block;margin-bottom:10px">What is your niche?</label>'
    +'<input class="inp" id="ni" placeholder="e.g. remote work tools, pet nutrition, AI for lawyers..." style="font-size:15px;padding:14px;margin-bottom:16px">'
    +'<button class="btn" id="gb" style="width:100%;padding:13px;font-size:14px;justify-content:center" onclick="startGen()">🪄 Generate Complete Business</button>'
    +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px">'
    +['AI fitness coach','Pet supplements','Freelancer tools','Crypto tax SaaS'].map(function(s){return '<button onclick="document.getElementById(\'ni\').value=\''+s+'\'" style="background:#1a1a24;border:1px solid #2a2a38;border-radius:8px;padding:7px;font-size:11px;color:#8888aa;cursor:pointer;font-family:Syne">'+s+'</button>';}).join('')
    +'</div></div></div>';
}

function pgProjs(){
  return '<div class="fi"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px"><div><h1 style="font-size:24px;font-weight:700;margin:0 0 4px">Projects</h1><p style="font-size:13px;color:#8888aa;margin:0">'+S.projects.length+' businesses</p></div><button class="btn" onclick="set({pg:\'gen\'})">🪄 New Business</button></div>'
    +(S.projects.length===0?'<div class="card" style="padding:60px;text-align:center"><div style="font-size:44px;margin-bottom:14px">🚀</div><h2 style="font-size:18px;margin:0 0 8px">No projects yet</h2><p style="color:#8888aa;font-size:13px;margin:0 0 18px">Generate your first AI business.</p><button class="btn" onclick="set({pg:\'gen\'})">Generate First Business</button></div>'
    :'<div style="display:flex;flex-direction:column;gap:10px">'+S.projects.map(function(p){
      var mods=p.project_modules||[],done=mods.filter(function(m){return m.status==='complete';}).length,pct=Math.round((done/7)*100);
      return '<div class="card" style="padding:16px;display:flex;align-items:center;gap:12px;cursor:pointer;transition:border-color 0.15s" onmouseover="this.style.borderColor=\'#353548\'" onmouseout="this.style.borderColor=\'#2a2a38\'" onclick="viewProj(\''+p.id+'\')">'
        +'<div style="width:42px;height:42px;border-radius:11px;background:#1a1a24;border:1px solid #2a2a38;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">💡</div>'
        +'<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+p.name+'</span><span style="font-size:10px;padding:2px 8px;border-radius:20px;font-family:DM Mono;flex-shrink:0;background:'+(p.status==='live'?'rgba(0,212,168,0.1)':'rgba(124,111,255,0.1)')+';border:1px solid '+(p.status==='live'?'rgba(0,212,168,0.3)':'rgba(124,111,255,0.3)')+';color:'+(p.status==='live'?'#00d4a8':'#7c6fff')+'">'+p.status+'</span></div>'
        +'<div style="font-size:11px;font-family:DM Mono;color:#8888aa;margin-bottom:6px">'+(p.niche||'')+' · '+done+'/7 modules · '+ft(p.updated_at)+'</div>'
        +'<div style="display:flex;align-items:center;gap:8px"><div style="flex:1;height:3px;background:#22222f;border-radius:2px;overflow:hidden"><div style="height:100%;background:linear-gradient(90deg,#7c6fff,#ff6b9d);width:'+pct+'%"></div></div><span style="font-size:10px;font-family:DM Mono;color:#8888aa">'+pct+'%</span></div></div>'
        +'<span style="color:#8888aa">&#x203A;</span></div>';
    }).join('')+'</div>');
}

function pgBilling(){
  var plan=S.profile&&S.profile.plan||'free';
  var plans=[['free','Free','$0',['7 gen/mo','1 project','Basic modules']],['pro','Pro','$29/mo',['50 gen/mo','10 projects','All 7 modules','Landing + content']],['premium','Premium','$79/mo',['200 gen/mo','Unlimited','All modules','Growth + deploy']]];
  return '<div class="fi" style="max-width:840px;margin:0 auto"><div style="margin-bottom:20px"><h1 style="font-size:24px;font-weight:700;margin:0 0 4px">Billing &amp; Plans</h1><p style="font-size:13px;color:#8888aa;margin:0">Pay with crypto via NowPayments · BTC · ETH · USDT · 100+ coins</p></div>'
    +'<div class="card" style="padding:16px;display:flex;align-items:center;gap:12px;margin-bottom:20px"><span style="font-size:20px">⚡</span><div style="flex:1"><div style="font-size:13px;font-weight:600">Current: <span style="color:#7c6fff;text-transform:capitalize">'+plan+'</span> · '+(S.profile&&S.profile.generations_used||0)+'/'+(S.profile&&S.profile.generations_limit||7)+' generations</div></div></div>'
    +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">'
    +plans.map(function(row){
      var k=row[0],nm=row[1],pr=row[2],fs=row[3];
      return '<div class="card" style="padding:22px;position:relative;'+(plan===k?'border-color:#00d4a8':k==='pro'?'border-color:rgba(124,111,255,0.4)':'')+'">'
        +(plan===k?'<div style="position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:#00d4a8;color:#0a0a0f;font-size:10px;font-family:DM Mono;padding:3px 11px;border-radius:20px;font-weight:700">Active</div>':(k==='pro'&&plan!=='pro'?'<div style="position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:#7c6fff;color:white;font-size:10px;font-family:DM Mono;padding:3px 11px;border-radius:20px">Most Popular</div>':''))
        +'<div style="font-size:10px;font-family:DM Mono;color:#8888aa;margin-bottom:4px">'+nm.toUpperCase()+'</div>'
        +'<div style="font-size:26px;font-weight:700;margin-bottom:14px">'+pr+'</div>'
        +'<ul style="list-style:none;padding:0;margin:0 0 18px">'+fs.map(function(f){return '<li style="font-size:12px;color:#8888aa;padding:3px 0;display:flex;gap:6px"><span style="color:#00d4a8">✓</span>'+f+'</li>';}).join('')+'</ul>'
        +(k==='free'?'<button class="btn" style="width:100%;justify-content:center;background:transparent;border:1px solid #2a2a38;color:#8888aa;cursor:not-allowed" disabled>Free Forever</button>'
         :plan===k?'<button class="btn" style="width:100%;justify-content:center;background:transparent;border:1px solid #2a2a38;color:#8888aa;cursor:not-allowed" disabled>Current Plan</button>'
         :'<button class="btn" style="width:100%;justify-content:center;background:'+(k==='premium'?'#ff6b9d':'#7c6fff')+'" onclick="upgrade(\''+k+'\')">₿ Upgrade with Crypto</button>')
        +'</div>';
    }).join('')+'</div>'
    +'<div class="card" style="padding:16px;display:flex;gap:12px;align-items:flex-start;margin-top:16px"><span style="font-size:22px">₿</span><div><div style="font-size:13px;font-weight:600;margin-bottom:4px">Crypto Payments via NowPayments</div><div style="font-size:12px;color:#8888aa;line-height:1.6">BTC · ETH · USDT · USDC · BNB · SOL · 100+ more. Plan activated automatically after on-chain confirmation.</div></div></div></div>';
}

function pgAnalytics(){
  var live=S.projects.filter(function(p){return p.status==='live';}).length;
  return '<div class="fi" style="max-width:900px;margin:0 auto"><h1 style="font-size:24px;font-weight:700;margin:0 0 20px">Analytics</h1>'
    +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">'
    +[['PROJECTS',S.projects.length,'#7c6fff'],['GENERATIONS',S.profile&&S.profile.generations_used||0,'#ff6b9d'],['LIVE',live,'#00d4a8'],['PLAN',((S.profile&&S.profile.plan)||'free').toUpperCase(),'#ffaa40']].map(function(s){
      return '<div class="card" style="padding:18px;position:relative;overflow:hidden"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:'+s[2]+'"></div><div style="font-size:10px;font-family:DM Mono;color:#8888aa;margin-bottom:8px">'+s[0]+'</div><div style="font-size:28px;font-weight:700">'+s[1]+'</div></div>';
    }).join('')+'</div>'
    +'<div class="card" style="overflow:hidden"><div style="padding:14px 18px;border-bottom:1px solid #2a2a38"><span style="font-size:13px;font-weight:600">Activity Timeline</span></div>'
    +(S.activity.length===0?'<div style="padding:24px;text-align:center;font-size:13px;color:#8888aa">No activity yet</div>'
    :S.activity.map(function(a){return '<div style="display:flex;gap:12px;padding:12px 18px;border-bottom:1px solid #2a2a38;align-items:flex-start"><div style="width:5px;height:5px;border-radius:50%;background:#7c6fff;margin-top:6px;flex-shrink:0"></div><div><div style="font-size:13px">'+a.message+'</div><div style="font-size:10px;font-family:DM Mono;color:#8888aa;margin-top:2px">'+new Date(a.created_at).toLocaleString()+'</div></div></div>';}).join(''))+'</div></div>';
}

function pgProjDetail(){
  var proj=S.proj;if(!proj)return'';
  var mods=proj.project_modules||[];
  var mm={};mods.forEach(function(m){mm[m.module_type]=m;});
  return '<div class="fi"><div style="display:flex;align-items:center;gap:12px;margin-bottom:20px"><button onclick="set({pg:\'projs\'})" style="background:#1a1a24;border:1px solid #2a2a38;border-radius:8px;padding:6px 12px;color:#8888aa;cursor:pointer;font-family:Syne;font-size:13px">&#8592; Back</button><div style="flex:1"><h1 style="font-size:20px;font-weight:700;margin:0 0 2px">'+proj.name+'</h1><p style="font-size:11px;font-family:DM Mono;color:#8888aa;margin:0">'+(proj.niche||'')+' · '+proj.status+'</p></div>'+(proj.niche_score?'<div class="card" style="padding:10px 14px;text-align:center"><div style="font-size:20px;font-weight:700;color:#00d4a8">'+proj.niche_score+'</div><div style="font-size:9px;font-family:DM Mono;color:#8888aa">Niche Score</div></div>':'')+'</div>'
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
    +MODS.map(function(m){
      var mod=mm[m.k];if(!mod||!mod.output||Object.keys(mod.output).length===0)return'';
      var o=mod.output;
      return '<div class="card" style="padding:14px"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #2a2a38"><span>'+m.i+'</span><span style="font-size:12px;font-weight:600">'+m.l+'</span><span style="margin-left:auto;font-size:9px;font-family:DM Mono;color:#00d4a8">✅ done</span></div>'
        +Object.entries(o).slice(0,5).map(function(kv){
          var k=kv[0],v=kv[1];
          if(!v)return'';
          if(Array.isArray(v))return'<div style="margin-bottom:5px"><div style="font-size:9px;font-family:DM Mono;color:#555570;margin-bottom:3px;text-transform:capitalize">'+k.replace(/([A-Z])/g,' $1')+'</div><div style="display:flex;flex-wrap:wrap;gap:3px">'+v.slice(0,3).map(function(i){return'<span style="font-size:10px;padding:1px 7px;border-radius:8px;background:#1a1a24;border:1px solid #2a2a38;color:#8888aa">'+String(typeof i==='object'?JSON.stringify(i).slice(0,30):i).slice(0,40)+'</span>';}).join('')+'</div></div>';
          if(typeof v==='object')return'';
          return'<div style="display:flex;gap:8px;margin-bottom:5px"><span style="font-size:9px;font-family:DM Mono;color:#555570;min-width:70px;text-transform:capitalize">'+k.replace(/([A-Z])/g,' $1').slice(0,11)+'</span><span style="font-size:11px;color:#f0f0f8;flex:1">'+String(v).slice(0,80)+'</span></div>';
        }).join('')+'</div>';
    }).join('')+'</div></div>';
}

function pgHome(){
  return '<div style="min-height:100vh">'
    +'<nav style="position:fixed;top:0;left:0;right:0;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:14px 32px;border-bottom:1px solid #2a2a38;background:rgba(10,10,15,0.9);backdrop-filter:blur(12px)">'
    +'<div style="display:flex;align-items:center;gap:10px"><div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#7c6fff,#ff6b9d);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-family:DM Mono;font-size:10px">NF</div><div><div style="font-weight:700;font-size:14px">NicheFlow</div><div style="font-size:9px;font-family:DM Mono;color:#8888aa">AI STARTUP OS</div></div></div>'
    +'<div style="display:flex;gap:8px"><button class="btn" style="background:transparent;border:1px solid #2a2a38;color:#8888aa" onclick="set({pg:\'login\'})">Sign in</button><button class="btn" onclick="set({pg:\'signup\'})">Start free &#x2192;</button></div></nav>'
    +'<section style="padding:150px 32px 80px;text-align:center;position:relative">'
    +'<div style="position:absolute;inset:0;background:radial-gradient(ellipse 80% 50% at 50% -20%,rgba(124,111,255,0.12),transparent);pointer-events:none"></div>'
    +'<div style="position:relative;max-width:780px;margin:0 auto">'
    +'<div style="display:inline-flex;align-items:center;gap:8px;font-size:11px;font-family:DM Mono;padding:5px 14px;border-radius:20px;border:1px solid rgba(124,111,255,0.3);color:#7c6fff;background:rgba(124,111,255,0.08);margin-bottom:24px"><span style="width:6px;height:6px;border-radius:50%;background:#7c6fff" class="pulse"></span>Live &#xB7; AI-Powered &#xB7; 60 seconds</div>'
    +'<h1 style="font-size:clamp(36px,6vw,66px);font-weight:800;line-height:1.05;margin:0 0 20px;letter-spacing:-2px">Build a Complete<br><span class="gt">Digital Business</span><br>with AI</h1>'
    +'<p style="font-size:17px;color:#8888aa;max-width:500px;margin:0 auto 28px;line-height:1.7">NicheFlow turns any niche idea into a fully-built startup automatically &#x2014; idea, branding, landing page, content, and growth strategy.</p>'
    +'<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn" style="padding:13px 28px;font-size:15px;border-radius:12px" onclick="set({pg:\'signup\'})">Generate your business free &#x2192;</button><button class="btn" style="background:transparent;border:1px solid #2a2a38;color:#8888aa;padding:13px 28px;font-size:15px;border-radius:12px" onclick="document.getElementById(\'how\').scrollIntoView({behavior:\'smooth\'})">How it works</button></div>'
    +'<p style="font-size:11px;color:#555570;font-family:DM Mono;margin-top:12px">No credit card &#xB7; 7 free generations</p></div></section>'
    +'<section id="how" style="padding:60px 32px;max-width:1000px;margin:0 auto"><h2 style="text-align:center;font-size:28px;font-weight:700;margin-bottom:8px">One niche &#x2192; full business</h2><p style="text-align:center;color:#8888aa;margin-bottom:40px">7 AI modules. You get everything.</p>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">'
    +MODS.map(function(m,i){return'<div style="display:flex;align-items:center;gap:6px"><div style="display:flex;flex-direction:column;align-items:center;gap:6px;min-width:90px"><div style="width:48px;height:48px;border-radius:12px;background:#111118;border:1px solid #2a2a38;display:flex;align-items:center;justify-content:center;font-size:20px">'+m.i+'</div><span style="font-size:11px;font-weight:600;text-align:center">'+m.l+'</span></div>'+(i<MODS.length-1?'<div style="color:#2a2a38;font-size:16px;margin-bottom:20px">&#x203A;</div>':'')+'</div>';}).join('')
    +'</div></section>'
    +'<section style="padding:60px 32px;background:rgba(17,17,24,0.5)"><div style="max-width:860px;margin:0 auto"><h2 style="text-align:center;font-size:28px;font-weight:700;margin-bottom:8px">Simple pricing</h2><p style="text-align:center;color:#8888aa;margin-bottom:40px">Pay with crypto &#x2014; BTC, ETH, USDT and 100+ more</p>'
    +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px">'
    +[['Free','$0',['7 AI gen/mo','1 project','Idea + market'],false],['Pro','$29/mo',['50 gen/mo','10 projects','All 7 modules','Landing + content'],true],['Premium','$79/mo',['200 gen/mo','Unlimited','Growth + deploy','White-label'],false]].map(function(r){
      return '<div style="background:#111118;border:1px solid '+(r[3]?'rgba(124,111,255,0.4)':'#2a2a38')+';border-radius:12px;padding:22px;position:relative">'+(r[3]?'<div style="position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:#7c6fff;color:white;font-size:10px;font-family:DM Mono;padding:3px 11px;border-radius:20px">Most Popular</div>':'')
        +'<div style="font-size:10px;font-family:DM Mono;color:#8888aa;margin-bottom:4px">'+r[0].toUpperCase()+'</div><div style="font-size:28px;font-weight:700;margin-bottom:14px">'+r[1]+'</div>'
        +'<ul style="list-style:none;padding:0;margin:0 0 18px">'+r[2].map(function(f){return'<li style="font-size:12px;color:#8888aa;padding:3px 0;display:flex;gap:6px"><span style="color:#00d4a8">&#x2713;</span>'+f+'</li>';}).join('')+'</ul>'
        +'<button class="btn" style="width:100%;justify-content:center;'+(r[3]?'':'background:transparent;border:1px solid #2a2a38;color:#f0f0f8')+'" onclick="set({pg:\'signup\'})">Get started</button></div>';
    }).join('')+'</div>'
    +'<p style="text-align:center;font-size:11px;font-family:DM Mono;color:#555570;margin-top:16px">Pro &amp; Premium: crypto via NowPayments &#xB7; BTC &#xB7; ETH &#xB7; USDT &#xB7; 100+ coins</p></div></section>'
    +'<footer style="border-top:1px solid #2a2a38;padding:28px 32px;display:flex;align-items:center;justify-content:space-between;max-width:1000px;margin:0 auto"><div style="display:flex;align-items:center;gap:8px"><div style="width:24px;height:24px;border-radius:6px;background:linear-gradient(135deg,#7c6fff,#ff6b9d);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:9px;font-family:DM Mono">NF</div><span style="font-size:13px;font-weight:600">NicheFlow</span></div><span style="font-size:11px;font-family:DM Mono;color:#555570">&#xA9; 2026 NicheFlow &#xB7; AI Startup OS</span></footer></div>';
}

function pgAuth(isSignup){
  return '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;position:relative">'
    +'<div style="position:absolute;inset:0;background:radial-gradient(ellipse 60% 40% at 50% -10%,rgba(124,111,255,0.1),transparent);pointer-events:none"></div>'
    +'<div style="width:100%;max-width:400px;position:relative">'
    +'<div style="text-align:center;margin-bottom:28px"><div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:14px;cursor:pointer" onclick="set({pg:\'home\'})"><div style="width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,#7c6fff,#ff6b9d);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-family:DM Mono;font-size:10px">NF</div><span style="font-weight:700;font-size:16px">NicheFlow</span></div>'
    +'<h1 style="font-size:22px;font-weight:700;margin:0 0 6px">'+(isSignup?'Create your account':'Welcome back')+'</h1>'
    +'<p style="color:#8888aa;font-size:13px;margin:0">'+(isSignup?'7 free generations &#xB7; no card needed':'Sign in to your AI startup OS')+'</p></div>'
    +'<div class="card" style="padding:28px">'+(isSignup?'<div style="margin-bottom:14px"><label style="font-size:10px;font-family:DM Mono;color:#8888aa;text-transform:uppercase;letter-spacing:0.8px;display:block;margin-bottom:8px">Full Name</label><input class="inp" id="an" placeholder="Your name" type="text"></div>':'')
    +'<div style="margin-bottom:14px"><label style="font-size:10px;font-family:DM Mono;color:#8888aa;text-transform:uppercase;letter-spacing:0.8px;display:block;margin-bottom:8px">Email</label><input class="inp" id="ae" placeholder="you@example.com" type="email"></div>'
    +'<div style="margin-bottom:20px"><label style="font-size:10px;font-family:DM Mono;color:#8888aa;text-transform:uppercase;letter-spacing:0.8px;display:block;margin-bottom:8px">Password</label><input class="inp" id="ap" placeholder="Min. 8 characters" type="password"></div>'
    +'<button class="btn" id="ab" style="width:100%;padding:12px;justify-content:center" onclick="doAuth('+isSignup+')">'+(isSignup?'Create account &#x2192;':'Sign in &#x2192;')+'</button>'
    +'<div style="display:flex;align-items:center;gap:10px;margin:14px 0"><div style="flex:1;height:1px;background:#2a2a38"></div><span style="font-size:10px;font-family:DM Mono;color:#8888aa">or</span><div style="flex:1;height:1px;background:#2a2a38"></div></div>'
    +'<button class="btn" style="width:100%;padding:11px;justify-content:center;background:transparent;border:1px solid #2a2a38;color:#8888aa" onclick="doMagic()">&#x2709; Send magic link</button>'
    +'<p style="text-align:center;font-size:13px;color:#8888aa;margin-top:18px">'+(isSignup?'Have an account? <a href="#" onclick="set({pg:\'login\'});return false" style="color:#7c6fff">Sign in</a>':'No account? <a href="#" onclick="set({pg:\'signup\'});return false" style="color:#7c6fff">Sign up free</a>')+'</p></div></div></div>';
}

window.doAuth=async function(isSignup){
  var e=document.getElementById('ae')&&document.getElementById('ae').value;
  var p=document.getElementById('ap')&&document.getElementById('ap').value;
  var n=document.getElementById('an')&&document.getElementById('an').value;
  var btn=document.getElementById('ab');
  if(btn){btn.disabled=true;btn.textContent='Please wait...';}
  await auth(e,p,isSignup,n);
  if(btn){btn.disabled=false;btn.textContent=isSignup?'Create account':'Sign in';}
};
window.doMagic=async function(){
  var e=document.getElementById('ae')&&document.getElementById('ae').value;
  if(!e){toast('Enter your email first','e');return;}
  var r=await sb.auth.signInWithOtp({email:e,options:{emailRedirectTo:APPURL}});
  if(r.error)toast(r.error.message,'e');else toast('Magic link sent! Check your email.','s');
};
window.startGen=async function(){
  var n=document.getElementById('ni')&&document.getElementById('ni').value&&document.getElementById('ni').value.trim();
  if(!n){toast('Enter a niche first','e');return;}
  await runGen(n);
};
window.viewProj=async function(id){
  var r=await sb.from('projects').select('*,project_modules(*)').eq('id',id).single();
  set({pg:'projd',proj:r.data});
};
window.signout=async function(){
  await sb.auth.signOut();
  set({user:null,profile:null,pg:'home'});
};
window.upgrade=upgrade;

function draw(){
  var app=document.getElementById('root');
  if(!S.user){
    if(S.pg==='login')app.innerHTML=pgAuth(false);
    else if(S.pg==='signup')app.innerHTML=pgAuth(true);
    else app.innerHTML=pgHome();
    return;
  }
  var pages={dash:pgDash,gen:pgGen,projs:pgProjs,results:pgGen,billing:pgBilling,analytics:pgAnalytics};
  var content=S.pg==='projd'&&S.proj?pgProjDetail():(pages[S.pg]||pgDash)();
  app.innerHTML='<div style="display:flex;height:100vh;overflow:hidden">'+sidebar()+'<div style="flex:1;display:flex;flex-direction:column;overflow:hidden">'+topbar()+'<main style="flex:1;overflow-y:auto;padding:24px 28px">'+content+'</main></div></div>';
}

(async function(){
  var r=await sb.auth.getSession();
  var session=r.data&&r.data.session;
  if(session&&session.user){set({user:session.user,pg:'dash'});await load();}
  else draw();
  sb.auth.onAuthStateChange(async function(ev,session){
    if(ev==='SIGNED_IN'&&session&&session.user){set({user:session.user,pg:'dash'});await load();}
    else if(ev==='SIGNED_OUT')set({user:null,profile:null,pg:'home'});
  });
})();
</script>
</body>
</html>`;
  return html;
}

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);

  if (req.method === 'POST') {
    try {
      const body = await req.json();
      const payment_status = body.payment_status;
      const order_id = body.order_id;
      const DONE = ['finished','confirmed','complete'];
      if (DONE.indexOf(payment_status) > -1 && order_id) {
        const parts = order_id.split('_');
        if (parts.length >= 3) {
          const plan = parts[parts.length - 2];
          const userId = parts.slice(0, parts.length - 2).join('_');
          const limits: Record<string,number> = {pro:50, premium:200};
          if (limits[plan]) {
            const svcKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
            await fetch('https://aincmpxokmsygyghvtnm.supabase.co/rest/v1/profiles?id=eq.'+userId, {
              method: 'PATCH',
              headers: {
                'apikey': svcKey,
                'Authorization': 'Bearer '+svcKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal'
              },
              body: JSON.stringify({plan, generations_limit: limits[plan], subscription_status: 'active'})
            });
          }
        }
      }
      return new Response(JSON.stringify({received:true}), {headers:{'Content-Type':'application/json'}});
    } catch(e) {
      return new Response(JSON.stringify({error:String(e)}), {status:400});
    }
  }

  return new Response(getHTML(), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Frame-Options': 'SAMEORIGIN'
    }
  });
});
