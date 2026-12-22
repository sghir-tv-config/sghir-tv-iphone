'use strict';
const $=s=>document.querySelector(s),main=$('main'),sheet=$('#sheet');
const languages=['العربية','Français','English','Español'];
const strings=[
'الرئيسية|مباشر|أفلام|قائمتي|مباريات اليوم|شاهد الآن|أفلام ومسلسلات|ملخصات|الكل|انتهت|غداً|مباشر الآن|تحديث|القائمة|المباريات الأخرى|تلقائي|لم تبدأ|قريباً|تحميل المباريات…|لم تصل بيانات المباريات|أعد المحاولة|ابحث عن فريق أو بطولة|لا توجد مباريات هنا|لا توجد مباريات أخرى مباشرة|افتح رابط فيديو|اختبار المشغّل|بدون اتصال • آخر تحديث|العودة|تم الحفظ في قائمتي|حُذفت من قائمتي|غير متاح|مباراة|مؤجلة|الرابط المباشر|الجودة|اليوم|جميع المباريات|تتوفر عند بداية البث|اضغط مطولاً على المباراة لإضافتها إلى قائمتك|اختر اللغة|رابط HTTPS لفيديو HLS أو DASH أو MP4||صفحة الاختبار • فيديو محلي',
'Accueil|En direct|Films|Ma liste|Matchs du jour|Regarder|Films et séries|Résumés|Tous|Terminés|Demain|En direct|Actualiser|Menu|Autres matchs|Auto|À venir|Bientôt|Chargement…|Calendrier indisponible|Réessayer|Équipe ou compétition|Aucun match|Aucun autre direct|Lien vidéo|Tester le lecteur|Hors ligne • mise à jour|Retour|Ajouté à ma liste|Retiré de ma liste|Indisponible|Matchs|Reporté|Lien direct|Qualité|Aujourd’hui|Tous les matchs|Disponible au coup d’envoi|Appui long pour ajouter un match à votre liste|Langue|Lien HTTPS HLS, DASH ou MP4||Test • vidéo locale',
'Home|Live|Films|My list|Today’s matches|Watch now|Movies & series|Highlights|All|Finished|Tomorrow|Live now|Refresh|Menu|Other matches|Auto|Upcoming|Soon|Loading matches…|Schedule unavailable|Retry|Team or competition|No matches here|No other live matches|Open video URL|Test the player|Offline • updated|Back|Added to my list|Removed from my list|Unavailable|Matches|Postponed|Direct URL|Quality|Today|All matches|Available at kickoff|Long press a match to save it|Language|HTTPS link to HLS, DASH or MP4||Test • local video',
'Inicio|Directo|Cine|Mi lista|Partidos de hoy|Ver ahora|Cine y series|Resúmenes|Todos|Finales|Mañana|En directo|Actualizar|Menú|Otros partidos|Auto|Próximo|Pronto|Cargando…|Calendario no disponible|Reintentar|Equipo o competición|Sin partidos|No hay otros directos|Abrir enlace|Probar el reproductor|Sin conexión • actualizado|Volver|Guardado|Eliminado|No disponible|Partidos|Aplazado|Enlace directo|Calidad|Hoy|Todos|Disponible al inicio|Mantén pulsado para guardar|Idioma|Enlace HTTPS de HLS, DASH o MP4||Prueba • vídeo local'
].map(x=>x.split('|'));
let pages=[[],[]],status=[[],[]],prefs=0,lang=0,view='home',filter=0,query='',saved=new Set(),current=null,scroll=0,toastId,renderLater=0;
try{lang=Number(localStorage.sgLanguage)||0;prefs=Number(localStorage.sgSource)||0;saved=new Set(JSON.parse(localStorage.sgList||'[]'))}catch(e){}
const favorites=new Map();
try{for(const [key,label] of JSON.parse(localStorage.sgFavorites||'[]'))if(typeof key==='string'&&typeof label==='string')favorites.set(key,label)}catch(e){}
let alertsAllowed=false;
const favLabels=[
 ['المفضلة','أضف للمفضلة','عن التنبيهات','التنبيهات غير متاحة في المعاينة','اختر فريقاً أو بطولة','لا توجد فرق أو بطولات مفضلة بعد.','تُحفظ المفضلة على هذا الجهاز. لا توجد تنبيهات في المعاينة.'],
 ['Favoris','Ajouter aux favoris','À propos des rappels','Rappels non disponibles dans cet aperçu','Choisir une équipe ou une compétition','Pas encore de favoris.','Les favoris sont enregistrés sur cet appareil. Cet aperçu n’envoie pas de rappels.'],
 ['Favorites','Add to favorites','About reminders','Reminders unavailable in this preview','Choose a team or competition','No favorites yet.','Favorites are stored on this device. This preview does not send reminders.'],
 ['Favoritos','Añadir a favoritos','Acerca de los avisos','Avisos no disponibles en esta vista previa','Elige un equipo o competición','Aún no hay favoritos.','Los favoritos se guardan en este dispositivo. Esta vista previa no envía avisos.']
];
const f=k=>favLabels[lang][k];
if(!strings[lang])lang=0;if(!Number.isInteger(prefs)||prefs<0||prefs>3)prefs=0;
const t=k=>strings[lang][k],icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const esc=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function send(op,data){if(window.TV)TV.action(JSON.stringify(Object.assign({op:op},data||{})))}
function persist(k,x){try{localStorage[k]=x}catch(e){}}
function toast(s){let n=$('#notice');n.textContent=s;n.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>n.hidden=true,2400)}
function btn(op,label,cl){return '<button data-act="'+op+'" class="'+(cl||'')+'">'+label+'</button>'}
function tool(op,k,desc){return '<button class="round" data-act="'+op+'" aria-label="'+esc(desc)+'">'+icon(k)+'</button>'}
function header(){
 document.documentElement.dir=lang===0?'rtl':'ltr';
 document.documentElement.lang=['ar','fr','en','es'][lang];
 document.body.classList.toggle('compact',!!current);
 if(current)return;
 let home=view==='home';
 $('header').innerHTML=(home?tool('menu','menu','Menu'):tool('search','search',t(21)))+'<strong>'+icon('logo')+'SGHIR&nbsp;<b>TV</b></strong>'+(home?tool('language','globe',t(39)):tool('home','back',t(27)));
 $('nav').innerHTML=['home','games','movies','saved'].map((v,i)=>btn(v,icon(['home','live','films','save'][i])+t(i),v===view?'active':'')).join('');
}
function paintHome(){
 main.innerHTML=RefreshUI.home(lang,t);
}
function crest(name,url){
 let code=Array.from(name).reduce((a,ch)=>a+ch.charCodeAt(0),0);
 let bg=/بركان/.test(name)?'#f88615':/الوداد/.test(name)?'#c7103a':/الرجاء/.test(name)?'#027f4e':'hsl('+(code%360)+',69%,38%)';
 let tag='<span class="shield" style="background:linear-gradient(135deg,'+bg+',#30255b)"'+(/^https:\/\//i.test(url)?' hidden':'')+'>'+esc(name.replace(/^ال/,'').slice(0,1))+'</span>';
 return (/^https:\/\//i.test(url)?'<img class="teamimg" loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(url)+'">':'')+tag;
}
document.addEventListener('error',e=>{let img=e.target;if(img.className==='teamimg'){if(img.nextElementSibling)img.nextElementSibling.hidden=false;img.hidden=true}},true);
function team(x,j){let n=j?(x.displayB||x.b):(x.displayA||x.a);return '<span>'+crest(n,(x.pics||[])[j]||'')+esc(n)+'</span>'}
function watchable(x){return !!x.sources.length&&x.status===1}
function optionsFor(x){
 const choices=[];
 const add=(prefix,name,label)=>{const v=prefix==='t:'?MatchBook.team(name):MatchBook.norm(name);if(v&&label&&v.length<=100)choices.push([prefix+v,label])};
 add('t:',x.a,x.displayA??x.a);add('t:',x.b,x.displayB??x.b);
 add('l:',x.league,x.displayLeague??x.league);
 return choices;
}
function isFavorite(x){return optionsFor(x).some(([key])=>favorites.has(key))}
function toggleFavorite(key,label){
 if(favorites.has(key))favorites.delete(key);else if(favorites.size<120)favorites.set(key,label);
 persist('sgFavorites',JSON.stringify(Array.from(favorites)));syncAlerts();
 if(favorites.size){send('refresh',{day:0});send('refresh',{day:1});}
 redraw(false);
}
function manageFavorites(){
 const opts=Array.from(favorites.values());
 panel('<h2>'+f(0)+'</h2><p class="hint">'+f(6)+'</p>'+(opts.length?opts.map((name,i)=>btn('removeFav'+i,'− &nbsp;'+esc(name))).join(''):'<p class="hint">'+f(5)+'</p>')+
 (alertsAllowed?'<p>'+f(3)+'</p>':btn('enableAlerts',icon('bell')+f(2),'cta')));
}
function chooseFavorite(x){
 if(!x)return;
 const opts=optionsFor(x);
 panel('<h2>'+f(4)+'</h2>'+opts.map(([key,label],i)=>'<button data-act="toggleFav'+i+'" aria-pressed="'+favorites.has(key)+'">'+(favorites.has(key)?'★':'☆')+' &nbsp;'+esc(label)+'</button>').join('')+(!alertsAllowed?btn('enableAlerts',icon('bell')+f(2),'cta'):''));
}
function syncAlerts(){
 const result=[],now=Date.now();
 if(favorites.size)for(const [d,games] of [mergedDay(0),mergedDay(1)].entries()){
  const date=new Date(now);date.setDate(date.getDate()+d);
  const day=[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
  for(const x of games){
   let keys=optionsFor(x).map(([k])=>k).filter(k=>favorites.has(k));if(!keys.length)continue;
   const active=x.status===0&&x.ts>now;
   result.push({id:day+'|'+x.matchId,keys,ts:active?x.ts:0,title:(x.displayA??x.a)+' × '+(x.displayB??x.b)});
   if(result.length>=80)break;
  }
 }
 send('syncAlerts',{matches:result.slice(0,80),selected:Array.from(favorites.keys())});
}
window.onAlertPermission=enabled=>{alertsAllowed=enabled;if(!sheet.hidden&&sheet.querySelector('[data-act=enableAlerts]'))manageFavorites();syncAlerts()};
let favoriteOptions=[], favoriteGame=null;
function buildCard(x,id,feature){
 const live=x.status===1, has=saved.has(x.key),kick=x.ts?new Date(x.ts).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):x.when||'–';
 const score=x.status===0?kick:x.score.length===2?x.score.slice().reverse().join(' - '):'–';
 const label=live?'<span class="live-tag dot">'+t(1)+'</span>':x.status===0?'<span class="'+(has?'active':'info')+'">'+icon('save')+'</span>':'<span class="info">'+t(x.status===2?9:32)+'</span>';
 const tag='match'+id;
 return '<article data-row="'+id+'" class="card'+(feature?' featured':'')+'"><button data-act="'+tag+'" class="clubs">'+team(x,0)+'<span class="result"><b class="score">'+esc(score)+'</b>'+label+'</span>'+team(x,1)+'</button>'+(feature?btn(tag,icon('play')+t(5),'cta'):'')+(current?'':'<button class="favorite-match" data-act="favorite'+id+'" aria-label="'+esc(f(1))+'" aria-pressed="'+isFavorite(x)+'">'+(isFavorite(x)?'★':'☆')+'</button>')+'</article>';
}
let visible=[];
const mergedCache=[null,null];
function mergedDay(day){
  const memo=mergedCache[day];
  if(memo&&memo.pref===prefs)return memo.games;
  const games=MatchBook.merge(pages[day],prefs);
  mergedCache[day]={pref:prefs,games};return games;
}
function schedule(){
 let day=filter===3&&!current?1:0;
 const games=mergedDay(day);
 const count=games.filter(x=>x.status===1).length;
 const term=MatchBook.norm(query);
 let show=games.filter(x=>current?(watchable(x)&&x.key!==current.key):((view!=='saved'||saved.has(x.key)||isFavorite(x))&&(filter===0||filter===3||filter===x.status)&&MatchBook.norm((x.displayA??x.a)+(x.displayB??x.b)+(x.displayLeague??x.league)).includes(term)));
 visible=show;
 let list='',notes='',done=status[day].filter(x=>x!==undefined).length===4;
 if(current){
   let x=games.find(a=>a.key===current.key)||current;
   if(x!==current&&x.status===1&&x.sources.length){
     if(x.sources.some(m=>!current.sources.some(old=>m.i===old.i&&m.u===old.u&&m.action===old.action)))
        send('alternatives',{game:x});
     current=x;
   }
   list='<div class="card now"><button class="clubs" data-act="saveCurrent">'+team(x,0)+'<span class="result"><b class="score">'+esc(x.score&&x.score.length===2?x.score.slice().reverse().join(' - '):'–')+'</b><span class="info">'+(saved.has(x.key)?'★ ':'')+esc((x.displayLeague??x.league)||t(1))+'</span></span>'+team(x,1)+'</button></div>'+'<div class="section-title"><h3>'+t(14)+'</h3>'+btn('leave',t(36),'info active')+'</div>';
 }else{
   list=RefreshUI.schedule(lang,t,{saved:view==='saved',filter,count,query})+(view==='saved'?'<div class="favorites-control">'+btn('manageFavorites',icon('bell')+f(0))+'</div>':'');
 }
 let featured=current?-1:show.findIndex(watchable);
 if(featured>0)show.unshift(show.splice(featured,1)[0]);
 list+='<div id="list">'+show.map((m,i)=>buildCard(m,i,i===0&&featured!==-1)).join('')+'</div>';
 if(!show.length){
   if(current)notes='<div class="empty">'+t(23)+'</div>';
   else {
     const key=!games.length?(done?'unavailable':'loading'):view==='saved'&&!query&&filter===0?'saved':'empty';
     notes=RefreshUI.state(lang,t,key,!!query||filter!==0);
   }
 }
 if(!current&&!games.length&&done)notes+='<div class="hint">'+btn('demo',t(25))+'</div>';
 if(!current&&games.length)notes+='<div class="hint">'+t(38)+'</div>';
 main.innerHTML=list+notes;
}
function redraw(reset){
 const oldSearch=document.activeElement;
 const caret=oldSearch&&oldSearch.matches('input.search')?[oldSearch.selectionStart,oldSearch.selectionEnd,oldSearch.selectionDirection]:null;
 const y=reset?0:main.scrollTop;
 header();if(!current&&view==='home')paintHome();else schedule();main.scrollTop=y;
 const search=$('input.search');
 if(caret&&search){search.focus({preventScroll:true});search.setSelectionRange(...caret)}
}
function go(v){view=v;filter=0;query='';redraw(true);if(v!=='home')send('refresh',{day:0});if(v==='saved')send('refresh',{day:1})}
function panel(html){sheet.hidden=false;sheet.innerHTML='<div class="panel">'+html+'</div>'}
function menu(){
 let h='<h2>SGHIR TV &nbsp; <small class="info">5.1.8</small></h2>';
 h+=btn('manageFavorites',icon('bell')+f(0))+btn('demo',icon('live')+t(25))+btn('language',icon('globe')+t(39));
 panel(h+btn('refresh',icon('reload')+t(12)));
}
function save(x){if(!x||!x.key)return;let old=saved.has(x.key);if(old)saved.delete(x.key);else saved.add(x.key);persist('sgList',JSON.stringify(Array.from(saved).slice(-250)));toast(t(old?29:28));redraw(false)}
function watch(x){if(!watchable(x)){if(x.status===0)save(x);else toast(t(x.status===2?9:30));return}
 if(!current)scroll=main.scrollTop;current=x;send('watch',{game:x});redraw(true)
}
window.resetFixtures=()=>{
  pages=[[],[]];status=[[],[]];mergedCache.fill(null);
  clearTimeout(renderLater);if(current||view!=='home')redraw(false);
};
window.onFixtures=(i,d,data)=>{
 pages[d][i]=data;status[d][i]=data.length;mergedCache[d]=null;
 clearTimeout(renderLater);renderLater=setTimeout(()=>{if(current||view!=='home')redraw(false);syncAlerts()},150)
};
window.onClosePlayer=()=>{current=null;redraw();main.scrollTop=scroll};
window.auxPlayer=(title)=>{if(!current)scroll=main.scrollTop;current={a:'SGHIR',b:'TV',key:'',league:title,pics:[],score:[],sources:[]};redraw(true)};
window.goBack=()=>{if(!sheet.hidden)sheet.hidden=true;else if(query){query='';redraw(true)}else if(view!=='home')go('home');else return false;return true};
function act(v){
 if(v==='submit'){
   const input=$('#video').value.trim();
   if(!/^https:\/\/[^\s/]+\/\S+/i.test(input)){toast(t(40));return}
   sheet.hidden=true;send('direct',{url:input});return;
 }
 sheet.hidden=true;
 if(v==='home'||v==='games'||v==='saved')go(v);
 if(v==='menu')menu();
 if(v==='manageFavorites')manageFavorites();
 if(v==='enableAlerts'){manageFavorites();send('alertPermission')}
 if(/^favorite[0-9]+$/.test(v)){const x=visible[+v.slice(8)];favoriteGame=x;favoriteOptions=x?optionsFor(x):[];chooseFavorite(x)}
 if(/^toggleFav[0-9]+$/.test(v)){const item=favoriteOptions[+v.slice(9)];if(item){toggleFavorite(...item);chooseFavorite(favoriteGame)}}
 if(/^removeFav[0-9]+$/.test(v)){const item=Array.from(favorites)[+v.slice(9)];if(item)toggleFavorite(...item);manageFavorites()}

  if(v==='clear')go(view);
 if(v==='search'){const input=$('input.search');if(input)input.focus()}
 if(v==='movies'||v==='high')panel('<h2>'+t(v==='movies'?6:7)+'</h2><p class="hint">'+t(17)+'</p>'+btn('games',t(4),'cta'));
 if(v==='language')panel('<h2>'+t(39)+'</h2>'+languages.map((name,i)=>btn('lang'+i,name,i===lang?'active':'')).join(''));
 if(v==='demo')send('demo');
 if(v==='leave')send('leave');
 if(v==='saveCurrent')save(current);
 if(v==='direct')panel('<h2>'+t(24)+'</h2><p class="hint">'+t(40)+'</p><input autofocus dir="ltr" type="url" maxlength="3000" id="video" autocomplete="off" placeholder="https://…">'+btn('submit',icon('play')+t(5),'cta'));
 if(v==='refresh'){if(view==='home')go('games');send('refresh',{day:filter===3?1:0,force:true});toast(t(18))}
 if(/^lang[0-3]$/.test(v)){lang=+v.slice(4);persist('sgLanguage',lang);send('lang',{lang:lang});redraw(false)}
 if(v.indexOf('tab')===0){filter=+v.slice(3);if(filter===3){send('refresh',{day:1})}redraw(true)}
 if(v.indexOf('match')===0)watch(visible[+v.slice(5)]);
}
let held=0;
document.addEventListener('click',e=>{if(Date.now()-held<500)return;if(e.target===sheet)sheet.hidden=true;let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
document.addEventListener('contextmenu',e=>{let row=e.target.closest('[data-row]');if(row){e.preventDefault();held=Date.now();save(visible[+row.dataset.row])}});
document.addEventListener('input',e=>{if(e.target.className==='search'){query=e.target.value;redraw(false)}});
redraw(true);send('lang',{lang:lang});send('start');if(favorites.size)send('refresh',{day:1});

