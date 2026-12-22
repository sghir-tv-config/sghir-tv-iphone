'use strict';
// Preview bridge. No native Android calls, provider adapters, live requests, or credentials.
(() => {
 const messages=[
  ['معاينة • لا يوجد بث مباشر','إغلاق','فيديو تجريبي محفوظ مع المعاينة. ليس بثاً مباشراً.','تنبيهات المباريات غير متاحة في هذه المعاينة.','بيانات تجريبية','فيديو تجريبي'],
  ['Aperçu • aucun direct','Fermer','Vidéo de démonstration incluse. Ce n’est pas un direct.','Les rappels ne sont pas disponibles dans cet aperçu.','Calendrier de démonstration','Vidéo de démo'],
  ['Preview • no live streams','Close','Bundled demo video. This is not a live stream.','Match reminders are unavailable in this preview.','Sample schedule','Demo video'],
  ['Vista previa • sin directos','Cerrar','Vídeo de demostración incluido. No es una emisión en directo.','Los avisos no están disponibles en esta vista previa.','Calendario de muestra','Vídeo de prueba']
 ];
 let language=0;
 const get=id=>document.getElementById(id), dialog=get('video-preview'), video=dialog.querySelector('video');
 const teams=[['الأزرق','الأخضر','البرتقالي','الأبيض'],['Équipe bleue','Équipe verte','Équipe orange','Équipe blanche'],['Blue team','Green team','Orange team','White team'],['Equipo azul','Equipo verde','Equipo naranja','Equipo blanco']];
 function setLanguage(i){language=Number.isInteger(i)&&messages[i]?i:0; const m=messages[language];get('preview-label').textContent=m[0];get('preview-play').textContent=m[5];get('video-close').textContent=m[1];get('video-note').textContent=m[2];}
 function day(d){
  if(typeof window.onFixtures!=='function')return;
  const names=teams[language],competition=messages[language][4],at=new Date();at.setDate(at.getDate()+d);at.setHours(18,0,0,0);
  const one={a:'Blue team',b:'Green team',displayA:names[0],displayB:names[1],displayLeague:competition,when:'18:00',ts:at.getTime(),league:'Sample competition',status:0,pics:[],score:[],url:'',action:''};
  const two={...one,a:'Orange team',b:'White team',displayA:names[2],displayB:names[3],ts:at.getTime()+2*3600000,when:'20:00',status:d===0?2:0,score:d===0?['1','0']:[]};
  for(let i=0;i<4;i++)window.onFixtures(i,d,i===0?[one,two]:i===1?[{...one,a:one.b,b:one.a,displayA:one.displayB,displayB:one.displayA}]:[]);
 }
 function demo(){
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  // Call play directly from the user's tap. Native playback controls remain available if Safari blocks play().
  try{const play=video.play(); if(play)play.catch(()=>{});}catch(e){}
 }
 get('preview-play').addEventListener('click',demo);
 dialog.addEventListener('close',()=>video.pause());
 get('video-close').addEventListener('click',()=>{video.pause();if(typeof dialog.close!=='function')dialog.removeAttribute('open');});
 window.TV={action(text){
  let a;try{a=JSON.parse(text);}catch(e){return;}
  if(a.op==='lang'){setLanguage(a.lang);queueMicrotask(()=>{day(0);day(1);});}
  if(a.op==='start')queueMicrotask(()=>{day(0);day(1);});
  if(a.op==='refresh')queueMicrotask(()=>day(a.day===1?1:0));
  if(a.op==='demo')demo();
  if(a.op==='alertPermission'&&typeof toast==='function')toast(messages[language][3]);
 }};
 setLanguage(0);
 if('serviceWorker' in navigator&&window.isSecureContext){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
 }
})();
