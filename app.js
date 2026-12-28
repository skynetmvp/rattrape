"use strict";
// Rattrape. La clé ci-dessous est publique : ce sont les règles d'accès de la base qui protègent les données.
const URL_="https://cqhocruxtyupqkuexile.supabase.co",sb=supabase.createClient(URL_,"sb_publishable_L8mFD5FCpSGd-Um-DF7new_CADupl-t");
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const nb=(n,d=0)=>(+n).toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d});
const calm=matchMedia("(prefers-reduced-motion:reduce)");
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return iso(d)};
const at=d=>new Date(d+"T12:00:00"),today=()=>back(0);
const hhmm=t=>new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"à l'instant":m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:"hier ou avant"};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---------- Données ---------- */
let S=null,uid=null,busy=false,again=false,al=store.get("rattrape-alertes")||{pass:true,goal:true};
const keep=()=>store.set("rattrape-cache",S);
const HUES=["blue","teal","violet","pink","leaf"];
const say=e=>{const m=e?.message||"";return e?.code==="23505"?"Tu es déjà dans un groupe.":/Invalid login/i.test(m)?"E-mail ou mot de passe incorrect.":/already registered/i.test(m)?"Cet e-mail a déjà un compte. Connecte-toi.":/rate limit|too many/i.test(m)?"Trop d'essais. Attends quelques minutes.":/password/i.test(m)?"Mot de passe refusé. Mets-en un plus long.":/valid.*email|email.*invalid/i.test(m)?"Cette adresse e-mail n'est pas valide.":/fetch|network|load failed/i.test(m)?"Pas de connexion. Réessaie.":/^(Code|Réservé)/.test(m)?m+".":"Ça n'a pas marché. Réessaie."};
async function load(){
  if(!uid)return;if(busy){again=true;return}busy=true;
  try{
    const me=uid,t=today(),ok=async q=>{const{data,error}=await q;if(error)throw error;return data};
    const[pr,go,gr,mb,st,fo,w,wf,tk]=await Promise.all([ok(sb.from("profiles").select("id,pseudo")),ok(sb.from("goals").select("user_id,pas,kcal,sens,depuis").order("depuis",{ascending:false})),ok(sb.from("groups").select("id,nom,code,owner")),ok(sb.from("memberships").select("user_id,statut,partage_pas,partage_kcal,partage_poids,cree").order("cree")),
      ok(sb.from("steps_daily").select("user_id,jour,pas,source,maj").gte("jour",back(120)).order("jour",{ascending:false})),ok(sb.from("calorie_entries").select("id,user_id,jour,kcal,libelle,heure").gte("jour",t)),ok(sb.from("weights").select("jour,kg").eq("user_id",me).gte("jour",back(365)).order("jour")),ok(sb.from("weights").select("user_id,jour,kg").neq("user_id",me).gte("jour",back(60)).order("jour")),ok(sb.from("device_tokens").select("dernier_usage"))]);
    if(uid!==me)return;
    const name=u=>pr.find(p=>p.id===u)?.pseudo;if(!name(me))return welcome();
    const goal=u=>{const g=go.find(x=>x.user_id===u);return g?{s:g.pas,k:g.kcal,dir:g.sens}:{s:10000,k:2200,dir:"max"}};
    const steps=u=>Object.fromEntries(st.filter(x=>x.user_id===u).map(x=>[x.jour,{n:x.pas,src:x.source,t:Date.parse(x.maj)}]));
    const mine=mb.find(m=>m.user_id===me),others=mb.filter(m=>m.user_id!==me),old=S;
    S={u:me,day:t,auto:tk[0]?Date.parse(tk[0].dernier_usage)||0:null,me:{n:name(me),goal:goal(me),steps:steps(me),food:fo.filter(f=>f.user_id===me&&f.jour===t).map(f=>({id:f.id,k:f.kcal,l:f.libelle,t:Date.parse(f.heure)})),w:w.map(x=>({d:x.jour,kg:+x.kg}))},
      grp:gr[0]?{nom:gr[0].nom,code:gr[0].code,mine:gr[0].owner===me}:null,wait:mine?.statut==="attente",share:mine?{s:mine.partage_pas,k:mine.partage_kcal,w:mine.partage_poids}:null,
      fr:others.filter(m=>m.statut==="accepte").map((m,i)=>({id:m.user_id,n:name(m.user_id)||"?",c:HUES[i%5],on:m.partage_pas,steps:steps(m.user_id),goal:goal(m.user_id),kcal:m.partage_kcal?fo.filter(f=>f.user_id===m.user_id&&f.jour===t).reduce((a,f)=>a+f.kcal,0):null,w:m.partage_poids?wf.filter(x=>x.user_id===m.user_id).map(x=>({d:x.jour,kg:+x.kg})):null})),
      dem:others.filter(m=>m.statut==="attente").map(m=>({id:m.user_id,n:name(m.user_id)||"?"}))};
    keep();
    const same=old&&JSON.stringify(old)===JSON.stringify(S);if(!same||tab==="course"||!$("#nav").childElementCount)draw(!old||!$("#nav").childElementCount);
    if(old&&old.day===t&&al.pass){const g=S.fr.find(f=>{const o=old.fr.find(x=>x.id===f.id);return o?.on&&f.on&&(o.steps[t]?.n||0)<=(old.me.steps[t]?.n||0)&&cnt(f)>cnt(S.me)});if(g)toast(`${g.n} vient de te passer`,`${nb(cnt(g)-cnt(S.me))} pas d'écart.`,g.c)}
    const nd=S.dem.find(d=>old&&!old.dem.some(x=>x.id===d.id));if(nd)toast(`${nd.n} veut rejoindre le groupe`,"Réponds dans l'onglet Groupe.","violet");
  }catch(e){if(S)$("#sub").textContent="Hors connexion";else{$("#app").innerHTML=`<section class="card"><h2>Connexion impossible</h2><p class="s" style="margin:6px 0 16px">${esc(say(e))}</p><button class="act" data-a="retry">Réessayer</button></section>`}}
  finally{busy=false;if(again){again=false;load()}}}
const send=async(q,fn)=>{keep();const{error}=await q;if(error){toast("Pas enregistré",say(error),"over");await load();return false}fn?.();return true};
const cnt=p=>p.steps[today()]?.n||0;
const weekDays=()=>{const n=(new Date().getDay()+6)%7;return[...Array(7)].map((_,i)=>back(n-i))};
const total=p=>mode==="j"?cnt(p):weekDays().reduce((a,d)=>a+(p.steps[d]?.n||0),0);
const ranking=()=>[{...S.me,id:"me",n:"Toi",c:"orange",on:true},...S.fr.filter(f=>f.on)].map(p=>({...p,v:total(p)})).sort((a,b)=>b.v-a.v);
const streak=()=>{let n=cnt(S.me)>=S.me.goal.s?1:0;for(let i=1;(S.me.steps[back(i)]?.n||0)>=S.me.goal.s;i++)n++;return n};
const eaten=()=>S.me.food.reduce((a,f)=>a+f.k,0);
const status=(v,g)=>g.dir==="min"?(v>=g.k?["Atteint","ok"]:["En cours","orange"]):v>g.k*1.05?["Dépassé","over"]:v>=g.k*.95?["Atteint","ok"]:["En cours","orange"];

/* ---------- Écrans ---------- */
let tab="course",mode="j",span=30;const was={};
const TABS={course:["Course","M4 20V5M4 5c4-3 7 3 12 0v9c-5 3-8-3-12 0"],kcal:["Calories","M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1.500-2 1-6 2-9.500z"],poids:["Poids","M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 11a4 4 0 0 1 8 0zM12 11l1.500-2.500"],groupe:["Groupe","M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.500 3.500 5.500"]};
const seg=(a,items,cur)=>`<div class="seg" style="--n:${items.length};--k:${items.findIndex(i=>i[0]==cur)}"><i></i>${items.map(([k,n])=>`<button type="button" data-a="${a}" data-v="${k}" aria-pressed="${k==cur}">${n}</button>`).join("")}</div>`;
const oval=k=>{const m=9+k*19,a=m,b=340-m,c=m,d=214-m,r=(d-c)/2;return`M170 ${d}H${b-r}A${r} ${r} 0 0 0 ${b-r} ${c}H${a+r}A${r} ${r} 0 0 0 ${a+r} ${d}Z`};
const ini=(n,c)=>`<span class="ini" style="--c:var(--${c})">${esc([...n][0]||"?")}</span>`;
const start=()=>S.wait?`<section class="card"><h2>Demande envoyée</h2><p class="s" style="margin-top:4px">Le créateur du groupe doit t'accepter. Tu peux déjà noter tes pas.</p></section>`:`<section class="card"><h2>Cours avec tes potes</h2><p class="s" style="margin:4px 0 16px">Crée un groupe, ou entre le code qu'on t'a envoyé.</p><div class="two"><button class="act alt" data-a="join">J'ai un code</button><button class="act" data-a="make">Créer</button></div></section>`;

const V={
course(){
  const r=ranking(),i=r.findIndex(p=>p.id==="me"),me=r[i],up=r[i-1],dn=r[i+1],solo=r.length<2,left=Math.max(0,S.me.goal.s-cnt(S.me));
  const gap=solo?left:up?up.v-me.v:me.v-dn.v,line=solo?(left?"pas avant ton objectif":"Objectif atteint"):!gap?"Égalité parfaite":up?`pas pour rattraper ${esc(up.n)}`:`pas d'avance sur ${esc(dn.n)}`;
  const lap=Math.max(S.me.goal.s*(mode==="j"?1:7),r[0].v),lanes=[me,...r.filter(p=>p!==me).slice(0,3)],n=streak();
  return`${!S.grp?start():!S.share.s?`<section class="card"><h2>Tes potes ne voient pas tes pas</h2><p class="s" style="margin:4px 0 16px">Partage-les pour apparaître dans leur classement. Tu peux couper quand tu veux.</p><button class="act" data-a="share" data-v="s">Partager mes pas</button></section>`:""}
  <section class="card">${seg("mode",[["j","Aujourd'hui"],["s","Semaine"]],mode)}
  <svg class="track" viewBox="0 0 340 214" role="img" aria-label="Piste : ${esc(r.map(p=>`${p.n} ${nb(p.v)} pas`).join(", "))}">${lanes.map((p,k)=>`<path class="bed" d="${oval(k)}"/>`).join("")}${lanes.map((p,k)=>`<g data-lane="${p.id}" data-to="${Math.min(1,p.v/lap)}" style="--c:var(--${p.c})"><path class="run" d="${oval(k)}"/><circle r="9"/></g>`).join("")}
  <path class="fin" d="M170 ${216-lanes.length*19}V213"/><text x="170" y="${lanes.length>3?112:110}" data-count="${gap}">${nb(gap)}</text><text class="t" x="170" y="${lanes.length>3?130:132}">${line}</text></svg>
  <p class="s" style="text-align:center;margin-bottom:16px">Un tour = ${nb(lap)} pas</p><button class="act${S.auto?" alt":""}" data-a="steps">${S.auto?"Corriger à la main":"Mettre à jour mes pas"}</button><button class="link" style="width:100%;text-align:center;margin-top:8px" data-a="auto">${S.auto?`Automatique, dernier envoi ${ago(S.auto)}`:"Rendre mes pas automatiques"}</button></section>
  <section class="card"><h2 style="margin-bottom:8px">Classement</h2><div id="rank">${r.map((p,k)=>{const e=p.steps[today()];return`<div class="row rank" data-id="${p.id}"><b>${k+1}</b>${ini(p.n,p.c)}<span>${esc(p.n)}<small>${e?`${e.src==="sante"?"Santé":"À la main"}, ${ago(e.t)}`:"Rien aujourd'hui"}</small></span><strong>${nb(p.v)}</strong></div>`}).join("")}</div>${S.fr.filter(f=>!f.on).map(f=>`<p class="s" style="padding-top:10px">${esc(f.n)} ne partage pas ses pas.</p>`).join("")}</section>
  <section class="card"><div class="sp"><h2>Ta série</h2><b>${n} jour${n>1?"s":""}</b></div><p class="s">${left?`Encore ${nb(left)} pas aujourd'hui pour ${n?"la garder":"la lancer"}.`:"Objectif du jour atteint."}</p>
  <div class="week">${weekDays().map(d=>{const v=S.me.steps[d]?.n||0;return`<span aria-label="${nb(v)} pas"><i style="--p:${Math.min(100,v/S.me.goal.s*100)};--c:var(--${v>=S.me.goal.s?"ok":"orange"})"></i>${d===today()?`<b style="color:var(--ink)">auj.</b>`:at(d).toLocaleDateString("fr-FR",{weekday:"short"})}</span>`}).join("")}</div></section>`},
kcal(){
  const g=S.me.goal,v=eaten(),[t,c]=status(v,g),L=2*Math.PI*84,p=Math.min(1,v/g.k),diff=g.k-v,f=[...S.me.food].sort((a,b)=>a.t-b.t),fr=S.fr.filter(x=>x.kcal!=null);
  return`<section class="card"><div class="sp"><h2>Aujourd'hui</h2><button class="link" data-a="goal">Modifier l'objectif</button></div>
  <svg class="ring" viewBox="0 0 200 200" style="--c:var(--${c})" role="img" aria-label="${nb(v)} kcal sur ${nb(g.k)}, ${t}"><circle cx="100" cy="100" r="84"/>${v?`<circle class="a" id="ring" cx="100" cy="100" r="84" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-(was.ring??0))}" data-to="${L*(1-p)}" data-p="${p}"/>`:""}<text x="100" y="106" data-count="${v}">${nb(v)}</text><text class="t" x="100" y="128">sur ${nb(g.k)} kcal${g.dir==="min"?" minimum":""}</text></svg>
  <span class="stat" style="--c:var(--${c})">${t}${diff>0?` · ${g.dir==="min"?"encore":"reste"} ${nb(diff)} kcal`:g.dir==="max"&&diff<0?` · ${nb(-diff)} kcal au-dessus`:""}</span>
  <div class="three"><button class="act alt" data-a="add" data-v="200">+ 200</button><button class="act alt" data-a="add" data-v="500">+ 500</button><button class="act" data-a="meal">Autre</button></div></section>
  <section class="card"><h2 style="margin-bottom:8px">Ce que j'ai noté</h2>${f.map(x=>`<div class="row food"><span class="s">${hhmm(x.t)}</span><span>${esc(x.l)}</span><b>${nb(x.k)}</b><button class="x" data-a="del" data-v="${x.id}" aria-label="Supprimer ${esc(x.l)}">×</button></div>`).join("")||`<p class="s">Rien pour l'instant. Ajoute ton premier repas.</p>`}</section>
  ${fr.length?`<section class="card"><h2>Chez les autres</h2><p class="s">Seulement ceux qui partagent. Pas de classement ici.</p>${fr.map(x=>{const[a,b]=status(x.kcal,x.goal);return`<div style="--c:var(--${b});--w:${Math.min(100,x.kcal/x.goal.k*100)}%;margin-top:14px"><div class="sp"><span>${esc(x.n)}</span><span><b style="color:var(--c)">${a}</b> <span class="s">${nb(x.kcal)} / ${nb(x.goal.k)}</span></span></div><span class="bar"><i></i></span></div>`}).join("")}</section>`:""}`},
poids(){
  const l=S.me.w.at(-1),fr=S.fr.filter(f=>f.w?.length);
  return`<section class="card">${l?`<p class="s" id="wl">Dernière pesée</p><p class="big" id="wv">${nb(l.kg,1)} kg</p><p class="s" id="wd"></p><svg class="plot" id="plot" role="img" aria-label="Évolution du poids"></svg>${seg("span",[[30,"1 mois"],[90,"3 mois"],[365,"1 an"]],span)}<p class="s" style="margin:14px 0 16px">Points : tes pesées. Ligne : moyenne sur 7 jours, plus fiable qu'une pesée seule.</p>`:`<h2>Ta courbe commence ici</h2><p class="s" style="margin:4px 0 16px">Note une première pesée. Toi seul la vois tant que tu ne la partages pas.</p>`}<button class="act" data-a="weigh">Ajouter une pesée</button></section>
  ${l?`<section class="card"><div class="sp"><h2>Dernières pesées</h2><span class="s">${S.share?.w?"Visible par le groupe":"Visible par toi seul"}</span></div><div style="margin-top:8px">${S.me.w.slice(-5).reverse().map(x=>`<div class="row" style="grid-template-columns:1fr auto 44px"><span>${at(x.d).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</span><b>${nb(x.kg,1)} kg</b><button class="x" data-a="unweigh" data-v="${x.d}" aria-label="Supprimer cette pesée">×</button></div>`).join("")}</div></section>`:""}
  ${fr.length?`<section class="card"><h2>Chez les autres</h2><div style="margin-top:8px">${fr.map(f=>{const a=f.w.at(-1),d=a.kg-f.w[0].kg;return`<div class="row" style="grid-template-columns:38px 1fr auto">${ini(f.n,f.c)}<span>${esc(f.n)}<small>${f.w.length>1?`${d>0?"+":d<0?"−":""}${nb(Math.abs(d),1)} kg sur 2 mois`:"Première pesée"}</small></span><b>${nb(a.kg,1)} kg</b></div>`}).join("")}</div></section>`:""}`},
groupe(){
  const tg=(a,k,on,n,d)=>`<button class="row tog" role="switch" aria-checked="${on}" data-a="${a}" data-v="${k}"><span>${n}<small>${d}</small></span><span class="sw"></span></button>`,g=S.grp;
  return`${S.dem.map(d=>`<section class="card"><div class="sp" style="justify-content:start;margin-bottom:16px">${ini(d.n,"violet")}<span><b>${esc(d.n)}</b> veut rejoindre le groupe</span></div><div class="two"><button class="act alt" data-a="no" data-v="${d.id}">Refuser</button><button class="act" data-a="yes" data-v="${d.id}">Accepter</button></div></section>`).join("")}
  ${g?`<section class="card"><h2>${esc(g.nom)}</h2><div style="margin-top:8px"><div class="row" style="grid-template-columns:38px 1fr">${ini(S.me.n,"orange")}<span>${esc(S.me.n)}<small>Toi${g.mine?", créateur du groupe":""}</small></span></div>${S.fr.map(f=>`<div class="row" style="grid-template-columns:38px 1fr">${ini(f.n,f.c)}<span>${esc(f.n)}<small>Partage : ${[f.on&&"pas",f.kcal!=null&&"calories",f.w&&"poids"].filter(Boolean).join(", ")||"rien"}</small></span></div>`).join("")}</div>
  <div class="sp" style="border-top:1px solid var(--rule);padding-top:14px"><div><span class="s">Code d'invitation</span><p class="code">${g.code.slice(0,3)}-${g.code.slice(3)}</p></div><button class="act alt" style="width:auto;padding:0 20px" data-a="copy">Inviter</button></div><p class="s">Le code envoie une demande. ${g.mine?"Personne n'entre sans ton accord.":"Le créateur du groupe l'accepte."}</p></section>`:start()}
  ${S.share?`<section class="card"><h2>Ce que le groupe voit de toi</h2><div style="margin-top:8px">${tg("share","s",S.share.s,"Pas",S.share.s?"Tu es dans le classement des autres":"Tu n'es pas dans le classement des autres")}${tg("share","k",S.share.k,"Calories",S.share.k?"Total du jour et objectif":"Toi seul")}${tg("share","w",S.share.w,"Poids",S.share.w?"Tes pesées":"Toi seul")}</div></section>`:""}
  <section class="card"><h2>Alertes dans l'appli</h2><div style="margin-top:8px">${tg("al","pass",al.pass,"Dépassement","Quand un ami te passe devant")}${tg("al","goal",al.goal,"Objectif atteint","Quand tu finis ta journée")}</div></section>
  <section class="card"><h2>Mes objectifs</h2><p class="s" style="margin:4px 0 14px">${nb(S.me.goal.s)} pas et ${nb(S.me.goal.k)} kcal ${S.me.goal.dir==="min"?"minimum":"maximum"} par jour</p><button class="act alt" data-a="goal">Modifier</button></section>
  <section class="card"><h2>Mon compte</h2><div class="stack" style="margin-top:14px"><button class="act alt" data-a="export">Copier mes données</button><button class="act alt" data-a="out">Se déconnecter</button>${S.share?`<button class="act alt" data-a="leave">Quitter le groupe</button>`:""}<button class="act alt" style="color:var(--over)" data-a="kill">Supprimer mon compte</button></div></section>`}};

function plot(){
  const s=$("#plot");if(!s)return;const W=s.clientWidth,H=220,R=40,B=26,T=10,from=at(back(span)).getTime(),to=at(today()).getTime();
  const all=S.me.w.map(x=>({...x,x:at(x.d).getTime()})),pts=all.filter(p=>p.x>=from).map(p=>{const q=all.filter(o=>o.x<=p.x&&o.x>p.x-7*864e5);return{...p,m:q.reduce((a,o)=>a+o.kg,0)/q.length}});
  if(!W)return;if(!pts.length){s.innerHTML=`<text x="0" y="40">Aucune pesée sur cette période.</text>`;return}
  const v=pts.flatMap(p=>[p.kg,p.m]);let lo=Math.floor(Math.min(...v)),hi=Math.ceil(Math.max(...v));if(hi-lo<2)hi=lo+2;
  const X=t=>6+(t-from)/(to-from)*(W-R-14),Y=k=>T+(hi-k)/(hi-lo)*(H-T-B),step=Math.max(1,Math.ceil((hi-lo)/4));
  let g="";for(let k=lo;k<=hi;k+=step)g+=`<line class="gr" x1="0" x2="${W-R}" y1="${Y(k)}" y2="${Y(k)}"/><text x="${W-R+8}" y="${Y(k)+4}">${k}</text>`;
  s.setAttribute("viewBox",`0 0 ${W} ${H}`);
  s.innerHTML=`${g}<text x="0" y="${H-4}">${new Date(from).toLocaleDateString("fr-FR",span===365?{month:"short",year:"numeric"}:{day:"numeric",month:"short"})}</text><text x="${W-R}" y="${H-4}" text-anchor="end">aujourd'hui</text>${pts.map(p=>`<circle class="pt" cx="${X(p.x)}" cy="${Y(p.kg)}" r="3.500"/>`).join("")}<path class="ln" pathLength="1" d="M${pts.map(p=>`${X(p.x).toFixed(1)} ${Y(p.m).toFixed(1)}`).join("L")}"/><circle id="cur" r="6" fill="var(--orange)" stroke="var(--paper)" stroke-width="3"/>`;
  if(!calm.matches)s.querySelector(".ln").animate([{strokeDasharray:"1",strokeDashoffset:1},{strokeDasharray:"1",strokeDashoffset:0}],{duration:900,easing:"cubic-bezier(.4,.1,.2,1)"});
  const end=pts.at(-1),df=end.m-pts[0].m,put=p=>{$("#cur").setAttribute("cx",X(p.x));$("#cur").setAttribute("cy",Y(p.m));$("#wv").textContent=nb(p.kg,1)+" kg"},rest=()=>{put(end);$("#wl").textContent="Dernière pesée";$("#wd").textContent=pts.length<2?"":`Tendance : ${df>.05?"+":df<-.05?"−":""}${nb(Math.abs(df),1)} kg sur ${{30:"1 mois",90:"3 mois",365:"1 an"}[span]}`};rest();
  s.onpointerdown=s.onpointermove=e=>{const x=e.clientX-s.getBoundingClientRect().left,p=pts.reduce((a,b)=>Math.abs(X(b.x)-x)<Math.abs(X(a.x)-x)?b:a);put(p);$("#wl").textContent=at(p.d).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});$("#wd").textContent=`Moyenne 7 jours : ${nb(p.m,1)} kg`};
  s.onpointerleave=s.onpointerup=s.onpointercancel=rest}
let run=0;
function motion(){ // la piste, l'anneau et les chiffres partent de leur valeur précédente
  const id=++run,jobs=[],D=calm.matches?1:950,ez=t=>1-(1-t)**3,t0=performance.now();
  $$("[data-lane]").forEach(g=>{const p=g.querySelector(".run"),c=g.querySelector("circle"),L=p.getTotalLength(),k="l"+g.dataset.lane,a=was[k]??0,b=+g.dataset.to;jobs.push(t=>{const f=Math.max(.0005,a+(b-a)*t),q=p.getPointAtLength(L*f);was[k]=f;p.setAttribute("stroke-dasharray",`${L*f} ${L}`);c.setAttribute("cx",q.x);c.setAttribute("cy",q.y)})});
  $$("[data-count]").forEach(e=>{const k="c"+tab,a=was[k]??0,b=+e.dataset.count;jobs.push(t=>{const v=Math.round(a+(b-a)*t);was[k]=v;e.textContent=nb(v)})});
  const tick=n=>{if(id!==run)return;const t=Math.min(1,Math.max(0,(n-t0)/D));jobs.forEach(j=>j(ez(t)));if(t<1)requestAnimationFrame(tick)};tick(t0);
  const r=$("#ring");if(r){r.getBoundingClientRect();r.style.strokeDashoffset=r.dataset.to;was.ring=+r.dataset.p}else was.ring=0}
function draw(enter){
  if(!S)return;const app=$("#app"),old=new Map($$("#rank [data-id]").map(e=>[e.dataset.id,e.getBoundingClientRect().top])),foc=document.activeElement?.dataset?.a&&[document.activeElement.dataset.a,document.activeElement.dataset.v];
  if(!$("#nav").childElementCount)$("#nav").innerHTML=Object.entries(TABS).map(([k,[n,d]])=>`<button data-tab="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join("");$("#nav").hidden=false;
  app.classList.toggle("in",!!enter);app.innerHTML=V[tab]();$$(".card",app).forEach((c,i)=>c.style.setProperty("--i",i));
  $("#title").textContent=TABS[tab][0];$("#day").textContent=new Date().toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"});$("#sub").textContent=S.grp?.nom||"";
  $$("#nav button").forEach(b=>{b.dataset.tab===tab?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current");b.toggleAttribute("data-dot",b.dataset.tab==="groupe"&&S.dem.length>0)});
  if(!enter&&!calm.matches)$$("#rank [data-id]").forEach(e=>{const d=(old.get(e.dataset.id)??0)-e.getBoundingClientRect().top;if(old.has(e.dataset.id)&&d)e.animate([{transform:`translateY(${d}px)`},{transform:"none"}],{duration:650,easing:"cubic-bezier(.3,1.25,.45,1)"})});
  if(foc&&!enter)$$("[data-a]",app).find(e=>e.dataset.a===foc[0]&&e.dataset.v===foc[1])?.focus({preventScroll:true});
  motion();plot()}

/* ---------- Connexion ---------- */
let reg=true;
const inp=(id,l,type,ac,more="")=>`<label for="${id}">${l}<input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" ${more}></label>`;
function gate(){
  $("#nav").hidden=true;$("#nav").innerHTML="";$("#title").textContent="Rattrape";$("#day").textContent=$("#sub").textContent="";
  const app=navigator.standalone||matchMedia("(display-mode:standalone)").matches;
  $("#app").innerHTML=`${app?"":`<section class="card"><h2>D'abord, installe-la</h2><p class="s" style="margin-top:4px">Sur iPhone, dans Safari : touche Partager, puis «\u00a0Sur l'écran d'accueil\u00a0». Ouvre ensuite Rattrape depuis son icône et crée ton compte là.</p></section>`}
  <section class="card"><form id="auth" novalidate style="padding:0">${`<div>${seg("reg",[["1","Créer un compte"],["0","Se connecter"]],reg?"1":"0")}</div>`}${reg?inp("pseudo","Pseudo, vu par ton groupe","text","nickname",'maxlength="20"'):""}${inp("email","E-mail","email","username",'inputmode="email" autocapitalize="off"')}${inp("pass","Mot de passe","password",reg?"new-password":"current-password")}<p class="err" id="aerr" role="alert"></p><button class="act">${reg?"Créer mon compte":"Se connecter"}</button>${reg?`<p class="s">Garde le mot de passe dans ton trousseau : il n'y a pas encore de «\u00a0mot de passe oublié\u00a0». Tes données restent privées tant que tu ne les partages pas.</p>`:""}</form></section>`}
function welcome(){if($("#auth"))return;$("#nav").hidden=true;$("#title").textContent="Rattrape";$("#app").innerHTML=`<section class="card"><form id="auth" novalidate style="padding:0"><h2>Choisis ton pseudo</h2>${inp("pseudo","Vu par ton groupe","text","nickname",'maxlength="20"')}<p class="err" id="aerr" role="alert"></p><button class="act">Continuer</button><button type="button" class="link" data-a="out">Se déconnecter</button></form></section>`}
const profile=async p=>{const{error}=await sb.from("profiles").upsert({id:uid,pseudo:p});return error||(await sb.from("goals").upsert({user_id:uid,depuis:today()})).error};
let joining=false;
async function auth(f){
  const err=t=>{$("#aerr").textContent=t},btn=f.querySelector(".act"),ps=$("#pseudo")?.value.trim(),em=$("#email")?.value.trim(),pw=$("#pass")?.value;err("");
  if($("#pseudo")&&!ps)return err("Mets un pseudo.");if($("#email")&&!/^\S+@\S+\.\S+$/.test(em))return err("Mets une adresse e-mail valide.");if($("#pass")&&reg&&pw.length<8)return err("Mets au moins 8 caractères.");if($("#pass")&&!pw)return err("Mets ton mot de passe.");
  btn.disabled=true;joining=true;let e;
  try{if($("#email")){const r=reg?await sb.auth.signUp({email:em,password:pw}):await sb.auth.signInWithPassword({email:em,password:pw});e=r.error;if(!e&&!r.data.session)return err("Compte créé, mais l'e-mail doit être confirmé.");if(!e)uid=r.data.session.user.id}if(!e&&ps)e=await profile(ps)}catch(x){e=x}finally{joining=false;btn.disabled=false}
  if(e)return err(say(e));enter()}
let ch;function enter(){tab="course";for(const k in was)delete was[k];$("#nav").innerHTML="";$("#app").innerHTML=`<p class="s" style="text-align:center;padding:60px 0">Chargement…</p>`;load();if(ch)sb.removeChannel(ch);let w;const soon=()=>{clearTimeout(w);w=setTimeout(load,400)};ch=sb.channel("course");for(const table of["steps_daily","memberships"])ch.on("postgres_changes",{event:"*",schema:"public",table},soon);ch.subscribe()}
sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{ // hors du rappel : la librairie interdit d'y relancer une requête
  if(joining)return;const id=s?.user?.id||null;
  if(!id){if(ev==="INITIAL_SESSION"&&!navigator.onLine&&(S=store.get("rattrape-cache")))return draw(true);uid=S=null;store.set("rattrape-cache",null);store.set("rattrape-code",null);if(ch){sb.removeChannel(ch);ch=null}if(!$("#auth"))gate();return}
  if(id===uid)return;uid=id;const c=store.get("rattrape-cache");enter();if(c?.u===id&&c.day===today()){S=c;draw(true)}},0));

/* ---------- Bandeau, feuilles, actions ---------- */
let tm,undo;function toast(t,s,c="orange",fn){clearTimeout(tm);undo=fn;$("#toast").innerHTML=`${ini(t,c)}<span class="g"><b>${esc(t)}</b>${esc(s)}</span>${fn?`<button class="link" data-a="undo">Annuler</button>`:""}`;$("#toast").classList.add("on");tm=setTimeout(()=>$("#toast").classList.remove("on"),fn?5500:3800)}
let done;function sheet(title,body,fn,ok="Enregistrer"){done=fn;$("#dlg").innerHTML=`<form novalidate><div class="sp"><h2 id="dt" style="font-size:22px">${title}</h2><button type="button" class="link" data-a="close">Fermer</button></div>${body}<p class="err" id="err" role="alert"></p><button class="act">${ok}</button></form>`;$("#dlg").showModal()}
const num=id=>{const v=parseFloat($("#"+id).value.replace(/[\s\u202f\u00a0]/g,"").replace(",","."));return Number.isFinite(v)?v:NaN};
const field=(id,l,v,m="numeric",more="")=>`<label for="${id}">${l}<input id="${id}" inputmode="${m}" autocomplete="off" value="${esc(v)}" ${more}></label>`;
const bad=t=>{$("#err").textContent=t;return false};
const rpc=async(n,a)=>{const{data,error}=await sb.rpc(n,a);if(error)return bad(say(error));await load();return data??true};
function setSteps(n){
  const before=ranking().filter(p=>p.id!=="me"&&p.v>total(S.me)).map(p=>p.id),old=cnt(S.me),d=today();S.me.steps[d]={n,src:"manuel",t:Date.now()};draw();
  send(sb.from("steps_daily").upsert({user_id:uid,jour:d,pas:n,source:"manuel"}),()=>{const p=S.fr.find(p=>before.includes(p.id)&&total(S.me)>total(p));
    if(p)toast(`Tu passes devant ${p.n}`,`${nb(total(S.me)-total(p))} pas d'écart.`);else if(al.goal&&old<S.me.goal.s&&n>=S.me.goal.s)toast(`${nb(n)} pas`,`Objectif atteint. Série : ${streak()} j.`,"ok")})}
const putFood=x=>{S.me.food.push(x);draw();return send(sb.from("calorie_entries").insert({id:x.id,user_id:uid,jour:today(),kcal:x.k,libelle:x.l,heure:new Date(x.t).toISOString()}))};
const cutFood=x=>{S.me.food=S.me.food.filter(f=>f.id!==x.id);draw();return send(sb.from("calorie_entries").delete().eq("id",x.id))};
const addFood=async(k,l)=>{const x={id:crypto.randomUUID(),k,l,t:Date.now()};if(await putFood(x))toast(`+ ${nb(k)} kcal`,l,"orange",()=>cutFood(x))};
const putW=x=>{S.me.w=S.me.w.filter(o=>o.d!==x.d).concat(x).sort((a,b)=>a.d<b.d?-1:1);draw();return send(sb.from("weights").upsert({user_id:uid,jour:x.d,kg:x.kg}))};
// Une appli web n'a pas accès à Santé : c'est l'app Raccourcis de l'iPhone qui lit les pas et les envoie ici.
const RACC="",KEY="sb_publishable_L8mFD5FCpSGd-Um-DF7new_CADupl-t"; // RACC : lien iCloud du raccourci à partager, quand il existe
const code=()=>{const c=store.get("rattrape-code");return c?.u===uid?c.c:null};
const cp=(v,l)=>`<button type="button" class="act alt cp" data-a="cp" data-v="${v}">Copier ${l}</button>`;
const guide=()=>`<ol class="how">${RACC?`<li>${cp("code","mon code")}</li><li><a class="act alt" href="${RACC}">Ajouter le raccourci</a><p>Colle ton code quand il te le demande.</p></li>`
  :`<li>Ouvre l'app <b>Raccourcis</b>, touche <b>+</b> et nomme-le « Rattrape ».</li>
  <li>Ajoute <b>Rechercher des échantillons de l'app Santé</b>. Type : <b>Pas</b>. Ajoute le filtre <b>Date de début</b> est <b>aujourd'hui</b>.<p>Avec une Apple Watch, ajoute aussi le filtre <b>Source</b> est ta montre. Sinon les pas comptent double.</p></li>
  <li>Ajoute <b>Calculer les statistiques</b> et choisis <b>Somme</b>.</li>
  <li>Ajoute <b>Obtenir le contenu de l'URL</b> et colle l'adresse.${cp("url","l'adresse")}</li>
  <li>Dans cette action, touche la flèche. Méthode : <b>POST</b>. Dans <b>En-têtes</b>, ajoute <b>apikey</b> et colle la clé.${cp("key","la clé")}</li>
  <li>Corps : <b>JSON</b>, avec deux champs <b>Texte</b> : <b>jeton</b>, où tu colles ton code, et <b>pas</b>, où tu mets la variable <b>Statistiques</b>.${cp("code","mon code")}</li>`}
  <li>Lance le raccourci une fois et autorise tout ce qu'il demande. La ligne du bas doit passer à « Ça marche ».</li>
  <li>Dans Raccourcis, onglet <b>Automatisation</b>, crée une automatisation <b>App</b>. Choisis <b>WhatsApp</b>, <b>Est ouverte</b>, <b>Exécuter immédiatement</b>, puis le raccourci Rattrape.<p>Santé est illisible quand l'iPhone est verrouillé. C'est pour ça qu'on passe par une app que tu ouvres souvent.</p></li></ol>`;
const heard=()=>{const e=$("#heard");if(e){e.textContent=S?.auto?`Ça marche : ${nb(cnt(S.me))} pas aujourd'hui, reçu ${ago(S.auto)}.`:"En attente du premier envoi…";e.style.color=S?.auto?"var(--ok)":""}};
setInterval(()=>{if($("#dlg").open&&$("#heard")&&!document.hidden)load().then(heard)},4e3);
const A={
  async auto(){const old=S.auto!=null&&!code();
    sheet("Pas automatiques",`<p class="s">Une fois réglé, tes pas partent de Santé vers Rattrape tout seuls. Sur iPhone seulement, compte cinq minutes.</p><div id="how">${old?`<p>Un raccourci est déjà relié à ton compte. Un nouveau code l'arrêtera.</p><button type="button" class="act alt" data-a="fresh">Créer un nouveau code</button>`:code()?guide():`<p class="s">Préparation de ton code…</p>`}</div><p class="s" id="heard" role="status"></p>`,()=>{location.href="shortcuts://";return false},"Ouvrir Raccourcis");
    heard();if(!old&&!code())await A.fresh()},
  async fresh(){const{data,error}=await sb.rpc("creer_jeton");if(!$("#how"))return;if(error)return bad(say(error));store.set("rattrape-code",{u:uid,c:data});S.auto=0;$("#how").innerHTML=guide();heard()},
  async cp(v){const b=$(`.cp[data-v=${v}]`),l=b.textContent;try{await navigator.clipboard.writeText({url:URL_+"/rest/v1/rpc/envoyer_pas",key:KEY,code:code()}[v]);b.textContent="Copié"}catch{b.textContent="Copie impossible"}setTimeout(()=>b.textContent=l,1800)},
  mode:v=>{mode=v;draw()},span:v=>{span=+v;draw()},close:()=>$("#dlg").close(),undo:()=>{$("#toast").classList.remove("on");undo?.();undo=null},retry:()=>load(),reg:v=>{reg=v==="1";const e=$("#email").value;gate();$("#email").value=e},
  goal(){const g=S.me.goal;let dir=g.dir;const sg=()=>`<div id="dir">${seg("dir",[["max","Maximum"],["min","Minimum"]],dir)}</div>`;A.dir=v=>{dir=v;$("#dir").outerHTML=sg()};
    sheet("Mes objectifs",field("gs","Pas par jour",g.s)+field("gk","Calories par jour",g.k)+sg()+`<p class="s">Maximum pour ne pas dépasser, minimum pour une prise de masse.</p>`,()=>{const s=num("gs"),k=num("gk");if(!(s>=500&&s<=100000))return bad("Mets un nombre de pas entre 500 et 100 000.");if(!(k>=1000&&k<=8000))return bad("Mets un objectif entre 1 000 et 8 000 kcal.");S.me.goal={s:Math.round(s),k:Math.round(k),dir};draw();send(sb.from("goals").upsert({user_id:uid,depuis:today(),pas:S.me.goal.s,kcal:S.me.goal.k,sens:dir}))})},
  steps(){sheet("Mes pas aujourd'hui",field("st","Total affiché dans Santé",cnt(S.me)||"")+`<div class="three">${[1000,2500,5000].map(n=>`<button type="button" class="act alt" data-a="plus" data-v="${n}">+ ${nb(n)}</button>`).join("")}</div>`,()=>{const n=num("st");if(!(n>=0&&n<=100000))return bad("Mets un nombre entre 0 et 100 000.");setSteps(Math.round(n))});$("#st").select()},
  plus:v=>{$("#st").value=(num("st")||0)+ +v},add:v=>addFood(+v,"Ajout rapide"),
  meal:()=>sheet("Ajouter un repas",field("mk","Calories","")+field("ml","Nom (facultatif)","","text",'maxlength="40"'),()=>{const k=num("mk");if(!(k>=1&&k<=5000))return bad("Mets un nombre entre 1 et 5 000.");addFood(Math.round(k),$("#ml").value.trim()||"Repas")}),
  async del(v){const x=S.me.food.find(f=>f.id===v);if(x&&await cutFood(x))toast("Supprimé",`${x.l}, ${nb(x.k)} kcal`,"orange",()=>putFood(x))},
  weigh:()=>sheet("Ma pesée",field("wk","Poids du jour en kg","","decimal"),()=>{const k=num("wk");if(!(k>=30&&k<=300))return bad("Mets un poids entre 30 et 300 kg.");putW({d:today(),kg:Math.round(k*10)/10})}),
  async unweigh(v){const x=S.me.w.find(o=>o.d===v);S.me.w=S.me.w.filter(o=>o!==x);draw();if(await send(sb.from("weights").delete().eq("user_id",uid).eq("jour",v)))toast("Pesée supprimée",`${nb(x.kg,1)} kg`,"orange",()=>putW(x))},
  share(v){S.share[v]=!S.share[v];flip("share",v,S.share[v]);send(sb.from("memberships").update({partage_pas:S.share.s,partage_kcal:S.share.k,partage_poids:S.share.w}).eq("user_id",uid))},
  al(v){al[v]=!al[v];store.set("rattrape-alertes",al);flip("al",v,al[v])},
  make:()=>sheet("Créer un groupe",field("gn","Nom du groupe","","text",'maxlength="30"'),async()=>{const n=$("#gn").value.trim();if(!n)return bad("Mets un nom.");if(await rpc("creer_groupe",{nom:n})===false)return false;tab="groupe";draw(true)},"Créer"),
  join:()=>sheet("Rejoindre un groupe",field("gc","Code reçu","","text",'autocapitalize="characters" maxlength="9" placeholder="ABC-123"'),async()=>{const c=$("#gc").value.trim();if(c.length<6)return bad("Le code fait 6 caractères.");if(await rpc("rejoindre_groupe",{code:c})===false)return false;toast("Demande envoyée","Le créateur du groupe doit t'accepter.")},"Envoyer ma demande"),
  async yes(v){const d=S.dem.find(x=>x.id===v);if(await send(sb.rpc("repondre_demande",{membre:v,accepter:true}))){await load();toast(`${d.n} est dans le groupe`,"Il apparaît quand il partage ses pas.","violet")}},
  async no(v){const d=S.dem.find(x=>x.id===v);if(await send(sb.rpc("repondre_demande",{membre:v,accepter:false}))){await load();toast("Demande refusée",`${d.n} ne voit rien de toi.`,"violet")}},
  async copy(){const c=S.grp.code.slice(0,3)+"-"+S.grp.code.slice(3),text=`Rejoins «\u00a0${S.grp.nom}\u00a0» sur Rattrape avec le code ${c} : ${location.origin+location.pathname}`;try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toast("Invitation copiée","Colle-la dans votre groupe.")}}catch(e){if(e.name!=="AbortError")toast("Copie impossible","Note le code : "+c)}},
  async export(){ // Safari veut que la copie démarre pendant l'appui : on lui donne une promesse
    const p=Promise.all(["profiles","goals","steps_daily","calorie_entries","weights"].map(async t=>[t,(await sb.from(t).select("*").eq(t==="profiles"?"id":"user_id",uid)).data])).then(r=>new Blob([JSON.stringify(Object.fromEntries(r),null,1)],{type:"text/plain"}));
    try{await navigator.clipboard.write([new ClipboardItem({"text/plain":p})]);toast("Données copiées","Colle-les dans une note pour les garder.","ok")}catch{toast("Copie impossible","Réessaie avec du réseau.","over")}},
  out:async()=>{await sb.auth.signOut({scope:"local"})},
  leave:()=>sheet("Quitter le groupe ?",`<p>Le groupe ne verra plus rien de toi. ${S.grp?.mine?"Le groupe passe au membre suivant, ou disparaît s'il est vide.":"Il faudra un nouveau code pour revenir."}</p>`,async()=>await rpc("quitter_groupe")!==false,"Quitter le groupe"),
  kill:()=>sheet("Supprimer ton compte ?",`<p>Tes pas, calories, pesées et ton compte seront effacés pour toujours. Personne ne pourra les récupérer.</p>`,async()=>{const{error}=await sb.rpc("supprimer_compte");if(error)return bad(say(error));await sb.auth.signOut({scope:"local"})},"Supprimer définitivement")};
function flip(a,v,on){const e=$$(`[data-a=${a}]`).find(x=>x.dataset.v===v);if(e?.hasAttribute("aria-checked")){e.setAttribute("aria-checked",on);setTimeout(()=>{if(tab==="groupe"){const y=scrollY;draw();scrollTo(0,y)}},380)}else draw()}
document.addEventListener("click",e=>{if(e.target===$("#dlg"))return $("#dlg").close();const b=e.target.closest("[data-a],[data-tab]");if(!b)return;if(b.dataset.tab){if(b.dataset.tab===tab)return scrollTo({top:0,behavior:"smooth"});tab=b.dataset.tab;for(const k in was)if(k[0]!=="c")delete was[k];delete was["c"+tab];draw(true);scrollTo(0,0)}else A[b.dataset.a]?.(b.dataset.v)});
document.addEventListener("submit",async e=>{e.preventDefault();if(e.target.id==="auth")return auth(e.target);const b=e.target.querySelector(".act:not([type=button])"),f=done;$("#err").textContent="";b.disabled=true;const r=await f?.();b.disabled=false;if(r!==false&&done===f)$("#dlg").close()});
let rw=innerWidth;addEventListener("resize",()=>{if(innerWidth!==rw){rw=innerWidth;if(S)plot()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});addEventListener("online",load);
setInterval(()=>{if(!document.hidden&&!$("#dlg").open)load()},3e4);
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
