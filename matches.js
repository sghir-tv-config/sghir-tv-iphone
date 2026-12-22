(function(scope){
  'use strict';
  const aliases={'كوجايليسبور':'كوجالي','كوجايلي':'كوجالي','كوجاليسبور':'كوجالي','الودادالرياضي':'الوداد','الرجاءالرياضي':'الرجاء','الجيشالملكي':'الجيش','نهضهبركان':'نهضةبركان','ريوافي':'ريوافي'};
  function norm(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\u064b-\u065f\u200b-\u200fـ\s\-_.]+/g,'').replace(/ى/g,'ي')}
  for(const name of ['الترجي','ترجي','الترجي التونسي','الترجي الرياضي','الترجي الرياضي التونسي','الترجي الرياضي بتونس','ترجي تونس','Espérance','Espérance Tunis','Espérance de Tunis','Espérance Sportive de Tunis','ES Tunis','ES de Tunis','EST Tunis','Taraji','Taraji Tunis','Al Taraji Tunis'])aliases[norm(name)]='esperancedetunis';
  function team(s){let v=norm(s);return aliases[v]||v}
  const key=x=>team(x.a)+'|'+team(x.b);
  const pair=x=>[team(x.a),team(x.b)].sort().join('|');
  const time=s=>{const m=String(s||'').match(/^(\d{1,2}):(\d{2})(?: *(am|pm|ص|م))?$/i);if(!m)return null;let h=+m[1];if(m[3])h=h%12+(/pm|م/i.test(m[3])?12:0);return h*60+ +m[2]};
  const sameKickoff=(a,b)=>{
    if(a.ts&&b.ts)return Math.abs(a.ts-b.ts)<=90*60000;
    const x=time(a.when),y=time(b.when);if(x!==null&&y!==null)return Math.abs(x-y)<=90;
    if(a.league&&b.league)return norm(a.league)===norm(b.league)||(!a.ts&&!b.ts&&a.a===b.a&&a.b===b.b);
    return true;
  };
  function merge(pages,preferred){
    const groups=new Map(),out=[],rank=[1,0,2,3];
    for(let j=0;j<4;j++){
      const i=(preferred+j)%4;
      for(const r of (pages[i]||[])){
        if(!r||!r.a||!r.b)continue;
        const k=key(r), group=pair(r);
        const cluster=groups.get(group)||[];
        let x=cluster.filter(g=>sameKickoff(g,r)).sort((a,b)=>Math.abs((a.ts||r.ts||0)-(r.ts||0))-Math.abs((b.ts||r.ts||0)-(r.ts||0)))[0];
        const backwards=!!x&&team(r.a)!==team(x.a);
        const score=backwards?(r.score||[]).slice().reverse():r.score||[];
        if(!x){
          x=Object.assign({},r,{key:k+(cluster.length?'@'+cluster.length:''), matchId:group+(cluster.length?'@'+cluster.length:''),sources:[],score:score,pics:r.pics||[]});
          cluster.push(x);groups.set(group,cluster);out.push(x);
        }
        if(!x.ts&&r.ts)x.ts=r.ts;
        if(!x.league&&r.league){x.league=r.league;x.displayLeague=r.displayLeague;}
        if(r.status===1&&x.status===0){x.status=1;x.score=score}
        if((x.status===0||x.status===1)&&r.status===2&&(x.status===0||(r.ts&&r.ts<Date.now()-100*60000))){x.status=2;x.score=score}
        if(r.status===x.status&&!x.score.length&&score.length)x.score=score;
        if(r.status!==2&&r.status!==3&&(r.url||r.action)&&!x.sources.some(s=>s.i===i||(r.url&&s.u===r.url))){
          x.sources.push({i:i,u:r.url||'',action:r.action||'',live:r.status===1});
        }
      }
    }
    return out.sort((a,b)=>rank[a.status]-rank[b.status]||(a.ts||0)-(b.ts||0));
  }
  scope.MatchBook={merge:merge,key:key,norm:norm,team:team};
})(window);
