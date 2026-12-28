/* 앱 안에 직접 그리는 지도. 좌표는 121,31 기준 WGS84. */
const MapView=(()=>{
  const KX=111320*Math.cos(31.22*Math.PI/180),KY=110900;
  const dec=a=>{const o=new Float32Array(a.length);let x=0,y=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];const X=x/1e5*KX,Y=-y/1e5*KY;o[i]=X;o[i+1]=Y;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
    return{o,x0,y0,x1,y1}};
  const xy=p=>[(p.lng-121)*KX,-(p.lat-31)*KY];
  let L,cv,cx,W=0,H=0,pins=[],line=false,sel=null,onSel,v={x:45300,y:-26000,s:.045},raf=0,ro;
  const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
  const C={l:{bg:'#f7f8fa',water:'#c9e2ff',park:'#dcf3e4',r3:'#ffffff',r2:'#ffffff',r1:'#ffe9b8',edge:'#e5e8eb',metro:'#b0b8c1',tx:'#191f28',sub:'#6b7684',halo:'#fff',pin:'#3182f6',off:'#8b95a1'},
    d:{bg:'#1d1d23',water:'#1f3550',park:'#20352a',r3:'#2c2c35',r2:'#363641',r1:'#5a4f33',edge:'#26262e',metro:'#62626d',tx:'#fff',sub:'#9e9ea4',halo:'#17171c',pin:'#3485fa',off:'#7e7e87'}};
  const draw=()=>{raf=0;if(!cv||!W)return;const c=C[dark()?'d':'l'],s=v.s,ox=W/2-v.x*s,oy=H/2-v.y*s;
    const x0=-ox/s,y0=-oy/s,x1=(W-ox)/s,y1=(H-oy)/s,see=q=>q.x1>x0&&q.x0<x1&&q.y1>y0&&q.y0<y1;
    const path=q=>{const o=q.o;cx.moveTo(o[0]*s+ox,o[1]*s+oy);for(let i=2;i<o.length;i+=2)cx.lineTo(o[i]*s+ox,o[i+1]*s+oy)};
    const fill=(k,col)=>{cx.fillStyle=col;for(const q of L[k])if(see(q)){cx.beginPath();path(q);cx.fill()}};
    const str=(k,col,w,dash)=>{cx.strokeStyle=col;cx.lineWidth=w;cx.setLineDash(dash||[]);cx.beginPath();for(const q of L[k])if(see(q))path(q);cx.stroke();cx.setLineDash([])};
    cx.fillStyle=c.bg;cx.fillRect(0,0,W,H);cx.lineJoin=cx.lineCap='round';
    fill('park',c.park);fill('water',c.water);
    const z=Math.max(.6,Math.min(3,s/.045));
    if(s>.06)str('r3',c.edge,1.6*z);
    if(s>.02){str('r2',c.edge,2.4*z+1);str('r2',c.r2,2.4*z)}
    str('r0',c.r1,2*z);str('r1',c.r1,2.6*z);
    if(s>.012)str('metro',c.metro,1.2);
    cx.textAlign='center';cx.textBaseline='middle';const boxes=[];
    const hit=(a)=>boxes.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]);
    const text=(t,x,y,f,col)=>{cx.font=f;cx.lineWidth=3.5;cx.strokeStyle=c.halo;cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y)};
    const F="-apple-system,'Apple SD Gothic Neo',sans-serif",P=pins.map((p,i)=>{const[a,b]=xy(p);return{p,i,x:a*s+ox+(p.jx||0),y:b*s+oy+(p.jy||0)}});
    if(line&&P.length>1){cx.strokeStyle=c.pin;cx.lineWidth=2.5;cx.globalAlpha=.55;cx.beginPath();P.forEach((q,i)=>i?cx.lineTo(q.x,q.y):cx.moveTo(q.x,q.y));cx.stroke();cx.globalAlpha=1}
    const r=line?13:8;
    for(const q of P)boxes.push([q.x-r,q.y-r,q.x+r,q.y+r]);
    const order=[...P].sort((a,b)=>(b.p.id===sel)-(a.p.id===sel)||(b.p.n||0)-(a.p.n||0));
    const lab=[];
    for(const q of order){if(q.x<-60||q.x>W+60||q.y<-30||q.y>H+30)continue;const on=q.p.id===sel,f=`${on?700:600} 13px ${F}`,t=q.p.ko||q.p.zh;cx.font=f;const w=cx.measureText(t).width/2+3;
      /* 아래 → 오른쪽 → 왼쪽 → 위 순으로 빈 자리를 찾는다 */
      const spots=[[q.x,q.y+r+11],[q.x+r+w+1,q.y],[q.x-r-w-1,q.y],[q.x,q.y-r-11]].map(([x,y])=>({x,y,b:[x-w,y-9,x+w,y+9]})),k=spots.find(k=>!hit(k.b)&&k.b[0]>0&&k.b[2]<W)||(on&&spots[0]);
      if(k){boxes.push(k.b);lab.push([t,k.x,k.y,f,c.tx])}}
    if(s>.075){cx.font=`11px ${F}`;for(const[a,b,n]of MAP.st){const x=a/1e5*KX*s+ox,y=-b/1e5*KY*s+oy;if(x<0||x>W||y<0||y>H)continue;const w=cx.measureText(n).width/2+3,k=[x-w,y-3,x+w,y+16];if(hit(k))continue;boxes.push(k);
      cx.fillStyle=c.metro;cx.beginPath();cx.arc(x,y,2.5,0,7);cx.fill();text(n,x,y+9,`11px ${F}`,c.sub)}}
    lab.reverse().forEach(a=>text(...a));
    for(const q of [...order].reverse()){const on=q.p.id===sel,R=on?r+3:r;cx.beginPath();cx.arc(q.x,q.y,R,0,7);cx.fillStyle=q.p.dim?c.off:c.pin;cx.fill();cx.lineWidth=on?3:2;cx.strokeStyle='#fff';cx.stroke();
      if(line){cx.font=`700 13px ${F}`;cx.fillStyle='#fff';cx.fillText(q.i+1,q.x,q.y+.5)}}
  };
  const ask=()=>{raf||=requestAnimationFrame(draw)};
  const clamp=()=>{v.s=Math.max(.0045,Math.min(.6,v.s));v.x=Math.max(-3000,Math.min(76000,v.x));v.y=Math.max(-38000,Math.min(-6000,v.y))};
  const zoom=(f,x=W/2,y=H/2)=>{const a=v.x+(x-W/2)/v.s,b=v.y+(y-H/2)/v.s;v.s*=f;clamp();v.x=a-(x-W/2)/v.s;v.y=b-(y-H/2)/v.s;clamp();ask()};
  function fit(){const P=pins.map(xy);if(!P.length)return;
    /* 시내에 몰린 곳을 먼저 보여준다. 먼 곳뿐이면 전부 */
    const near=P.filter(([x,y])=>Math.hypot(x-45300,y+25500)<5000),Q=!line&&near.length>2?near:P;
    const xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
    v.x=(a+b)/2;v.y=(c+d)/2;v.s=Math.min((W-80)/Math.max(b-a,900),(H-130)/Math.max(d-c,900),.2);clamp();ask()}
  function mount(el,cb){L||={};if(!L.water)for(const k of['water','park','r0','r1','r2','r3','metro'])L[k]=MAP[k].map(dec);
    cv=el;cx=cv.getContext('2d');onSel=cb;W=H=0;ro?.disconnect();
    const size=()=>{const d=Math.min(devicePixelRatio||1,2.5);if(!cv||cv.clientWidth===W&&cv.clientHeight===H)return;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);ask()};
    size();ro=new ResizeObserver(size);ro.observe(cv);
    const T=new Map();let moved=0,d0=0;
    const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);T.set(e.pointerId,at(e));if(T.size===1)moved=0;d0=0};
    cv.onpointermove=e=>{const o=T.get(e.pointerId);if(!o)return;const n=at(e);
      if(T.size===1){v.x-=(n[0]-o[0])/v.s;v.y-=(n[1]-o[1])/v.s;moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);clamp();ask()}
      T.set(e.pointerId,n);
      if(T.size===2){const[a,b]=[...T.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0)zoom(d/d0,(a[0]+b[0])/2,(a[1]+b[1])/2);d0=d;moved=99}};
    cv.onpointerup=e=>{const p=at(e);T.delete(e.pointerId);d0=0;if(moved>8||T.size)return;
      let best=null,bd=30;for(const q of pins){const[a,b]=xy(q),d=Math.hypot(W/2+(a-v.x)*v.s+(q.jx||0)-p[0],H/2+(b-v.y)*v.s+(q.jy||0)-p[1]);if(d<bd){bd=d;best=q.id}}
      select(best);onSel(best)};
    cv.onpointercancel=e=>{T.delete(e.pointerId);d0=0};
    cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),...at(e))};
    if(mount.on)return;mount.on=1;matchMedia('(prefers-color-scheme: dark)').addEventListener('change',ask);new MutationObserver(ask).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}
  const select=id=>{sel=id;ask()};
  function setPins(l,o){line=!!o;pins=l.filter(p=>p.lat!=null).map(p=>{if(!p.mine)return p;/* 동네 위치만 아는 곳은 겹치지 않게 조금 벌린다 */let h=0;for(const c of p.id)h=(h*31+c.charCodeAt(0))%997;return{...p,jx:Math.cos(h)*16,jy:Math.sin(h)*16}});ask()}
  const go=p=>{[v.x,v.y]=xy(p);v.s=Math.max(v.s,.11);clamp();ask()};
  const screen=id=>{const p=pins.find(x=>x.id===id);if(!p)return null;const[a,b]=xy(p);return[W/2+(a-v.x)*v.s,H/2+(b-v.y)*v.s]};
  return{mount,setPins,select,fit,zoom,go,screen,stop(){ro?.disconnect();cv=null}}
})();
