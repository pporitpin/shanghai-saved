{
const $=s=>document.querySelector(s),main=$('#main'),sheet=$('#sheet');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const inFrame=self!==top;
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
const CATS=['먹거리','카페','명소','거리','쇼핑','사진'];
const I={bm:'<svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4.5L6 20z"/></svg>',look:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',map:'<svg viewBox="0 0 24 24"><path d="M12 21c4-4.6 6.5-7.9 6.5-11a6.5 6.5 0 0 0-13 0c0 3.1 2.5 6.4 6.5 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',cal:'<svg viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7"/></svg>'};

/* ── 저장: 클로드 페이지에서는 db, 직접 열면 이 브라우저 ── */
const S={saved:[],plan:null,tab:null,sel:null,cat:'전체',sort:'n',area:'',kind:'',q:'',ready:!inFrame};
let db=null;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('sh-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sh-'+k,JSON.stringify(v));return true}catch{return false}}};
const chain={};
function put(path,val){
  if(!db){if(!(path==='plan/current'?LS.set('plan',S.plan):LS.set('saved',S.saved)))toast('이 브라우저에는 저장할 수 없어요');return}
  const v=val&&JSON.parse(JSON.stringify(val));if(v&&path.startsWith('places/')){delete v.menu;delete v.sell;delete v.tip}
  chain[path]=(chain[path]||Promise.resolve()).then(()=>v?db.doc(path).set(v):db.doc(path).delete()).catch(()=>toast('저장하지 못했어요. 연결을 확인해 주세요'))}
const sortSaved=()=>S.saved.sort((a,b)=>(b.at||0)-(a.at||0));
async function boot(){
  if(inFrame){
    const slow=setTimeout(()=>{if(!S.ready){S.ready='err';render()}},10000);
    try{db=await self.claude?.use?.('db')??null}catch{}
    if(db){
      let a=0,b=0;const done=()=>{if(a&&b){clearTimeout(slow);S.ready=true}render()};
      const bad=()=>{clearTimeout(slow);if(S.ready!==true){S.ready='err';render()}};
      db.collection('places').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;S.saved=s.docs.map(d=>fresh({...d.data()}));sortSaved();a=1;done()},bad);
      db.doc('plan/current').onSnapshot(s=>{S.plan=s.exists?JSON.parse(JSON.stringify(s.data())):null;b=1;done()},bad);
      return}
    clearTimeout(slow);S.ready=true}
  S.saved=LS.get('saved',[]).map(fresh);S.plan=LS.get('plan',null);render()}

/* ── 고덕지도 링크 (lbs.amap.com URI API·앱 스킴 문서 기준) ── */
function gcj({lat,lng}){
  const a=6378245,ee=.00669342162296594323,P=Math.PI,x=lng-105,y=lat-35,{sin,cos,sqrt,abs}=Math;
  const w=(20*sin(6*x*P)+20*sin(2*x*P))*2/3;
  let dy=-100+2*x+3*y+.2*y*y+.1*x*y+.2*sqrt(abs(x))+w+(20*sin(y*P)+40*sin(y/3*P))*2/3+(160*sin(y/12*P)+320*sin(y*P/30))*2/3;
  let dx=300+x+2*y+.1*x*x+.1*x*y+.1*sqrt(abs(x))+w+(20*sin(x*P)+40*sin(x/3*P))*2/3+(150*sin(x/12*P)+300*sin(x/30*P))*2/3;
  const r=lat/180*P,m=1-ee*sin(r)**2,s=sqrt(m);
  return{lat:+(lat+dy*180/((a*(1-ee))/(m*s)*P)).toFixed(6),lng:+(lng+dx*180/(a/s*cos(r)*P)).toFixed(6)}}
const E=encodeURIComponent,exact=p=>p.lat&&!p.approx;
/* 클로드 페이지 안에서는 앱 바로 열기가 막힐 수 있어 기본은 웹 주소 */
const openBy=()=>LS.get('open',inFrame?'web':'app'),useApp=()=>(ios||android)&&openBy()==='app';
const intent=(scheme,rest,web)=>`intent://${rest}#Intent;scheme=${scheme};package=com.autonavi.minimap;S.browser_fallback_url=${E(web)};end`;
function searchUrl(p){
  const q=p.q||p.zh,web=`https://uri.amap.com/search?keyword=${E(q)}&city=310000&view=list&src=shanghai-saved&callnative=1`;
  if(!useApp())return web;
  return ios?`iosamap://poi?sourceApplication=shanghai-saved&name=${E(q)}&dev=0`:intent('androidamap',`poi?sourceApplication=shanghai-saved&keywords=${E(q)}&dev=0`,web)}
/* mode: bus·walk·car. from이 없으면 현재 위치에서 출발. 길찾기를 만들 수 없으면 null */
function routeUrl(to,mode='bus',from){
  const t={car:0,bus:1,walk:2}[mode],b=exact(to)&&gcj(to),a=from&&exact(from)&&gcj(from);
  const nm=p=>E(p.zh.replace(/,/g,' '));
  const web=b&&`https://uri.amap.com/navigation?${a?`from=${a.lng},${a.lat},${nm(from)}&`:''}to=${b.lng},${b.lat},${nm(to)}&mode=${mode}&src=shanghai-saved&callnative=1`;
  if(!useApp())return web||null;
  const s=from?(a?`&slat=${a.lat}&slon=${a.lng}&sname=${nm(from)}`:ios?`&sname=${E(from.q||from.zh)}`:''):'';
  if(ios)return`iosamap://path?sourceApplication=shanghai-saved${s}${b?`&dlat=${b.lat}&dlon=${b.lng}&dname=${nm(to)}`:`&dname=${E(to.q||to.zh)}`}&dev=0&t=${t}`;
  return b?intent('amapuri',`route/plan/?sourceApplication=shanghai-saved${s}&dlat=${b.lat}&dlon=${b.lng}&dname=${nm(to)}&dev=0&t=${t}`,web):null}
const A=(url,text,cls)=>`<a class="${cls}" href="${esc(url)}"${url.startsWith('https')||inFrame?' target="_blank" rel="noopener"':''}>${text}</a>`;
const routeA=(p,cls)=>{const u=routeUrl(p);return u?A(u,'길찾기',cls):''};

/* ── 화면 ── */
const title=p=>p.ko||p.zh,sells=p=>p.menu?p.menu.map(m=>m[0]).join(', '):p.sell||'',meta=p=>[p.ko?p.zh:'',p.area].filter(Boolean).join(' · ');
const what=p=>sells(p)||p.memo||'';
const EX=['','비슷한 예시 사진','다른 지점 사진'];
const img=(k,name)=>{const c=PHOTOS[k];return c?`<img class="th" src="photos/${c.f}.jpg" alt="${c.ex?EX[c.ex]:esc(name)}" loading="lazy" width="72" height="72">`:''};
const thumb=p=>img(p.id,title(p));
/* 가게 사진은 저작권이 있어 복사하지 않고, 이미지 검색으로 연결한다(중국에서도 열리는 Bing) */
const realA=p=>/먹거리|카페|쇼핑/.test(p.cat)?A(`https://www.bing.com/images/search?q=${E(`${p.zh} 上海`)}`,'매장 사진 찾아보기','txt'):'';
/* 저장해 둔 추천 장소에도 새로 넣은 정보가 보이게 */
const fresh=p=>{const r=!p.mine&&RECO.find(x=>x.id===p.id);return r?{...p,...r}:p};
const isSaved=id=>S.saved.some(p=>p.id===id),byId=id=>S.saved.find(p=>p.id===id)||RECO.find(p=>p.id===id);
const fmtD=(s,i)=>{const[y,m,d]=s.split('-').map(Number),t=new Date(y,m-1,d+i);return`${t.getMonth()+1}월 ${t.getDate()}일 ${'일월화수목금토'[t.getDay()]}요일`};
const weekday=(s,i)=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d+i).getDay()};
const planDays=()=>S.plan?S.plan.days.map(d=>(d.ids||d).filter(isSaved).map(byId)):[];
const filterBar=()=>`<div class="filter" role="group" aria-label="종류">${['전체',...CATS].map(c=>`<button data-cat="${c}" aria-pressed="${S.cat===c}">${c}</button>`).join('')}</div>`;
const inCat=p=>S.cat==='전체'||S.cat===p.cat||(S.cat==='사진'&&p.pic);
/* 검색: 한국어·중국어·영어 이름, 메뉴, 파는 것, 동네 */
const norm=t=>String(t||'').toLowerCase().replace(/[\s·()（）]/g,'');
const HAY=new Map(),hay=(p,k)=>{const base=[p.ko,p.zh,p.area,p.memo,p.cat,p.sell,p.k,p.q,p.d,ALIAS[k],CATWORD[p.cat||'쇼핑'],...(p.menu||[]).flat()].join('|');let h=HAY.get(base);
  if(!h){const t=norm(base),r=t+'|'+SAME.filter(g=>g.some(w=>t.includes(norm(w)))).flat().map(norm).join('|');HAY.set(base,h=[r,fold(r)])}return h};
/* 한글을 치는 도중의 낱자(양꼬ㅊ)는 빼고 찾는다. 낱말은 모두 들어 있어야 한다 */
const words=()=>S.q.trim().split(/\s+/).map(norm).filter(Boolean).map((w,i,a)=>i===a.length-1&&w.length>1?w.replace(/[ㄱ-ㅎㅏ-ㅣ]$/,''):w).filter((w,i,a)=>a.length<2||!/^(상하이|상해|추천)$/.test(w));
const byN=(a,b)=>(b.n||0)-(a.n||0);
const find=(l,k=p=>p.id)=>{const w=words();return l.filter(p=>{const[h,f]=hay(p,k(p));const hit=x=>h.includes(x)||x.length>1&&f.includes(fold(x));return w.every(x=>hit(x)||/^(상하이|상해)../.test(x)&&hit(x.replace(/^(상하이|상해)/,'')))}).sort(byN)};
const row=p=>`<li class="row">${thumb(p)}<button class="b" data-open="${esc(p.id)}"><b>${esc(title(p))}</b><small>${esc(p.ko?p.zh:p.area)}${p.n?` · ${p.n}명 소개`:''}</small><small>${esc(what(p))}</small></button><button class="ic" data-save="${esc(p.id)}" aria-pressed="${isSaved(p.id)}" aria-label="${esc(title(p))} 저장">${I.bm}</button></li>`;
const itemRow=(p,i)=>`<li class="row">${img('i-'+p.id,p.ko)}<button class="b" data-item="${p.id}"><b>${i==null?'':i+1+'. '}${esc(p.ko)}</b><small>${esc(p.zh)} · ${p.n}명 소개</small><small>${esc(p.price||p.d)}</small></button></li>`;
/* 동네·종류로 거르기. 쇼핑은 '사 올 것'을 거르고, 그 물건을 파는 가게만 남긴다 */
const inKind=(id,k=S.kind)=>!k||(KIND[S.cat]?.[k]||'').split(' ').includes(id);
const shopItems=p=>ITEMS.filter(i=>i.at.includes(p.id));
const places=(area=S.area,kind=S.kind)=>RECO.filter(p=>inCat(p)&&(!area||p.area===area)&&(!kind||(S.cat==='쇼핑'?shopItems(p).some(i=>inKind(i.id,kind)):inKind(p.id,kind))));
const goods=(area=S.area,kind=S.kind)=>S.cat!=='쇼핑'?[]:ITEMS.filter(i=>inKind(i.id,kind)&&(!area||i.at.some(a=>RECO.find(p=>p.id===a)?.area===area)));
const isMany=()=>S.cat==='전체'&&!S.area&&S.sort==='n';
const todoList=()=>places().filter(p=>(!isMany()||p.n>3)&&!isSaved(p.id));
const pickBar=()=>{const sel=(k,label,opts)=>`<label class="pk${S[k]&&S[k]!=='n'?' on':''}"><span aria-hidden="true">${esc(opts.find(o=>o[0]===S[k])?.[1]||opts[0][1])}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg><select data-pk="${k}" aria-label="${label}">${opts.map(([v,t])=>`<option value="${esc(v)}"${S[k]===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
  const areas=[...Object.keys(AREAS),'여러 지점'].filter(a=>places(a).length||goods(a).length),kinds=Object.keys(KIND[S.cat]||{}).filter(k=>places(S.area,k).length||goods(S.area,k).length);
  return`<div class="picks">${sel('sort','순서',[['n','소개 많은 순'],['area','동네별']])}${kinds.length?sel('kind','종류',[['','모든 종류'],...kinds.map(k=>[k,k])]):''}${sel('area','동네',[['','모든 동네'],...areas.map(a=>[a,a])])}</div>`};
function lookList(){
  if(S.q.trim()){const ids=new Set(RECO.map(p=>p.id)),l=find([...S.saved.filter(p=>!ids.has(p.id)),...RECO]),it=find(ITEMS,i=>'i-'+i.id);
    return(it.length?`<h3 class="group">사 올 것 ${it.length}</h3><ul>${it.map(p=>itemRow(p)).join('')}</ul>`:'')+(l.length?`<h3 class="group">장소 ${l.length}</h3><ul>${l.map(row).join('')}</ul>`:'')+
      `<div style="padding:24px">${l.length||it.length?'':'<p class="sub" style="margin:0 0 12px">여기에는 아직 없는 곳이에요.</p>'}${A(searchUrl({zh:S.q.trim()}),'고덕지도에서 찾기','txt')}</div>`}
  const shop=S.cat==='쇼핑',list=places().sort(byN),it=goods(),hot=list.filter(p=>p.n),rest=list.filter(p=>!p.n),ul=l=>`<ul>${l.map(row).join('')}</ul>`;
  const byArea=[...Object.keys(AREAS),'여러 지점'].map(a=>{const l=list.filter(p=>p.area===a);return l.length?`<h3 class="group">${a}</h3>${ul(l)}`:''}).join('');
  return pickBar()+(it.length?`<h2 style="padding:20px 24px 0">많이 사 오는 것 ${it.length}</h2><p class="t7" style="padding:4px 24px 8px">글쓴이 ${WRITERS}명 가운데 많이 소개한 순이에요. 판매량 순위는 아니에요. 값은 글에 적힌 값이라 달라질 수 있어요.</p><ul>${it.map(itemRow).join('')}</ul>`:'')+
    (shop&&list.length?`<h2 style="padding:36px 24px 0">사는 곳 ${list.length}</h2>${S.sort==='n'?'<p class="t7" style="padding:4px 24px 8px">많이 소개한 곳부터예요</p>':''}`:'')+
    (S.sort==='area'?byArea:shop?ul(list):(hot.length?`<h3 class="group">글쓴이 ${WRITERS}명이 많이 소개한 순 · ${hot.length}곳</h3>${ul(hot)}`:'')+(rest.length?`<h3 class="group">모은 글에는 없던 곳 · ${rest.length}곳</h3>${ul(rest)}`:''))+
    `<p class="t7" style="padding:28px 24px 0">2023년 이후 한국어 여행 글 ${POSTS}개를 모아, 협찬·광고로 확인된 글은 빼고, 한 사람이 여러 번 써도 한 번만 셌어요. 저장 수는 아니에요. 문 여는 시간과 지점은 고덕지도에서 확인해 주세요. 위치 자료 © OpenStreetMap</p><button class="txt grey" style="margin:0 24px" data-credits>사진 출처</button>`}
const lookCta=()=>{if(S.q.trim())return'';const n=todoList().length;return n?`<div class="two"><button class="btn weak" data-add>직접 추가</button><button class="btn" data-all>${n}곳 모두 저장</button></div>`:'<button class="btn weak" data-add>직접 추가하기</button>'};
const setCta=c=>{$('#cta').innerHTML=c;$('#cta').hidden=!c||S.ready!==true};
function render(){
  const tab=S.tab||(S.saved.length?'saved':'look');
  $('#tabs').innerHTML=[['saved','저장',I.bm],['look','둘러보기',I.look],['map','지도',I.map],['plan','일정',I.cal]].map(([k,t,i])=>`<button data-tab="${k}" ${k===tab?'aria-current="page"':''}>${i}${t}</button>`).join('');
  if(tab!=='map')MapView.stop();
  let h='',cta='';
  if(S.ready!==true)h=`<div class="empty"><h1>${S.ready==='err'?'저장한 곳을 불러오지 못했어요':'불러오는 중이에요'}</h1><p class="sub">${S.ready==='err'?'연결을 확인하고 페이지를 다시 열어 주세요.':'잠시만 기다려 주세요.'}</p></div>`;
  else if(tab==='look'){
    h=`<header><div><h1>상하이에서 많이 가는 곳</h1><p class="sub">저장해 두면 고덕지도로 바로 열 수 있어요</p></div></header><div class="find">${I.look}<input id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="찾기" placeholder="가게, 메뉴, 살 것 찾기" value="${esc(S.q)}"></div><div class="links" style="padding:0 24px;margin:4px 0 0"><button class="txt" data-delivery>배달 시키는 법</button><button class="txt" data-cat="쇼핑">많이 사 오는 것 ${ITEMS.length}</button></div>${filterBar()}<div id="list">${lookList()}</div>`;
    cta=lookCta()}
  else if(tab==='saved'){
    const list=S.saved.filter(inCat);
    if(S.sel&&S.saved.length){const all=list.length&&list.every(p=>S.sel.has(p.id)),n=S.sel.size;
      h=`<header><div><h1>지울 곳 고르기</h1></div>${list.length?`<button class="txt" data-selall>${all?'선택 풀기':'모두 고르기'}</button>`:''}</header>${filterBar()}`+
        (list.length?`<ul>${list.map(p=>`<li><label class="row ck">${thumb(p)}<span class="b"><b>${esc(title(p))}</b><small>${esc(meta(p))}</small></span><input type="checkbox" data-sel="${esc(p.id)}" ${S.sel.has(p.id)?'checked':''}></label></li>`).join('')}</ul>`:'<p class="empty sub">이 종류로 저장한 곳이 없어요.</p>');
      cta=`<div class="two"><button class="btn weak" data-selend>취소</button><button class="btn" data-seldel ${n?'':'disabled'}>${n?`${n}곳 지우기`:'지우기'}</button></div>`}
    else{
    h=S.saved.length?`<header><div><h1>저장한 곳 ${S.saved.length}</h1></div><div class="links" style="margin:0;flex-wrap:nowrap"><button class="txt grey" data-pickdel>지우기</button><button class="txt grey" data-more>공유·옮기기</button></div></header>${filterBar()}`+
      (list.length?`<ul class="saved">${list.map(p=>`<li><div class="top">${thumb(p)}<button class="b" data-open="${esc(p.id)}"><b>${esc(title(p))}</b><small>${esc(meta(p))}</small><small>${esc(what(p))}</small></button></div><div class="acts">${A(searchUrl(p),'고덕에서 보기','txt')}${routeA(p,'txt')}</div></li>`).join('')}</ul>`:'<p class="empty sub">이 종류로 저장한 곳이 없어요.</p>')
      :`<div class="empty"><h1>아직 저장한 곳이 없어요</h1><p class="sub">둘러보기에서 고르거나, 고덕지도·샤오훙수에서 본 곳을 직접 추가해 보세요.</p><button class="btn weak" data-tab="look">둘러보기</button><button class="txt grey" data-more>다른 기기에서 가져오기</button></div>`;
    cta='<button class="btn" data-add>직접 추가하기</button>'}}
  else if(tab==='map'){drawMap();$('#cta').hidden=true;return}
  else h=planView(),cta=S.saved.length&&!S.plan?'<button class="btn" data-make>일정 짜기</button>':'';
  const fx=$('.filter')?.scrollLeft||0;main.innerHTML=h;if($('.filter'))$('.filter').scrollLeft=fx;setCta(cta)}
let mapBy='saved',picked=null;
function mapList(){if(mapBy==='all'){const ids=new Set(RECO.map(p=>p.id));return[...RECO.map(p=>({...p,dim:!isSaved(p.id)})),...S.saved.filter(p=>!ids.has(p.id))]}
  if(mapBy==='saved')return S.saved;return planDays()[+mapBy]||[]}
function drawMap(){const days=planDays();if(mapBy!=='all'&&mapBy!=='saved'&&!days[+mapBy])mapBy='saved';if(mapBy==='saved'&&!S.saved.length)mapBy='all';
  const tabs=[...(S.saved.length?[['saved','저장한 곳']]:[]),['all','추천 전체'],...days.map((_,i)=>[String(i),`${i+1}일차`])];
  main.innerHTML=`<div id="map"><h1 hidden>지도</h1><div class="filter" role="group" aria-label="지도에 볼 것">${tabs.map(([k,t])=>`<button data-mapby="${k}" aria-pressed="${mapBy===k}">${t}</button>`).join('')}</div><div class="box"><canvas aria-label="상하이 지도. 점을 누르면 장소가 나와요"></canvas><span class="osm">© OpenStreetMap</span><div class="zoom"><button data-zoom="1.6" aria-label="확대"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button data-zoom=".625" aria-label="축소"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button data-fit aria-label="전체 보기"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div><div id="pick"></div></div></div>`;
  MapView.mount($('#map canvas'),pick);const l=mapList();MapView.setPins(l,mapBy!=='saved'&&mapBy!=='all');
  if(!drawMap.seen){drawMap.seen=1;MapView.fit()}
  if(picked&&!l.some(p=>p.id===picked))picked=null;MapView.select(picked);pick(picked)}
function pick(id){picked=id;const el=$('#pick'),p=id&&byId(id);if(!el)return;
  if(!p){const miss=mapList().filter(x=>x.lat==null).length;el.innerHTML=miss?`<p class="osm" style="top:auto;bottom:8px;font-size:13px;line-height:19.5px">지점이 여러 개인 ${miss}곳은 지도에 없어요</p>`:'';return}
  el.innerHTML=`<div class="pick"><div class="top">${thumb(p)}<button class="b" data-open="${esc(id)}"><b>${esc(title(p))}</b><span class="t7" style="display:block">${esc(what(p)||p.area)}</span>${p.approx?'<span class="t7" style="display:block">지도에는 대략 위치로 표시했어요</span>':''}</button></div><div class="acts">${A(searchUrl(p),'고덕에서 보기','txt')}${routeA(p,'txt')}${isSaved(id)?'':`<button class="txt" data-save="${esc(id)}">저장하기</button>`}</div></div>`}
function planView(){
  if(!S.saved.length)return`<div class="empty"><h1>먼저 갈 곳을 저장해 주세요</h1><p class="sub">저장한 곳을 가까운 곳끼리 묶어 일정으로 짜드려요.</p><button class="btn" data-tab="look">둘러보기</button></div>`;
  if(!S.plan)return`<div class="empty"><h1>저장한 ${S.saved.length}곳으로<br>일정을 짜볼까요?</h1><p class="sub">가까운 곳끼리 하루로 묶고, 자리가 모자라면 많이 가는 곳부터 넣어요. 야경은 밤에, 식당은 끼니때에 맞춰요.</p></div>`;
  const days=planDays(),inPlan=new Set(days.flat().map(p=>p.id)),left=S.saved.filter(p=>!inPlan.has(p.id)),st=S.plan.start;
  return`<header><div><h1>${days.length>1?`${days.length-1}박 ${days.length}일`:'하루'} 일정</h1><p class="sub">누르면 순서와 날짜를 바꿀 수 있어요</p></div></header>
  <div class="links" style="padding:0 24px;margin:0"><button class="txt" data-make>다시 짜기</button><button class="txt" data-copyplan>일정 복사</button></div>`+
  days.map((d,i)=>{const sl=slotNames(d);
    return`<section class="day"><h2>${i+1}일차</h2>${st?`<p class="t7">${fmtD(st,i)}</p>`:''}${d.length?`<ol>${d.map((p,j)=>{const n=d[j+1],u=n&&routeUrl(n,km(p,n)<1.2?'walk':'bus',p),off=st&&p.closed?.includes(weekday(st,i));
      return`<li class="stop"><i>${j+1}</i><div><button class="b" data-stop="${esc(p.id)}"><b>${esc(title(p))}</b><span class="t7">${sl[j]} · ${esc(p.ko?p.zh:p.area)}</span>${off?'<span class="t7 warn" style="display:block">이날은 쉬는 날이에요</span>':''}</button><div class="leg">${A(searchUrl(p),'고덕에서 보기','txt')}${j===0?routeA(p,'txt').replace('>길찾기<','>여기로 길찾기<'):''}${u?A(u,'다음으로 길찾기','txt'):''}${n&&p.lat!=null&&n.lat!=null?`<span class="t7">직선 ${p.approx||n.approx?'약 ':''}${km(p,n).toFixed(1)}km</span>`:''}</div></div></li>`}).join('')}</ol>`:'<p class="sub">아직 비어 있어요.</p>'}</section>`}).join('')+
  (left.length?`<section class="day"><h2>아직 안 넣은 곳</h2><ul class="saved" style="padding:0">${left.map(p=>`<li><button class="b" data-stop="${esc(p.id)}"><b>${esc(title(p))}</b><small>${esc(p.area)} · 눌러서 날짜 고르기</small></button></li>`).join('')}</ul></section>`:'')}

/* ── 시트 ── */
let draft=null;
function open(h){sheet.innerHTML=h;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const close=()=>{draft=null;sheet.close()};
sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
sheet.addEventListener('close',()=>draft=null);
let tt;function toast(m,act,fn){const t=$('#toast');clearTimeout(tt);t.textContent='';t.append(Object.assign(document.createElement('span'),{textContent:m}));
  if(act)t.append(Object.assign(document.createElement('button'),{textContent:act,onclick(){t.hidden=true;fn()}}));
  (sheet.open?sheet:document.body).append(t);t.hidden=false;tt=setTimeout(()=>t.hidden=true,act?5000:3000)}
sheet.addEventListener('close',()=>document.body.append($('#toast')));
function placeSheet(id){const p=byId(id);if(!p)return;const mode=m=>routeUrl(p,m),on=isSaved(id),r=mode('bus');
  open(`<h2>${esc(title(p))}</h2><p class="t7">${esc([p.area,p.memo].filter(Boolean).join(' · '))}</p>${thumb(p)?`<div class="ph">${thumb(p)}<div><p class="zh" lang="zh">${esc(p.zh)}</p>${PHOTOS[p.id].ex?`<p class="t7">${EX[PHOTOS[p.id].ex]}이에요</p>`:''}${realA(p)}</div></div>`:p.ko?`<p class="zh" lang="zh">${esc(p.zh)}</p>${realA(p)}`:''}${p.menu?`<ul class="menu" aria-label="대표 메뉴">${p.menu.map(m=>`<li><span>${esc(m[0])}</span><span lang="zh">${esc(m[1])}</span></li>`).join('')}</ul><p class="t7" style="margin-bottom:16px">대표 메뉴예요. 주문할 때 중국어를 보여주세요. 지점이나 철에 따라 없을 수 있어요.</p>`:p.sell?`<p style="margin:12px 0 16px">파는 것: ${esc(p.sell)}</p>`:'<div style="height:16px"></div>'}${p.tip?`<p class="sub">${esc(p.tip)}</p>`:''}${p.addr?`<p class="sub">${esc(p.addr)}</p>`:''}
  ${A(searchUrl(p),'고덕에서 보기','btn')}
  ${r?`<p class="t7" style="margin-top:20px">지금 있는 곳에서 길찾기</p><div class="links" style="margin:0">${A(r,'지하철·버스','txt')}${A(mode('walk'),'걷기','txt')}${A(mode('car'),'택시·차','txt')}</div>`:'<p class="t7" style="margin-top:12px">정확한 위치가 없어서 고덕에서 찾은 뒤 路线(길찾기)을 눌러 주세요.</p>'}
  <div class="links">${p.lat!=null&&(isSaved(id)||!p.mine)?`<button class="txt grey" data-onmap="${esc(id)}">지도에서 보기</button>`:''}<button class="txt grey" data-copyname="${esc(id)}">중국어 이름 복사</button>${/^https:\/\//.test(p.link||'')?A(p.link,'저장한 링크 열기','txt grey'):''}${on&&p.mine?`<button class="txt grey" data-edit="${esc(id)}">고치기</button>`:''}${on?`<button class="txt red" data-del="${esc(id)}">저장 해제</button>`:''}</div>
  ${on?'<button class="btn grey" data-close>닫기</button>':`<button class="btn weak" data-save="${esc(id)}">저장하기</button>`}`)}
function stopSheet(id){const p=byId(id),days=planDays(),i=days.findIndex(d=>d.some(x=>x.id===id)),j=i<0?-1:days[i].findIndex(x=>x.id===id);
  open(`<h2>${esc(title(p))}</h2><p class="t7">${i<0?'아직 일정에 없어요':`${i+1}일차 ${j+1}번째`}</p>
  ${i>=0?`<div class="links">${j>0?`<button class="txt" data-mv="${esc(id)}" data-d="${i}" data-j="${j-1}">위로</button>`:''}${j<days[i].length-1?`<button class="txt" data-mv="${esc(id)}" data-d="${i}" data-j="${j+1}">아래로</button>`:''}<button class="txt red" data-mv="${esc(id)}" data-d="-1">일정에서 빼기</button></div>`:''}
  <p class="t7" style="margin-top:16px">${i<0?'넣을 날':'다른 날로 옮기기'}</p><div class="links" style="margin:0">${days.map((_,k)=>k===i?'':`<button class="txt" data-mv="${esc(id)}" data-d="${k}" data-j="99">${k+1}일차</button>`).join('')}</div>
  <div class="two" style="margin-top:16px"><button class="btn grey" data-close>닫기</button><button class="btn weak" data-open="${esc(id)}">장소 보기</button></div>`)}
const F=(k,label,ph,extra='')=>`<label>${label}<input id="f-${k}" data-f="${k}" value="${esc(draft[k])}" placeholder="${ph}" autocomplete="off" ${extra}></label>`;
const sel=(k,label,o)=>`<label>${label}<select id="f-${k}" data-f="${k}">${o.map(v=>`<option${v===draft[k]?' selected':''}>${v}</option>`).join('')}</select></label>`;
function addSheet(d){draft=d||{zh:'',ko:'',cat:'먹거리',area:'인민광장',memo:'',paste:''};
  open(`<h2>${draft.id?'장소 고치기':'장소 추가하기'}</h2>${draft.id?'':`<label>공유한 글 붙여넣기<textarea id="f-paste" data-f="paste" placeholder="고덕지도나 샤오훙수에서 복사한 글을 넣으면 이름을 찾아드려요">${esc(draft.paste)}</textarea></label>`}
  ${F('zh','중국어 이름','예: 佳家汤包','lang="zh"')}${F('ko','내가 알아볼 이름 (선택)','예: 샤오룽바오집')}<div class="two">${sel('cat','종류',CATS)}${sel('area','동네',Object.keys(AREAS))}</div>${F('memo','메모 (선택)','예: 점심에 가기')}
  <p class="t7" style="margin-top:12px">동네는 일정에서 가까운 곳끼리 묶을 때 써요.</p><button class="btn" data-submit>저장하기</button><button class="btn grey" data-close>닫기</button>`)}
/* 공유 글에서 이름·주소·링크·동네 찾기 */
function parseShare(s){
  const link=(s.match(/https:\/\/[^\s，。）)】]+/)||[])[0]||'',body=s.replace(/https?:\/\/\S+/g,'\n');
  const lines=body.split(/\n+/).map(x=>x.trim()).filter(x=>/[\u4e00-\u9fff]/.test(x));
  const isAddr=x=>/(路|街|道|弄).*\d+.*号|\d+(号|弄)|^上海市|区.+(路|街)/.test(x);
  let zh=(body.match(/【([^】]+)】/)||[])[1]||lines.find(x=>!isAddr(x))||'';
  zh=zh.split(/\s[-|｜]\s|\s*[|｜]\s*/)[0].replace(/^(我在|分享|地点)[:：]?/,'').trim().slice(0,40);
  const addr=(lines.find(x=>isAddr(x)&&x!==zh)||'').replace(/^地址[:：]\s*/,'').slice(0,80);
  const hit=[[/武康|安福|五原|乌鲁木齐|湖南路|复兴西/,'우캉루·안푸루'],[/豫园|城隍|老北门|方浜/,'예원'],[/新天地|马当|淮海中|思南|田子坊|泰康|瑞金|进贤/,'신톈디·화이하이루'],[/南京西|静安寺|巨鹿|愚园|茂名|铜仁|常德/,'징안쓰·난징시루'],[/黄河路|人民广场|云南南|西藏中/,'인민광장'],[/南京东|外滩|四川中|中山东|福州路|北京东/,'와이탄·난징동루'],[/前滩/,'첸탄'],[/陆家嘴|世纪大道|浦东/,'루자쭈이·푸둥'],[/徐家汇|龙腾|西岸|天平|衡山/,'쉬자후이·웨스트번드'],[/虹口|北外滩|四川北/,'훙커우·북와이탄'],[/普陀|莫干山|苏州河|长寿/,'쑤저우허·푸퉈'],[/虹桥|七宝|闵行/,'훙차오·치바오'],[/迪士尼/,'디즈니랜드'],[/朱家角/,'주자자오']].find(([r])=>r.test(zh+addr));
  return{zh,addr,link,area:hit&&hit[1]}}
let pf={start:'',days:3,pace:4};
function makeSheet(){if(S.plan)pf={start:S.plan.start||'',days:S.plan.days.length,pace:S.plan.pace||4};drawMake()}
function drawMake(){const n=pf.days,seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,t])=>`<button data-pf="${k}" data-v="${v}" aria-pressed="${pf[k]===v}">${t}</button>`).join('')}</div>`;
  open(`<h2>일정 짜기</h2><p class="t7">저장한 ${S.saved.length}곳을 나눠 담을게요</p><label>며칠 동안 가요?</label>${seg('days',[1,2,3,4,5,6,7].map(v=>[v,v+'일']))}<label>하루에 몇 곳이 좋아요?</label>${seg('pace',[[3,'3곳'],[4,'4곳'],[5,'5곳'],[6,'6곳']])}
  <label>첫날 (선택)<input type="date" id="pf-start" value="${esc(pf.start)}"></label>${S.plan?'<p class="t7" style="margin-top:12px">지금 일정은 새 일정으로 바뀌어요.</p>':''}<button class="btn" data-go>${n}일 일정 만들기</button><button class="btn grey" data-close>닫기</button>`)}
function moreSheet(){open(`${inFrame||location.protocol!=='https:'?'':'<h2>앱 공유하기</h2><p class="sub">받은 사람은 자기 폰에 따로 저장돼요. 내 목록은 보이지 않아요.</p><button class="btn weak" data-share style="margin-bottom:28px">앱 링크 보내기</button>'}<h2>목록 옮기기</h2><p class="sub">저장한 곳과 일정을 글자로 복사해 다른 기기나 친구에게 보낼 수 있어요.</p><button class="btn weak" data-export>전체 복사하기</button><label>받은 글 붙여넣기<textarea id="imp"></textarea></label><button class="btn" data-import>가져오기</button>
  ${ios||android?`<label>고덕지도 여는 방법${inFrame?' (바로 열기는 이 화면에서 막힐 수 있어요)':''}</label><div class="seg">${[['app','바로 열기'],['web','브라우저 거치기']].map(([v,t])=>`<button data-openby="${v}" aria-pressed="${openBy()===v}">${t}</button>`).join('')}</div>`:''}<button class="btn grey" data-close>닫기</button>`)}

function itemSheet(id){const p=ITEMS.find(x=>x.id===id),c=PHOTOS['i-'+id];if(!p)return;
  open(`<h2>${esc(p.ko)}</h2><div class="ph">${img('i-'+id,p.ko)}<div><p class="zh" lang="zh">${esc(p.zh)}</p>${c?.ex?`<p class="t7">${EX[c.ex]}이에요</p>`:''}</div></div>
  <p style="margin:16px 0 0">${esc(p.d)}</p>${p.price?`<p class="t7" style="margin-top:4px">${esc(p.price)} (글에 적힌 값)</p>`:''}
  <h3 class="group" style="padding:24px 0 4px">파는 곳</h3><ul class="menu" style="margin:0">${p.at.map(byId).filter(Boolean).map(x=>`<li style="align-items:center"><button class="b" style="flex:1" data-open="${x.id}"><b>${esc(x.ko)}</b><br><span class="t7" style="font-weight:400">${esc(x.area)}</span></button>${A(searchUrl(x),'고덕에서 보기','txt')}</li>`).join('')}</ul>${p.etc?`<p class="t7" style="margin-top:8px">그 밖에 ${esc(p.etc)}에서도 팔아요.</p>`:''}
  <button class="btn weak" data-copytext="${esc(p.zh)}">중국어 이름 복사</button><button class="btn grey" data-close>닫기</button>`)}
/* 배달: 자료마다 다른 부분은 다르다고 적는다 (출처 README) */
const STEPS=[['떠나기 전에 준비해요','알리페이(支付宝)를 깔고 여권 인증과 카드 등록을 마쳐 두세요. 메이퇀은 해외 카드를 바로 받지 않아서 알리페이나 위챗페이로 내요.'],['알리페이에서 메이퇀을 열어요','알리페이 검색창에 美团을 넣고 미니프로그램을 열어요. 앱을 따로 깔지 않아도 돼요. 안에서 外卖(배달)를 누르세요.'],['호텔 주소를 중국어로 넣어요','호텔 예약 확인서의 중국어 주소를 복사해 붙이고 건물 동과 방 번호까지 적어요. 프런트에 중국어 주소를 써 달라고 해도 돼요.'],['가게와 메뉴를 골라요','사진을 보고 담으면 돼요. 가게 이름을 중국어로 검색하면 빨라요. 必选이 보이면 꼭 하나를 골라야 담겨요.'],['메모를 남기고 결제해요','备注(메모)에 아래 문구를 붙여 넣고 결제하세요. 보통 25~40분 걸려요.'],['로비에서 받아요','호텔은 프런트나 로비에서 받는 곳이 많아요. 봉투에 붙은 가게 이름과 주문 번호를 확인하세요.']];
const WORDS=[['起送','최소 주문 금액'],['配送费','배달비'],['包装费','포장비'],['月售','한 달 판매량'],['套餐','세트'],['不辣','안 맵게'],['微辣','조금 맵게'],['不要香菜','고수 빼주세요'],['已送达','배달 완료']];
const SAY=[['호텔 프런트에 맡겨 주세요','请放在酒店前台，谢谢。'],['전화 대신 문자 주세요','请发短信，不要打电话，谢谢。'],['저는 외국인이라 중국어를 못해요','我是外国人，不会说中文。'],['젓가락 두 개 주세요','请给两双筷子。']];
function deliverySheet(){open(`<h2>배달 시키는 법</h2><p class="sub">알리페이 안의 메이퇀(美团)이 가장 간단해요</p><ol class="steps">${STEPS.map((x,i)=>`<li class="stop"><i>${i+1}</i><div style="padding-bottom:16px"><b>${x[0]}</b><p class="t7" style="font-size:15px;line-height:22.5px;color:var(--g700)">${x[1]}</p></div></li>`).join('')}</ol>
  <button class="btn weak" data-copytext="美团">美团 복사하기</button>
  <h3 class="group" style="padding:28px 0 4px">메모에 붙여 넣을 말</h3><ul class="menu" style="margin:0">${SAY.map(x=>`<li style="align-items:center"><span>${x[0]}<br><b lang="zh" style="font-weight:600">${x[1]}</b></span><button class="txt" data-copytext="${x[1]}">복사</button></li>`).join('')}</ul>
  <h3 class="group" style="padding:28px 0 4px">화면에 나오는 말</h3><ul class="menu" style="margin:0">${WORDS.map(x=>`<li><span>${x[1]}</span><span lang="zh">${x[0]}</span></li>`).join('')}</ul>
  <h3 class="group" style="padding:28px 0 4px">미리 알아 두세요</h3><p>한국 번호로 되는지는 안내마다 달라요. 가입이 되더라도 배달 기사가 전화를 못 걸 수 있어요. 중국 번호가 없으면 위 메모를 꼭 남기고, 안 되면 프런트에 부탁하세요.</p><p style="margin:8px 0 12px">카페는 밤늦게 배달이 안 되는 곳이 많아요. 야식은 10시 전에 시키는 게 좋다는 후기가 있어요.</p><p class="t7" style="margin-bottom:8px">2026년 안내 글을 모아 정리했어요. 앱 화면은 바뀔 수 있어요.</p><button class="btn grey" data-close>닫기</button>`)}
function creditSheet(){const L=[...RECO.map(p=>[p.id,p.ko]),...ITEMS.map(p=>['i-'+p.id,p.ko])],G={};for(const[k,n]of L){const c=PHOTOS[k];if(c)(G[c.f]??={c,n:[]}).n.includes(n)||G[c.f].n.push(n)}
  open(`<h2>사진 출처</h2><p class="sub">위키미디어 공용의 무료 라이선스 사진을 잘라서 썼어요.</p><ul class="menu">${Object.values(G).map(({c,n})=>`<li style="display:block"><b>${esc(n.join(', '))}</b><br><span class="t7" style="font-weight:400">${esc(c.by||'작성자 미상')} · ${c.licurl?`<a href="${esc(c.licurl)}" target="_blank" rel="noopener">${esc(c.lic)}</a>`:esc(c.lic)} · <a href="${esc(c.page)}" target="_blank" rel="noopener">원본</a></span></li>`).join('')}</ul><button class="btn grey" data-close>닫기</button>`)}

/* ── 동작 ── */
async function shareApp(){const url=location.origin+location.pathname;if(navigator.share){try{await navigator.share({title:'상하이 저장',url})}catch{}}else copy(url,'링크를 복사했어요')}
const savePlan=p=>{S.plan=p;put('plan/current',p)};
/* db에는 배열 속 배열 대신 {ids:[…]}로 담는다 */
const wrapDays=d=>d.map(x=>({ids:x}));
function save(p,i=0){if(!isSaved(p.id))S.saved.unshift({...p,at:Date.now()+i});put('places/'+p.id,S.saved.find(x=>x.id===p.id))}
function unsave(id){const p=S.saved.find(x=>x.id===id);if(!p)return;S.saved=S.saved.filter(x=>x.id!==id);put('places/'+id,null);render();
  toast('저장을 해제했어요','되돌리기',()=>{if(isSaved(id))return;S.saved.push(p);sortSaved();put('places/'+id,p);render()})}
function delSheet(){const l=S.saved.filter(p=>S.sel?.has(p.id));if(!l.length)return;const inPlan=planDays().flat().filter(p=>S.sel.has(p.id)).length;
  open(`<h2>${l.length===S.saved.length?`저장한 ${l.length}곳을 모두`:`${l.length}곳을`} 지울까요?</h2><p class="sub">${esc(l.slice(0,3).map(title).join(', '))}${l.length>3?` 외 ${l.length-3}곳`:''}${inPlan?`<br>일정에 넣은 ${inPlan}곳도 일정에서 빠져요.`:''}</p><button class="btn" data-delok>지우기</button><button class="btn grey" data-close>그대로 두기</button>`)}
function delMany(){const l=S.saved.filter(p=>S.sel?.has(p.id)),ids=new Set(l.map(p=>p.id));S.saved=S.saved.filter(p=>!ids.has(p.id));ids.forEach(id=>put('places/'+id,null));S.sel=null;S.tab='saved';S.cat='전체';close();render();scrollTo(0,0);
  toast(`${l.length}곳을 지웠어요`,'되돌리기',()=>{const back=l.filter(p=>!isSaved(p.id));S.saved.push(...back);sortSaved();back.forEach(p=>put('places/'+p.id,p));render()})}
async function copy(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch{open(`<h2>아래 글을 복사해 주세요</h2><textarea readonly style="min-height:240px">${esc(t)}</textarea><button class="btn grey" data-close>닫기</button>`)}}
const planText=()=>planDays().map((d,i)=>`${i+1}일차${S.plan.start?` (${fmtD(S.plan.start,i)})`:''}\n`+d.map((p,j)=>`${j+1}. ${p.ko?`${p.ko} ${p.zh}`:p.zh}`).join('\n')).join('\n\n');
function submit(){const zh=draft.zh.trim();if(!zh){toast('중국어 이름을 넣어 주세요');$('#f-zh').focus();return}
  const[lat,lng]=AREAS[draft.area],c=draft.cat,old=draft.id&&S.saved.find(x=>x.id===draft.id);
  if(!old&&S.saved.some(p=>p.zh===zh)){toast('이미 저장한 곳이에요');return}
  const p={...(old||{}),id:draft.id||'u'+Date.now().toString(36),mine:true,approx:1,zh,ko:draft.ko.trim(),cat:c,area:draft.area,memo:draft.memo.trim(),lat,lng,slot:c==='먹거리'?'meal':'',addr:draft.addr||'',link:draft.link||'',at:old?.at||Date.now()};
  if(old)Object.assign(old,p);else S.saved.unshift(p);put('places/'+p.id,p);close();S.tab='saved';S.cat='전체';render();toast('저장했어요')}
function importText(t){let o;try{o=JSON.parse(t)}catch{}
  if(!o||!Array.isArray(o.saved)){toast('복사한 글 전체를 붙여넣어 주세요');return}
  let n=0;const str=(v,m)=>typeof v==='string'?v.slice(0,m):'';
  for(const r of o.saved){if(!r||typeof r.zh!=='string'||!/^[\w-]{1,40}$/.test(r.id)||isSaved(r.id))continue;
    const k=RECO.find(p=>p.id===r.id),area=AREAS[r.area]?r.area:'인민광장';
    const p=k?{...k}:{id:r.id,mine:true,approx:1,zh:str(r.zh,40),ko:str(r.ko,40),cat:CATS.includes(r.cat)?r.cat:'명소',area,memo:str(r.memo,200),addr:str(r.addr,80),link:str(r.link,500),lat:AREAS[area][0],lng:AREAS[area][1],slot:r.cat==='먹거리'?'meal':''};
    save(p);n++}
  const d=o.plan?.days;if(!S.plan&&Array.isArray(d)&&d.length<=7&&d.every(x=>Array.isArray(x?.ids)))savePlan({start:/^\d{4}-\d\d-\d\d$/.test(o.plan.start)?o.plan.start:'',pace:+o.plan.pace||4,days:d.map(x=>({ids:x.ids.filter(i=>typeof i==='string')}))});
  close();S.tab='saved';render();toast(`${n}곳을 가져왔어요`)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,has=k=>k in d;
  if(has('tab')){S.sel=null;S.tab=d.tab;render();scrollTo(0,0)}
  else if(has('cat')){if(S.cat!==d.cat)S.kind=S.area='';S.cat=d.cat;S.q='';render();if(scrollY>200)scrollTo(0,$('#list')?$('#list').offsetTop-$('.filter').offsetHeight:0)}
  else if(has('item'))itemSheet(d.item)
  else if(has('delivery'))deliverySheet()
  else if(has('copytext'))copy(d.copytext,'복사했어요')
  else if(has('share'))shareApp()
  else if(has('save')){const id=d.save;if(isSaved(id))return unsave(id);save(RECO.find(p=>p.id===id));S.tab=S.tab||'look';render();if(sheet.open)placeSheet(id);toast('저장했어요')}
  else if(has('all')){const l=todoList();[...l].reverse().forEach((p,i)=>save(p,i));sortSaved();S.tab='look';render();
    toast(`${l.length}곳을 저장했어요`,'되돌리기',()=>{const ids=new Set(l.map(p=>p.id));S.saved=S.saved.filter(p=>!ids.has(p.id));ids.forEach(id=>put('places/'+id,null));render()})}
  else if(has('open'))placeSheet(d.open)
  else if(has('stop'))stopSheet(d.stop)
  else if(has('mapby')){mapBy=d.mapby;picked=null;render();MapView.fit()}
  else if(has('zoom'))MapView.zoom(+d.zoom)
  else if(has('fit'))MapView.fit()
  else if(has('onmap')){const p=byId(d.onmap);close();S.tab='map';mapBy=isSaved(p.id)?'saved':'all';picked=p.id;render();requestAnimationFrame(()=>requestAnimationFrame(()=>MapView.go(p)))}
  else if(has('credits'))creditSheet()
  else if(has('add'))addSheet()
  else if(has('pickdel')){$('#toast').hidden=true;S.tab='saved';S.sel=new Set();render();scrollTo(0,0)}
  else if(has('selend')){S.sel=null;render()}
  else if(has('selall')){const l=S.saved.filter(inCat),all=l.every(p=>S.sel.has(p.id));l.forEach(p=>S.sel[all?'delete':'add'](p.id));render()}
  else if(has('seldel'))delSheet()
  else if(has('delok'))delMany()
  else if(has('edit'))addSheet({paste:'',...S.saved.find(p=>p.id===d.edit)})
  else if(has('del')){close();unsave(d.del)}
  else if(has('submit'))submit()
  else if(has('close'))close()
  else if(has('copyname'))copy(byId(d.copyname).zh,'중국어 이름을 복사했어요')
  else if(has('make'))makeSheet()
  else if(has('pf')){pf.start=$('#pf-start').value;pf[d.pf]=+d.v;drawMake()}
  else if(has('go')){pf.start=$('#pf-start').value;const r=makePlan(S.saved,pf.days,pf.pace,pf.start);savePlan({start:r.start,pace:pf.pace,days:wrapDays(r.days)});close();S.tab='plan';render();scrollTo(0,0)}
  else if(has('mv')){const days=planDays().map(l=>l.map(p=>p.id).filter(x=>x!==d.mv));if(+d.d>=0)days[+d.d].splice(+d.j,0,d.mv);savePlan({...S.plan,days:wrapDays(days)});close();render()}
  else if(has('copyplan'))copy(planText(),'일정을 복사했어요')
  else if(has('more'))moreSheet()
  else if(has('export'))copy(JSON.stringify({saved:S.saved,plan:S.plan}),'복사했어요')
  else if(has('import'))importText($('#imp').value)
  else if(has('openby')){LS.set('open',d.openby);moreSheet();render()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;$('#list').innerHTML=lookList();setCta(lookCta());return}
  const k=e.target.dataset?.f;if(!k||!draft)return;draft[k]=e.target.value;
  if(k==='paste'){const r=parseShare(draft.paste);draft.addr=r.addr;draft.link=r.link;if(r.zh){draft.zh=r.zh;$('#f-zh').value=r.zh}if(r.area){draft.area=r.area;$('#f-area').value=r.area}}});
document.addEventListener('change',e=>{const id=e.target.dataset?.sel;if(id){S.sel[e.target.checked?'add':'delete'](id);const y=scrollY;render();scrollTo(0,y);$(`[data-sel="${CSS.escape(id)}"]`)?.focus({preventScroll:true});return}
  const k=e.target.dataset?.pk;if(k){const fv=e.target.matches(':focus-visible');S[k]=e.target.value;$('#list').innerHTML=lookList();setCta(lookCta());if(fv)$(`[data-pk=${k}]`)?.focus({preventScroll:true});return}
  if(e.target.dataset?.f&&draft)draft[e.target.dataset.f]=e.target.value});
self.__t={parseShare,gcj,searchUrl,routeUrl};
/* 새 버전으로 바뀌어도 보던 탭과 쓰던 내용 유지 */
const hot=self.claude?.hot,start=d=>{if(d?.tab)S.tab=d.tab;if(d?.cat)S.cat=d.cat;if(d?.q)S.q=d.q;render();if(d?.draft)addSheet(d.draft);boot()};
hot?.snapshot?.(()=>({tab:S.tab,cat:S.cat,q:S.q,draft}));
hot?.ready?hot.ready(start):start(hot?.data);
/* 글꼴은 나중에 불러와 느린 망에서도 화면이 먼저 뜨게 */
addEventListener('load',()=>{document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'}));
  if(!inFrame&&'serviceWorker'in navigator){document.head.append(Object.assign(document.createElement('link'),{rel:'manifest',href:'manifest.json'}));navigator.serviceWorker.register('sw.js').catch(()=>{})}});
}
