"use strict";
const $=id=>document.getElementById(id);
const names=["Fanny","Axel"];
const catalog={de:window.GERMAN,ar:window.ARABIC,ru:window.CYRILLIC||[]};
const scenes={de:window.DE_SCENES,ar:window.AR_SCENES,ru:[]};
const labels={de:"Allemand",ar:"Arabe syrien",ru:"Cyrillique"};
const locale={de:"de-DE",ar:"ar-SY",ru:"ru-RU"};
const storeKey="language-duo-v1";
const fresh=()=>({lang:"de",session:null,stats:{Fanny:{},Axel:{}},sessions:0});
let state=fresh(), storageOK=true, recording=null, audioURL=null, voiceMap={};
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&saved.stats&&saved.stats.Fanny&&saved.stats.Axel){state={...fresh(),...saved};if(!catalog[state.lang])state.lang="de";}}catch(e){storageOK=false;}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(state));}catch(e){storageOK=false;}}
const parse=s=>s.split("\n").filter(Boolean).map(line=>{const [text,fr,hint="",audio=""]=line.split("|");const display=text.replace(/⏎/g,"\n");return{text:display,fr,hint,audio:audio||display};});
const all={};
for(const lang of Object.keys(catalog))catalog[lang].forEach((group,g)=>parse(group[2]).forEach((x,i)=>{const key=lang+":"+g+":"+i;all[key]={...x,key,lang,group:g};}));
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
 if(voices.length&&!v){notice("Aucune voix "+labels[lang]+" disponible. Ajoute une voix dans les réglages de ton téléphone.");return;}
 stopAudio();const u=new SpeechSynthesisUtterance(text);u.lang=v?v.lang:locale[lang];if(v)u.voice=v;u.rate=slow?0.68:0.94;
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
 if(x.hint&&lang!=="ar")box.append(node("p",x.hint,"tip"));
 box.append(audioButtons(x.audio||x.text,lang));return box;
}
function statsFor(person,key){return state.stats[person][key]||{seen:0,correct:0,wrong:0,needs:false};}
function mark(person,key,kind){const x=statsFor(person,key);x.seen++;if(kind==="correct"){x.correct++;x.needs=false;}if(kind==="wrong"){x.wrong++;x.needs=true;}if(kind==="easy")x.needs=false;if(kind==="hard")x.needs=true;state.stats[person][key]=x;save();}
function weakKeys(lang){return Object.keys(all).filter(k=>all[k].lang===lang&&names.some(p=>statsFor(p,k).needs));}
function totalSeen(lang,person){return Object.keys(all).filter(k=>all[k].lang===lang&&statsFor(person,k).seen>0).length;}
function newSession(mode,group){
 const lang=state.lang;
 if(state.session&&state.session.step>0&&!window.confirm("Une session est en cours. Commencer une nouvelle session ? Les progrès déjà enregistrés seront conservés."))return;
 let ids=(mode==="review"||mode==="read-review")?weakKeys(lang):Object.keys(all).filter(k=>all[k].lang===lang&&(group===-1?all[k].group<4:all[k].group===group));
 if(mode!=="scene"&&!ids.length){notice("Aucune expression à réviser pour le moment.");return;}
 state.session={lang,mode,group,ids,step:0,answer:null,reveal:false,orderVersion:2};save();renderSession();
}
function home(){stopAudio();clearRecording();renderHome();}
function showView(title){$("title").textContent=title;$("app").replaceChildren();notice("");$("back").hidden=title==="LANGUAGE.";}
function renderHome(){
 showView("LANGUAGE.");const app=$("app"),lang=state.lang,groups=catalog[lang],total=Object.values(all).filter(x=>x.lang===lang).length;
 const hero=node("section",undefined,"hero");hero.append(node("div","FANNY + AXEL","eyebrow"),node("h2","Deux voix. Une aventure."),node("p","Écoutez, parlez, comprenez. Ensemble, sans écrire."));
 const tabs=node("div",undefined,"tabs");for(const l of ["de","ar","ru"]){const b=btn(l==="de"?"🇩🇪 Allemand":l==="ar"?"🇸🇾 Arabe syrien":"🔤 Cyrillique",()=>{state.lang=l;save();renderHome();},l===lang?"selected":"");b.setAttribute("aria-pressed",String(l===lang));tabs.append(b);}hero.append(tabs);app.append(hero);
 const progress=node("section",undefined,"panel");progress.append(node("h2","Votre progression"));
 for(const p of names){const n=totalSeen(lang,p);const line=node("div",undefined,"progressline");const pr=node("progress");pr.max=total;pr.value=n;line.append(node("strong",p),pr,node("span",n+"/"+total,"small"));progress.append(line);}
 progress.append(node("p",state.sessions+" sessions terminées · "+weakKeys(lang).length+" expressions à revoir","small"));app.append(progress);
 if(state.session&&state.session.lang===lang){const s=state.session;app.append(btn("▶ Reprendre la session en cours",renderSession,"primary wide"));}
 if(weakKeys(lang).length)app.append(btn("↻ Réviser les expressions difficiles ("+weakKeys(lang).length+")",()=>newSession(lang==="ru"?"read-review":"review",0),"wide"));
 app.append(node("h2",lang==="ru"?"Apprendre à lire le cyrillique":"Apprendre par situation"));
 if(lang==="ru")app.append(node("p","Alphabet russe (33 lettres), puis lecture de mots, menus et étiquettes. Objectif : déchiffrer avant de chercher à comprendre. Les accents indiqués sur les mots russes sont pédagogiques ; ils disparaissent souvent dans la vie réelle.","small"));
 if(lang==="ru")app.append(btn("🔤 Test des 33 lettres mélangées",()=>newSession("visual",-1),"primary wide"));
 if(lang==="de")app.append(btn("📖 Aller aux exercices de lecture",()=>{const el=document.getElementById("reading-start");if(el)el.scrollIntoView({behavior:"smooth",block:"start"});},"wide"));
 for(let i=0;i<groups.length;i++){
 const [title,icon,body]=groups[i],n=parse(body).length;
 const card=node("section",undefined,"panel lesson");if(lang==="de"&&title.startsWith("Lecture 1"))card.id="reading-start";card.append(node("h3",icon+" "+title),node("p",n+(lang==="ru"?(i<4?" lettres":" mots et expressions"):" expressions")+" · à tour de rôle","small"));
 const buttons=node("div",undefined,"actions");if(lang==="ru"){buttons.append(btn("Lire à voix haute",()=>newSession("read",i),"primary"),btn(i<4?"Reconnaître les lettres":"Reconnaître le sens",()=>newSession("visual",i)));}else if(lang==="de"&&/^(Lecture |Prononciation)/.test(title)){buttons.append(btn("Lire à voix haute",()=>newSession("read",i),"primary"),btn("Écouter & répéter",()=>newSession("study",i)));}else{buttons.append(btn("Écouter & répéter",()=>newSession("study",i),"primary"),btn("Comprendre",()=>newSession("quiz",i)),btn("Parler",()=>newSession("speak",i)));}card.append(buttons);app.append(card);
 }
 if(scenes[lang].length)app.append(node("h2","Jeux de rôle à deux"));scenes[lang].forEach((g,i)=>{const card=node("section",undefined,"panel scene");card.append(node("h3",g[0]),node("p",g[1]+" ↔ "+g[2]+" · puis échangez vos rôles","small"),btn("Jouer le dialogue",()=>newSession("scene",i),"primary"));app.append(card);});
 const settings=node("details",undefined,"panel");settings.append(node("summary","Audio et sauvegarde"),node("p","La progression est conservée sur cet appareil, dans ce navigateur. Sans compte et sans synchronisation. Ne supprimez pas les données du site.","small"),node("p",storageOK?"Sauvegarde locale disponible.":"Attention : sauvegarde locale indisponible.","small"));
 for(const l of ["de","ar","ru"]){const sel=node("select");sel.setAttribute("aria-label","Voix "+labels[l]);const vs=voiceList(l);sel.append(new Option("Automatique", ""));vs.forEach(v=>sel.append(new Option(v.name+" ("+v.lang+")",v.name)));sel.value=voiceMap[l]||"";sel.onchange=()=>{voiceMap[l]=sel.value;};settings.append(node("label","Voix "+labels[l]),sel,btn("Tester "+labels[l],()=>speak(l==="de"?"Hallo, schön, dass ihr da seid!":l==="ru"?"Здравствуйте! Чай и кофе.":"مرحبا، أهلا وسهلا",l)));}settings.append(node("p","L'audio arabe est une synthèse vocale : même une voix ar-SY peut ne pas restituer exactement le parler de Damas. Les aides phonétiques sont des approximations.","small"));
 app.append(settings);
}
function advance(){
 const s=state.session;if(!s)return;stopAudio();clearRecording();s.step++;s.answer=null;s.reveal=false;save();renderSession();
}
function finish(){state.sessions++;state.session=null;save();showView("Bravo à vous deux !");$("app").append(node("section","Session terminée. Vos progrès sont enregistrés sur cet appareil.","panel"),btn("Retour à l'accueil",home,"primary wide"));}
function promptHeader(app,person,step,total,title,subtitle){
 const bar=node("progress");bar.max=total;bar.value=step;app.append(bar,node("p",(step+1)+" / "+total+" · "+title,"small"),node("div","À "+person+" de jouer","turn "+(person==="Axel"?"axel":"fanny")));if(subtitle)app.append(node("p",subtitle,"small"));
}
function choices(x,s){const pool=s.ids.map(k=>all[k]).filter(y=>y&&y.fr!==x.fr);if(pool.length<3)pool.push(...Object.values(all).filter(y=>y.lang===x.lang&&y.fr!==x.fr&&(x.lang!=="ru"||(x.group<4)===(y.group<4))));const distinct=[...new Set(pool.map(y=>y.fr))];const result=[x.fr];for(let i=0;i<distinct.length&&result.length<4;i++){const y=distinct[(i+s.step*3)%distinct.length];if(!result.includes(y))result.push(y);}const shift=s.step%result.length;return result.slice(shift).concat(result.slice(0,shift));}
function renderSession(){
 const s=state.session;if(!s||!catalog[s.lang]){home();return;}
 const lang=s.lang,app=$("app");showView(labels[lang]);
 if(s.mode==="scene"){renderScene(s,app);return;}
 const total=s.ids.length*2;if(s.step>=total){finish();return;}
 const offset=s.orderVersion===2&&s.step%2===1&&s.ids.length>1?Math.ceil(s.ids.length/2):0;const x=all[s.ids[(Math.floor(s.step/2)+offset)%s.ids.length]];if(!x){state.session=null;save();home();return;}
 const person=names[s.step%2];promptHeader(app,person,s.step,total,(s.mode==="review"||s.mode==="read-review")?"Révision":catalog[lang][x.group][0],s.mode==="read"||s.mode==="read-review"?"Lis d’abord sans aide. Ton partenaire écoute, puis comparez avec le modèle.":s.mode==="visual"?"Observe et choisis la bonne réponse.":s.mode==="quiz"?"Écoute et choisis le sens.":s.mode==="speak"?"Dis la phrase dans la langue cible avant de révéler le modèle.":"Écoute le modèle, répète, puis évalue ton aisance.");
 const card=node("section",undefined,"panel task");app.append(card);
 if(s.mode==="quiz"||s.mode==="visual"){
  if(s.mode==="visual"){card.append(node("h2",x.group<4&&lang==="ru"?"Quel est le son ou le rôle de cette lettre ?":"Que signifie ce mot ?"));const target=node("p",x.text,"target");target.lang=locale[lang];card.append(target);}else card.append(node("h2","Qu’est-ce que tu entends ?"),audioButtons(x.audio||x.text,lang));const opts=node("div",undefined,"options");
  for(const a of choices(x,s)){const b=btn(a,()=>{if(s.answer!==null)return;s.answer=a;mark(person,x.key,a===x.fr?"correct":"wrong");renderSession();},s.answer!==null?(a===x.fr?"correct":a===s.answer?"incorrect":""):"");b.disabled=s.answer!==null;opts.append(b);}card.append(opts);
  if(s.answer!==null){card.append(node("p",s.answer===x.fr?"Bien joué !":"À revoir : "+x.fr,"tip"),itemView(x,lang),btn("Suivant →",advance,"primary wide"));}
 }else if(s.mode==="read"||s.mode==="read-review"){
  const target=node("p",x.text,"target");target.lang=locale[lang];if(lang==="ru"&&x.group>=4&&!s.reveal)target.textContent=x.text.normalize("NFD").replace(/\u0301/g,"").normalize("NFC");card.append(target);
  if(!s.reveal){card.append(btn("Vérifier avec le modèle audio",()=>{s.reveal=true;save();renderSession();},"primary wide"));}
  else{card.append(node("p",x.fr,"translation"));if(x.hint)card.append(node("p",x.hint,"tip"));if(x.audio!==x.text)card.append(node("p","Audio : exemple en contexte ("+x.audio+")","small"));card.append(audioButtons(x.audio||x.text,lang),micBox(x.audio||x.text,lang));const row=node("div",undefined,"actions");row.append(btn("À revoir",()=>{mark(person,x.key,"hard");advance();}),btn("Je suis à l’aise →",()=>{mark(person,x.key,"easy");advance();},"primary"));card.append(row);}
 }else{
  card.append(node("p",x.fr,"translation"));
  if(s.mode==="study"||s.reveal){card.append(itemView(x,lang),micBox(x.text,lang));const row=node("div",undefined,"actions");row.append(btn("À revoir",()=>{mark(person,x.key,"hard");advance();}),btn("Je suis à l'aise →",()=>{mark(person,x.key,"easy");advance();},"primary"));card.append(row);}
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
