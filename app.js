"use strict";
const $=id=>document.getElementById(id);
const names=["Fanny","Axel"];
const catalog={de:window.GERMAN,ar:window.ARABIC,ru:window.CYRILLIC||[]};
const scenes={de:window.DE_SCENES,ar:window.AR_SCENES,ru:[]};
const labels={de:"Allemand",ar:"Arabe syrien",ru:"Cyrillique"};
const locale={de:"de-DE",ar:"ar-SY",ru:"ru-RU"};
const storeKey="language-duo-v1";
const fresh=()=>({lang:"de",session:null,paused:{de:null,ar:null,ru:null},routeDone:{de:{},ar:{},ru:{}},stats:{Fanny:{},Axel:{}},sessions:0,voices:{}});
let state=fresh(), storageOK=true, recording=null, audioURL=null, voiceMap={};
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&saved.stats&&saved.stats.Fanny&&saved.stats.Axel){state={...fresh(),...saved};if(!catalog[state.lang])state.lang="de";state.paused={...fresh().paused,...saved.paused};state.routeDone={...fresh().routeDone,...saved.routeDone};if(saved.session&&catalog[saved.session.lang])state.paused[saved.session.lang]=saved.session;state.session=state.paused[state.lang]||null;voiceMap=state.voices||{};}}catch(e){storageOK=false;}
function save(){state.paused[state.lang]=state.session&&state.session.lang===state.lang?state.session:null;state.voices=voiceMap;try{localStorage.setItem(storeKey,JSON.stringify(state));}catch(e){storageOK=false;}}
function selectLanguage(lang){if(lang===state.lang)return;stopAudio();clearRecording();save();state.lang=lang;state.session=state.paused[lang]||null;save();renderHome();}
const parse=s=>s.split("\n").filter(Boolean).map(line=>{const [text,fr,hint="",audio=""]=line.split("|");const display=text.replace(/⏎/g,"\n");return{text:display,fr,hint,audio:audio||display};});
const all={};
for(const lang of Object.keys(catalog))catalog[lang].forEach((group,g)=>parse(group[2]).forEach((x,i)=>{const key=lang+":"+g+":"+i;all[key]={...x,key,lang,group:g};}));
// Stable lesson IDs keep old scores and guided progress across updates.
const PLAN={
 de:[0,8,7,17,3,"s0",11,"s8",10,"s7",18,21,1,"s1",9,"s6",19,4,"s3",16,2,"s2",14,5,12,"s5",6,"s4",15,"s10",13,"s9",20],
 ar:[0,7,1,6,"s0",2,"s1",4,3,9,"s2","s6",5,10,"s3",8,11,"s5",12,"s4","s7"],
 ru:[0,1,2,3,"alphabet",9,4,5,6,7,8]
};
const MODE={study:"Découvrir et répéter",quiz:"Comprendre à l’oreille",speak:"Parler sans aide",read:"Lire à voix haute",visual:"Reconnaître",scene:"Jeu de rôle"};
function seedOf(s){let h=2166136261;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function shuffle(list,seed){const a=[...list];let n=seed||1;for(let i=a.length-1;i>0;i--){n^=n<<13;n^=n>>>17;n^=n<<5;const j=(n>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function groupKeys(lang,g){return Object.keys(all).filter(k=>all[k].lang===lang&&all[k].group===g);}
function buildRoute(lang){
 const result=[], used=new Set();
 const add=(g,mode,ids,id,chapter,part,parts)=>result.push({lang,group:g,mode,ids,id,chapter,part,parts});
 for(const step of PLAN[lang]){
  if(step==="alphabet"){
   const keys=shuffle(Object.keys(all).filter(k=>all[k].lang==="ru"&&all[k].group<4),seedOf("alphabet-v1"));
   const count=Math.ceil(keys.length/6);
   for(let b=0;b<count;b++)add(-1,"visual",keys.slice(b*6,b*6+6),"alphabet-"+b,"Test des 33 lettres",b+1,count);
   continue;
  }
  if(typeof step==="string"&&step.startsWith("s")){
   const g=Number(step.slice(1));if(!scenes[lang][g])continue;
   add(g,"scene",[],"scene-"+g,scenes[lang][g][0],1,1);continue;
  }
  const g=step;if(!catalog[lang][g]||used.has(g))continue;used.add(g);
  const title=catalog[lang][g][0], keys=groupKeys(lang,g), count=Math.ceil(keys.length/6);
  const modes=lang==="ru"?(g<4?["study","visual"]:g===9?["read"]:["read","visual"]):lang==="de"&&/^(Lecture |Prononciation)/.test(title)?["read"]:["study","quiz","speak"];
  for(let b=0;b<count;b++){const batch=keys.slice(b*6,b*6+6);for(const mode of modes){const id="g"+g+"-b"+b+"-"+mode;const ids=mode==="quiz"||mode==="visual"?shuffle(batch,seedOf(lang+id)):batch;add(g,mode,ids,id,title,b+1,count);}}
 }
 return result;
}
const ROUTES=Object.fromEntries(Object.keys(catalog).map(l=>[l,buildRoute(l)]));
function nextStage(lang){return ROUTES[lang].find(s=>!state.routeDone[lang]?.[s.id])||null;}
function stageCount(lang){return ROUTES[lang].filter(s=>state.routeDone[lang]?.[s.id]).length;}
function stageLabel(s){return MODE[s.mode]||s.mode;}
function launchStage(stage){if(!stage)return;stopAudio();clearRecording();state.lang=stage.lang;state.session={lang:stage.lang,mode:stage.mode,group:stage.group,ids:[...stage.ids],step:0,answer:null,reveal:false,orderVersion:2,pathId:stage.id};save();renderSession();}
function continuePath(){if(state.session){renderSession();return;}const stage=nextStage(state.lang);if(stage)launchStage(stage);else if(weakKeys(state.lang).length)newSession(state.lang==="ru"?"read-review":"review",0);}
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,fn,cls=""){const b=node("button",text,cls);b.type="button";b.onclick=fn;return b;}
function put(parent,...children){parent.append(...children);return parent;}
function stopAudio(){if("speechSynthesis" in window)window.speechSynthesis.cancel();}
function notice(msg){$("notice").textContent=msg;}
function voiceList(lang){if(!("speechSynthesis" in window))return[];return speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith(lang));}
function preferredVoice(lang){const vs=voiceList(lang);return vs.find(v=>v.name===voiceMap[lang])||vs.find(v=>v.lang.toLowerCase()===locale[lang].toLowerCase())||vs[0];}
function speak(text,lang,slow=false){
 if(!("speechSynthesis" in window)){notice("La synthèse vocale n’est pas disponible dans ce navigateur.");return;}
 const voices=speechSynthesis.getVoices(),v=preferredVoice(lang);
 if(voices.length&&!v&&lang!=="ar"){notice("Aucune voix "+labels[lang]+" disponible. Ajoute une voix dans les réglages de ton téléphone.");return;}
 stopAudio();const u=new SpeechSynthesisUtterance(text);u.lang=v?v.lang:(lang==="ar"?"ar":locale[lang]);if(v)u.voice=v;u.rate=slow?0.68:0.94;
 notice(lang==="ar"&&(!v||v.lang.toLowerCase()!=="ar-sy")?"Voix arabe de secours : elle peut prononcer en arabe standard, pas en syrien.":"Écoute, puis répète à voix haute.");
 u.onerror=()=>notice("Lecture audio impossible. Vérifie les voix de ton appareil et réessaie.");
 speechSynthesis.speak(u);
}
function audioButtons(text,lang){return put(node("div",undefined,"audio-row"),btn("🔊 Écouter",()=>speak(text,lang),"primary"),btn("🐢 Lentement",()=>speak(text,lang,true)));}
function clearRecording(){if(recording&&recording.state!=="inactive")recording.stop();recording=null;if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null;}}
function micBox(text,lang){
 const box=node("div",undefined,"micro"),status=node("p","","small"),play=node("audio");play.controls=true;play.hidden=true;
 const rec=btn("🎙️ S'enregistrer",async()=>{
  if(recording&&recording.state!=="inactive"){recording.stop();return;}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent="Enregistrement indisponible ici. Essaie un navigateur récent en HTTPS.";return;}
  try{stopAudio();const stream=await navigator.mediaDevices.getUserMedia({audio:true});const chunks=[];const m=new MediaRecorder(stream);recording=m;m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};m.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(recording===m)recording=null;if(!box.isConnected)return;if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(new Blob(chunks,{type:m.mimeType||"audio/webm"}));play.src=audioURL;play.hidden=false;rec.textContent="🎙️ S'enregistrer";status.textContent="Réécoute-toi et compare avec le modèle."};m.onerror=()=>{stream.getTracks().forEach(t=>t.stop());status.textContent="L’enregistrement a échoué.";rec.textContent="🎙️ S'enregistrer";};m.start();rec.textContent="⏹ Arrêter";status.textContent="Parle maintenant."; }catch(e){status.textContent="Accès au micro refusé ou indisponible.";}
 });
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 put(box,rec);
 if(SR){box.append(btn("🎤 Vérifier les mots",()=>{
  stopAudio();if(recording&&recording.state!=="inactive")recording.stop();
  try{const r=new SR();r.lang=locale[lang];r.interimResults=false;r.maxAlternatives=1;r.onresult=e=>{status.textContent="Le navigateur a compris : « "+e.results[0][0].transcript+" ». Compare avec le modèle : « "+text+" ». Ce n'est pas une note de prononciation.";};r.onerror=e=>status.textContent="Reconnaissance indisponible ("+e.error+"). L'enregistrement reste possible.";r.onstart=()=>status.textContent="Parle maintenant. La reconnaissance peut être traitée en ligne par ton navigateur.";r.start();}catch(e){status.textContent="Impossible de lancer la reconnaissance vocale.";}
 }));}
 put(box,status,play);return box;
}
function itemView(x,lang){
 const box=node("div",undefined,"model");
 const target=node("p",lang==="ar"?x.hint||x.text:x.text,"target");target.lang=locale[lang];box.append(target);
 if(lang==="ar"){const d=node("details");d.append(node("summary","Afficher l'écriture arabe"),node("p",x.text,"arabic"));box.append(d);}
 if(x.hint&&lang!=="ar")box.append(node("p",x.hint,"tip"));if(lang==="ru"&&x.audio!==x.text)box.append(node("p","Audio : exemple en contexte ("+x.audio+")","small"));
 box.append(audioButtons(x.audio||x.text,lang));return box;
}
function statsFor(person,key){return state.stats[person][key]||{seen:0,correct:0,wrong:0,needs:false};}
function mark(person,key,kind){const x=statsFor(person,key);x.seen++;if(kind==="correct"){x.correct++;x.needs=false;}if(kind==="wrong"){x.wrong++;x.needs=true;}if(kind==="easy")x.needs=false;if(kind==="hard")x.needs=true;state.stats[person][key]=x;save();}
function weakKeys(lang){return Object.keys(all).filter(k=>all[k].lang===lang&&names.some(p=>statsFor(p,k).needs));}
function totalSeen(lang,person){return Object.keys(all).filter(k=>all[k].lang===lang&&statsFor(person,k).seen>0).length;}
function newSession(mode,group){
 const lang=state.lang;
 if(state.session&&!window.confirm("Une session est en cours. Commencer une nouvelle session ? Les progrès déjà enregistrés seront conservés."))return;
 let ids=(mode==="review"||mode==="read-review")?weakKeys(lang):Object.keys(all).filter(k=>all[k].lang===lang&&(group===-1?all[k].group<4:all[k].group===group));
 if(mode!=="scene"&&!ids.length){notice("Aucune expression à réviser pour le moment.");return;}
 if(mode==="visual"||mode==="quiz")ids=shuffle(ids,seedOf(lang+mode+group+Date.now()));state.session={lang,mode,group,ids,step:0,answer:null,reveal:false,orderVersion:2};save();renderSession();
}
function home(){stopAudio();clearRecording();renderHome();}
function showView(title){$("title").textContent=title;$("app").replaceChildren();notice("");$("back").hidden=title==="LANGUAGE.";}
function renderHome(){
 showView("LANGUAGE.");const app=$("app"),lang=state.lang,groups=catalog[lang],total=Object.values(all).filter(x=>x.lang===lang).length,route=ROUTES[lang],done=stageCount(lang),next=nextStage(lang);
 const hero=node("section",undefined,"hero");hero.append(node("div","FANNY + AXEL · V3","eyebrow"),node("h2","Deux voix. Une aventure."),node("p","Choisissez une langue, puis laissez-vous guider."));
 const tabs=node("div",undefined,"tabs");for(const l of ["de","ar","ru"]){const b=btn(l==="de"?"🇩🇪 Allemand":l==="ar"?"🇸🇾 Arabe syrien":"🔤 Cyrillique",()=>selectLanguage(l),l===lang?"selected":"");b.setAttribute("aria-pressed",String(l===lang));tabs.append(b);}hero.append(tabs);app.append(hero);
 const panel=node("section",undefined,"panel next-stage");panel.append(node("div","VOTRE PARCOURS","route-label"));
 const bar=node("progress");bar.max=Math.max(route.length,1);bar.value=done;panel.append(bar,node("p",done+" / "+route.length+" étapes terminées","small"));
 if(!route.length){panel.append(node("h2","Contenu indisponible"),node("p","Reconnectez-vous et actualisez la page pour charger la dernière version."));}
 else if(state.session){const s=state.session,stage=route.find(x=>x.id===s.pathId),title=stage?.chapter||(s.mode==="scene"?scenes[lang][s.group]?.[0]:groups[s.group]?.[0])||"Révision";panel.append(node("h2",title),node("p",(stage?stageLabel(stage):"Session en cours")+(stage&&stage.parts>1?" · partie "+stage.part+"/"+stage.parts:""),"route-sub"),btn("▶ Reprendre ensemble",continuePath,"primary wide"));}
 else if(next){panel.append(node("h2",next.chapter),node("p",stageLabel(next)+(next.parts>1?" · partie "+next.part+"/"+next.parts:""),"route-sub"),node("p",next.mode==="scene"?"Dialogue à jouer puis inversion des rôles.":"Une courte étape à deux, chacun son tour.","small"),btn(done?"▶ Continuer ensemble":"▶ Commencer le parcours",continuePath,"primary wide"));}
 else{panel.append(node("h2","Parcours terminé !"),node("p","Bravo à vous deux. Vous pouvez réviser vos difficultés ou pratiquer librement."));if(weakKeys(lang).length)panel.append(btn("↻ Réviser ensemble",continuePath,"primary wide"));}
 app.append(panel);
 if(lang==="ru")app.append(node("p","Cyrillique russe : lettres → syllabes → mots → menus. Les accents sont révélés lors de la correction.","small"));
 const progress=node("details",undefined,"panel");progress.append(node("summary","Votre progression détaillée"));
 for(const p of names){const n=totalSeen(lang,p);const line=node("div",undefined,"progressline");const pr=node("progress");pr.max=Math.max(total,1);pr.value=n;line.append(node("strong",p),pr,node("span",n+"/"+total,"small"));progress.append(line);}
 progress.append(node("p",weakKeys(lang).length+" éléments à revoir · "+state.sessions+" sessions terminées (toutes langues)","small"));
 if(weakKeys(lang).length)progress.append(btn("↻ Réviser les difficultés",()=>newSession(lang==="ru"?"read-review":"review",0),"wide"));
 app.append(progress);
 const overview=node("details",undefined,"panel");overview.append(node("summary","Voir l’ordre du parcours"));
 const chapters=[];for(const s of route){const last=chapters[chapters.length-1];if(last&&last.title===s.chapter)last.stages.push(s);else chapters.push({title:s.chapter,stages:[s]});}
 chapters.forEach((ch,i)=>{const count=ch.stages.filter(s=>state.routeDone[lang]?.[s.id]).length;const line=node("div",undefined,"route-line");line.append(node("span",count===ch.stages.length?"✓":String(i+1),"route-num"),node("span",ch.title),node("span",count+"/"+ch.stages.length,"small"));overview.append(line);});app.append(overview);
 const library=node("details",undefined,"panel");library.append(node("summary","Accès libre aux leçons (facultatif)"),node("p","Le parcours guidé est recommandé. Cet accès permet seulement de retrouver ou retravailler un thème précis.","small"));
 if(lang==="ru")library.append(btn("Test complet des 33 lettres",()=>newSession("visual",-1),"wide"));
 for(let i=0;i<groups.length;i++){
  const [title,icon,body]=groups[i],n=parse(body).length;
  const card=node("section",undefined,"lesson free-lesson");card.append(node("h3",icon+" "+title),node("p",n+" entrées","small"));
  const buttons=node("div",undefined,"actions");if(lang==="ru"){buttons.append(btn(i<4?"Découvrir":"Lire à voix haute",()=>newSession(i<4?"study":"read",i),"primary"));if(i!==9)buttons.append(btn("Reconnaître",()=>newSession("visual",i)));}else if(lang==="de"&&/^(Lecture |Prononciation)/.test(title)){buttons.append(btn("Lire à voix haute",()=>newSession("read",i),"primary"),btn("Écouter & répéter",()=>newSession("study",i)));}else{buttons.append(btn("Écouter",()=>newSession("study",i),"primary"),btn("Comprendre",()=>newSession("quiz",i)),btn("Parler",()=>newSession("speak",i)));}card.append(buttons);library.append(card);
 }
 if(scenes[lang].length)library.append(node("h3","Jeux de rôle"));scenes[lang].forEach((g,i)=>library.append(btn(g[0],()=>newSession("scene",i),"wide")));app.append(library);
 const settings=node("details",undefined,"panel");settings.append(node("summary","Audio et sauvegarde"),node("p","Les trois parcours et les progrès sont conservés séparément sur cet appareil, dans ce navigateur. Sans compte et sans synchronisation. Ne supprimez pas les données du site.","small"),node("p",storageOK?"Sauvegarde locale disponible.":"Attention : sauvegarde locale indisponible.","small"));
 for(const l of ["de","ar","ru"]){const sel=node("select");sel.setAttribute("aria-label","Voix "+labels[l]);const vs=voiceList(l);sel.append(new Option("Automatique", ""));vs.forEach(v=>sel.append(new Option(v.name+" ("+v.lang+")",v.name)));sel.value=voiceMap[l]||"";sel.onchange=()=>{voiceMap[l]=sel.value;save();};settings.append(node("label","Voix "+labels[l]),sel,btn("Tester "+labels[l],()=>speak(l==="de"?"Hallo, schön, dass ihr da seid!":l==="ru"?"Здравствуйте! Чай и кофе.":"مرحبا، أهلا وسهلا",l)));}settings.append(node("p","L'audio arabe est une synthèse vocale : même une voix ar-SY peut ne pas restituer exactement le parler de Damas. Les aides phonétiques sont des approximations.","small"));app.append(settings);
}
function advance(){
 const s=state.session;if(!s)return;stopAudio();clearRecording();s.step++;s.answer=null;s.reveal=false;save();renderSession();if(window.scrollTo)window.scrollTo(0,0);
}
function finish(){const s=state.session;if(!s)return;stopAudio();clearRecording();if(s.pathId)state.routeDone[s.lang][s.pathId]=true;state.sessions++;state.session=null;save();showView("Bravo à vous deux !");const app=$("app"),next=nextStage(state.lang);const panel=node("section",undefined,"panel");panel.append(node("h2","Étape terminée !"),node("p","Vos progrès sont enregistrés sur cet appareil."));if(next){panel.append(node("p","À suivre : "+next.chapter+" · "+stageLabel(next),"route-sub"),btn("Étape suivante →",()=>launchStage(next),"primary wide"));}else panel.append(node("p","Vous avez terminé le parcours guidé."));panel.append(btn("Faire une pause",home,"wide ghost"));app.append(panel);}
function promptHeader(app,person,step,total,title,subtitle){
 const bar=node("progress");bar.max=total;bar.value=step;app.append(bar,node("p",(step+1)+" / "+total+" · "+title,"small"),node("div","À "+person+" de jouer","turn "+(person==="Axel"?"axel":"fanny")));if(subtitle)app.append(node("p",subtitle,"small"));
}
function choices(x,s){const pool=s.ids.map(k=>all[k]).filter(y=>y&&y.fr!==x.fr);if(new Set(pool.map(y=>y.fr)).size<3)pool.push(...Object.values(all).filter(y=>y.lang===x.lang&&y.fr!==x.fr&&(x.lang!=="ru"||(x.group<4)===(y.group<4))));const seed=seedOf((s.pathId||s.mode)+":"+x.key+":"+s.step);const distractors=shuffle([...new Set(pool.map(y=>y.fr))],seed).slice(0,3);return shuffle([x.fr,...distractors],seed^0x9e3779b9);}
function renderSession(){
 const s=state.session;if(!s||!catalog[s.lang]){home();return;}
 const lang=s.lang,app=$("app");showView(labels[lang]);if(s.pathId){const stage=ROUTES[lang].find(x=>x.id===s.pathId);if(stage)app.append(node("p","PARCOURS · "+stageLabel(stage)+(stage.parts>1?" · partie "+stage.part+"/"+stage.parts:""),"route-label"));}
 if(s.mode==="scene"){renderScene(s,app);return;}
 const total=s.ids.length*2;if(s.step>=total){finish();return;}
 const offset=s.orderVersion===2&&s.step%2===1&&s.ids.length>1?Math.ceil(s.ids.length/2):0;const x=all[s.ids[(Math.floor(s.step/2)+offset)%s.ids.length]];if(!x){state.session=null;save();home();return;}
 const person=names[s.step%2];promptHeader(app,person,s.step,total,(s.mode==="review"||s.mode==="read-review")?"Révision":catalog[lang][x.group][0],s.mode==="read"||s.mode==="read-review"?"Lis d’abord sans aide. Ton partenaire écoute, puis comparez avec le modèle.":s.mode==="visual"?"Observe et choisis la bonne réponse.":s.mode==="quiz"?"Écoute et choisis le sens.":s.mode==="speak"?"Dis la phrase dans la langue cible avant de révéler le modèle.":"Écoute le modèle, répète, puis évalue ton aisance.");
 const card=node("section",undefined,"panel task");app.append(card);
 if(s.mode==="quiz"||s.mode==="visual"){
  if(s.mode==="visual"){card.append(node("h2",x.group<4&&lang==="ru"?"Quel est le son ou le rôle de cette lettre ?":"Que signifie ce mot ?"));const target=node("p",lang==="ru"&&x.group>=4?x.text.normalize("NFD").replace(/\u0301/g,"").normalize("NFC"):x.text,"target");target.lang=locale[lang];card.append(target);}else card.append(node("h2","Qu’est-ce que tu entends ?"),audioButtons(x.audio||x.text,lang));const opts=node("div",undefined,"options");
  for(const a of choices(x,s)){const b=btn(a,()=>{if(s.answer!==null)return;s.answer=a;mark(person,x.key,a===x.fr?"correct":"wrong");renderSession();},s.answer!==null?(a===x.fr?"correct":a===s.answer?"incorrect":""):"");b.disabled=s.answer!==null;opts.append(b);}card.append(opts);
  if(s.answer!==null){card.append(node("p",s.answer===x.fr?"Bien joué !":"À revoir : "+x.fr,"tip"),itemView(x,lang),btn("Suivant →",advance,"primary wide"));}
 }else if(s.mode==="read"||s.mode==="read-review"){
  const target=node("p",x.text,"target");target.lang=locale[lang];if(lang==="ru"&&x.group>=4&&!s.reveal)target.textContent=x.text.normalize("NFD").replace(/\u0301/g,"").normalize("NFC");card.append(target);
  if(!s.reveal){card.append(btn("Vérifier avec le modèle audio",()=>{s.reveal=true;save();renderSession();},"primary wide"));}
  else{card.append(node("p",x.fr,"translation"));if(x.hint)card.append(node("p",x.hint,"tip"));if(x.audio!==x.text)card.append(node("p","Audio : exemple en contexte ("+x.audio+")","small"));card.append(audioButtons(x.audio||x.text,lang),micBox(x.audio||x.text,lang));const row=node("div",undefined,"actions");row.append(btn("À revoir",()=>{mark(person,x.key,"hard");advance();}),btn("Je suis à l’aise →",()=>{mark(person,x.key,"easy");advance();},"primary"));card.append(row);}
 }else{
  card.append(node("p",x.fr,"translation"));
  if(s.mode==="study"||s.reveal){card.append(itemView(x,lang),micBox(x.audio||x.text,lang));const row=node("div",undefined,"actions");row.append(btn("À revoir",()=>{mark(person,x.key,"hard");advance();}),btn("Je suis à l'aise →",()=>{mark(person,x.key,"easy");advance();},"primary"));card.append(row);}
  else card.append(btn("Afficher et écouter le modèle",()=>{s.reveal=true;save();renderSession();},"primary wide"));
 }
 app.append(btn("Pause · reprendre plus tard",home,"wide ghost"));
}
function renderScene(s,app){
 const g=scenes[s.lang][s.group];if(!g){home();return;}
 const lines=parse(g[3]),n=lines.length,total=n*2;if(s.step>=total){finish();return;}
 const round=Math.floor(s.step/n),i=s.step%n,role=i%2,person=names[(role+round)%2],x=lines[i];
 promptHeader(app,person,s.step,total,g[0],(round?"Manche 2 : rôles inversés":"Manche 1")+" · "+g[1+role]);
 const card=node("section",undefined,"panel task");card.append(node("h2","Dis à ton partenaire :"),node("p",x.fr,"translation"));
 if(i===0&&round===1)card.append(node("p","Échangez vos rôles !","tip"));
 if(s.reveal)card.append(itemView(x,s.lang),micBox(x.text,s.lang));else card.append(btn("Besoin d'aide ? Voir et écouter",()=>{s.reveal=true;save();renderSession();}));
 card.append(btn(i===n-1&&round===0?"Échanger les rôles →":"Réplique suivante →",advance,"primary wide"));app.append(card,btn("Pause · reprendre plus tard",home,"wide ghost"));
}
$("back").onclick=home;
if("speechSynthesis" in window&&speechSynthesis.addEventListener)speechSynthesis.addEventListener("voiceschanged",()=>{if($("back").hidden&&!$("app").querySelector("details[open]"))renderHome();});
renderHome();
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
