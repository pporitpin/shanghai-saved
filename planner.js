/* 일정 짜기: 가까운 곳끼리 하루로 묶고, 시간대에 맞춰 하루 순서를 정한다. 같은 입력이면 늘 같은 결과. */
function km(a,b){if(a.lat==null||b.lat==null)return 0;const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return 6371*Math.hypot(x,y)}
const STAY={full:600,half:300,meal:60};
/* 순서를 비교하려고 어림한 시각(분). 화면에는 시각 대신 오전·점심 같은 말만 쓴다. */
function walkDay(list){
  let t=600,cost=0,prev=null;const at=[];
  for(const p of list){
    if(prev){const d=km(prev,p);cost+=d*1.5;t+=10+d*4}
    if(p.slot==='night'&&t<1110){cost+=(1110-t)/200;t=1110}
    if(p.slot==='meal'){
      if(t<690&&t>=600){cost+=(690-t)/60;t=690}
      const off=t<=810?0:t<1050?Math.min(t-810,1050-t):t<=1170?0:t-1170;cost+=off/25}
    if(p.slot==='am'&&t>720)cost+=(t-720)/60;
    if(t>1290)cost+=(t-1290)/30;
    at.push(t);t+=STAY[p.slot]||80;prev=p}
  return{cost,at}}
function orderDay(list){
  let best=list,bc=Infinity;
  const go=(pre,rest)=>{if(!rest.length){const c=walkDay(pre).cost;if(c<bc-1e-9){bc=c;best=pre}return}
    rest.forEach((p,i)=>go([...pre,p],rest.filter((_,j)=>j!==i)))};
  go([],list);return best}
function slotNames(list){return walkDay(list).at.map(t=>t<690?'오전':t<840?'점심':t<1050?'오후':t<1170?'저녁':'밤')}
function makePlan(places,days,pace,start){
  const wd=i=>{if(!start)return-1;const[y,m,d]=start.split('-').map(Number);return new Date(y,m-1,d+i).getDay()};
  const load=p=>p.slot==='full'?pace:p.slot==='half'?Math.ceil(pace*.6):1;
  const D=Array.from({length:days},()=>[]);
  const used=d=>d.reduce((s,p)=>s+load(p),0);
  const cost=(d,i)=>{let c=used(d)**2*.35;
    for(let a=0;a<d.length;a++)for(let b=a+1;b<d.length;b++)c+=Math.min(km(d[a],d[b]),12);
    const meals=d.filter(p=>p.slot==='meal').length;if(meals>2)c+=(meals-2)*1000;
    for(const p of d)if(p.closed&&p.closed.includes(wd(i)))c+=1000;return c};
  /* 넣기 어려운 것부터: 하루짜리 → 반나절 → 쉬는 날 있는 곳 → 외곽 */
  /* 자리가 모자라면 직접 넣은 곳, 여러 글에 나온 곳부터. 끼니는 하루 두 번까지 */
  let room=days*pace,meals=days*2;
  places=places.filter(p=>p.lat!=null);
  if(places.reduce((s,p)=>s+load(p),0)>room||places.filter(p=>p.slot==='meal').length>meals){
    places=[...places].sort((a,b)=>(b.mine?99:b.n||0)-(a.mine?99:a.n||0)||(a.id<b.id?-1:1)).filter(p=>{
      if(p.slot==='full'&&days<3||load(p)>room||p.slot==='meal'&&!meals)return false;
      room-=load(p);if(p.slot==='meal')meals--;return true})}
  const c0={lat:31.225,lng:121.47};
  const q=[...places].sort((a,b)=>load(b)-load(a)||(b.closed?1:0)-(a.closed?1:0)||km(b,c0)-km(a,c0)||(a.id<b.id?-1:1));
  const left=[];
  for(const p of q){let bi=-1,bc=Infinity;
    D.forEach((d,i)=>{if(used(d)+load(p)>pace||p.slot==='meal'&&d.filter(x=>x.slot==='meal').length>1)return;const c=cost([...d,p],i)-cost(d,i);if(c<bc){bc=c;bi=i}});
    if(bi<0||bc>=900)left.push(p);else D[bi].push(p)}
  /* 옮기기·맞바꾸기로 다듬기 */
  for(let round=0,ok=true;ok&&round<30;round++){ok=false;
    for(let i=0;i<days;i++)for(let j=0;j<days;j++){if(i===j)continue;
      for(let a=0;a<D[i].length;a++){const p=D[i][a],A=D[i].filter(x=>x!==p),base=cost(D[i],i)+cost(D[j],j);
        if(used(D[j])+load(p)<=pace&&cost(A,i)+cost([...D[j],p],j)<base-1e-6){D[j]=[...D[j],p];D[i]=A;ok=true;break}
        let hit=false;
        for(const r of D[j]){const A2=[...A,r],B2=[...D[j].filter(x=>x!==r),p];
          if(used(A2)<=pace&&used(B2)<=pace&&cost(A2,i)+cost(B2,j)<base-1e-6){D[i]=A2;D[j]=B2;hit=ok=true;break}}
        if(hit)break}}}
  return{start:start||'',days:D.map(d=>orderDay(d).map(p=>p.id))}}
if(typeof module!=='undefined')module.exports={km,makePlan,orderDay,slotNames};
