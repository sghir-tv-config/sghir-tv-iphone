(function (scope) {
  'use strict';
  const copy = [
    ['دليل المباريات','مباريات اليوم وغداً','تابع مواعيد المباريات والنتائج على SGHIR TV.','','خيارات أخرى','جاري تحميل جدول المباريات','ستظهر المباريات هنا عند وصول الجدول.','لا توجد مباريات في هذا القسم','جرّب تبويباً آخر أو غيّر البحث.','تعذّر الحصول على جدول المباريات','أعد المحاولة بعد قليل.','مسح الفلاتر','مباريات الغد'],
    ['Guide des matchs','Matchs du jour et de demain','Suivez les horaires et les scores sur SGHIR TV.','','Autres options','Chargement du calendrier','Les matchs apparaîtront ici dès réception du calendrier.','Aucun match dans cette vue','Essayez un autre filtre ou modifiez votre recherche.','Calendrier indisponible','Réessayez dans un instant.','Effacer les filtres','Matchs de demain'],
    ['Match guide','Today’s and tomorrow’s matches','Follow kick-off times and scores on SGHIR TV.','','More options','Loading the match schedule','Matches will appear here when the schedule loads.','No matches in this view','Try another filter or change your search.','Match schedule unavailable','Try again in a moment.','Clear filters','Tomorrow’s matches'],
    ['Guía de partidos','Partidos de hoy y mañana','Consulta los horarios y resultados en SGHIR TV.','','Más opciones','Cargando el calendario','Los partidos aparecerán cuando se cargue el calendario.','No hay partidos en esta vista','Prueba otro filtro o cambia tu búsqueda.','Calendario no disponible','Vuelve a intentarlo en un momento.','Quitar filtros','Partidos de mañana']
  ];
  const safe = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const ico = k => '<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
  const label = (l,n) => safe((copy[l]||copy[0])[n]);
  function home(l, t) {
    return '<div class="home-new"><section class="home-intro" aria-labelledby="main-title"><div class="hero-scene" aria-hidden="true"></div><div class="home-message"><span class="eyebrow">'+ico('live')+label(l,0)+'</span><h1 id="main-title">'+label(l,1)+'</h1><p>'+label(l,2)+'</p><button class="primary" data-act="games">'+ico('play')+safe(t(5))+'</button></div></section><section class="home-block"><h2>'+label(l,4)+'</h2><div class="shortcuts"><button data-act="movies">'+ico('films')+safe(t(6))+'</button><button data-act="high">'+ico('play')+safe(t(7))+'</button></div></section></div>';
  }
  function schedule(l,t,{saved,filter,count,query}) {
    const title=saved?safe(t(3)):filter===3?label(l,12):safe(t(4));
    return '<div class="section-title board-title"><div><span class="eyebrow">'+label(l,0)+'</span><h1>'+title+'</h1></div><button class="round" data-act="refresh" aria-label="'+safe(t(12))+'">'+ico('reload')+'</button></div><div class="board-search">'+ico('search')+'<input class="search" type="search" aria-label="'+safe(t(21))+'" placeholder="'+safe(t(21))+'" value="'+safe(query)+'"></div><div class="filters board-filters">'+[8,1,9,10].map((k,i)=>'<button data-act="tab'+i+'" aria-pressed="'+(i===filter)+'" class="'+(i===filter?'active':'')+'">'+safe(t(k))+(i===1&&count>0?' <bdi>('+count+')</bdi>':'')+'</button>').join('')+'</div>';
  }
  function state(l,t,key,canClear) {
    const text = key==='loading'?[5,6,'live']:key==='unavailable'?[9,10,'reload']:[7,8,'search'];
    const title=key==='saved'?safe(t(3)):label(l,text[0]);
    const hint=key==='saved'?safe(t(38)):label(l,text[1]);
    const actions=key==='unavailable'?'<button data-act="refresh">'+safe(t(20))+'</button><button data-act="menu">'+safe(t(13))+'</button>':canClear?'<button data-act="clear">'+label(l,11)+'</button>':'';
    return '<div class="board-state state-'+key+'" role="status"><span class="state-icon">'+ico(text[2])+'</span><h2>'+title+'</h2><p>'+hint+'</p>'+(actions?'<div class="state-actions">'+actions+'</div>':'')+'</div>';
  }
  scope.RefreshUI=Object.freeze({home,schedule,state});
})(typeof window==='undefined'?globalThis:window);
