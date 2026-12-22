/* Original Golden Pipit globe — orthographic 3D projection. Regional route anchors are illustrative, not specific office or placement coordinates. Headquarters indicated at country level. */
(() => {
  const canvas = document.querySelector('#global-globe');
  const button = document.querySelector('#globe-pause');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let running = !reduce.matches, inView = true, frame = null, angle = 0, lastTime = 0;
  const rad = Math.PI / 180;
  const xyz = (lat, lon) => [Math.cos(lat*rad)*Math.sin(lon*rad), Math.sin(lat*rad), Math.cos(lat*rad)*Math.cos(lon*rad)];
  const home = {label:'Kenya', lat:0.2, lon:37.9, kind:'home'};
  const targets = [
    {label:'United States',lat:37,lon:-96,kind:'hq'},
    {label:'Americas',lat:-14,lon:-59,kind:'source'},
    {label:'Europe',lat:49,lon:15,kind:'source'},
    {label:'China',lat:34,lon:104,kind:'source'},
    {label:'Africa',lat:-16,lon:26,kind:'source'}
  ];
  const land = [
    [[72,-168],[70,-140],[70,-125],[62,-115],[62,-98],[73,-82],[70,-60],[59,-62],[51,-55],[47,-65],[41,-70],[29,-81],[25,-80],[25,-97],[19,-105],[24,-113],[33,-118],[41,-124],[50,-127],[60,-139],[60,-154],[72,-168]],
    [[19,-105],[14,-93],[8,-83],[9,-78],[14,-84],[18,-89],[20,-97],[19,-105]],
    [[11,-76],[7,-61],[0,-50],[-9,-35],[-22,-40],[-34,-54],[-53,-68],[-55,-72],[-41,-74],[-24,-70],[-11,-78],[-4,-81],[7,-79],[11,-76]],
    [[60,-49],[68,-53],[78,-67],[83,-41],[80,-18],[69,-22],[60,-43],[60,-49]],
    [[36,-10],[43,-9],[48,-5],[50,4],[54,9],[58,5],[63,11],[70,26],[69,50],[65,61],[72,80],[75,102],[73,120],[70,144],[65,163],[61,178],[52,157],[43,145],[38,130],[33,122],[24,119],[22,108],[10,106],[1,104],[12,99],[21,92],[23,88],[8,78],[9,73],[20,69],[25,58],[30,48],[37,36],[41,29],[45,24],[40,19],[37,13],[43,8],[37,0],[36,-10]],
    [[35,-6],[37,10],[33,24],[31,33],[22,40],[12,44],[10,51],[0,43],[-15,40],[-24,33],[-35,19],[-30,12],[-18,11],[-7,12],[5,8],[5,-2],[11,-15],[21,-17],[28,-12],[35,-6]],
    [[30,34],[28,48],[16,57],[13,45],[19,40],[30,34]],
    [[-13,48],[-18,50],[-26,45],[-22,42],[-13,48]],
    [[-11,130],[-13,142],[-25,153],[-38,147],[-39,135],[-33,116],[-22,113],[-14,126],[-11,130]],
    [[-35,174],[-46,168],[-44,171],[-37,179],[-35,174]],
    [[-5,96],[5,101],[0,110],[-7,115],[-8,107],[-5,96]],
    [[-3,115],[3,117],[4,124],[-4,125],[-3,115]],
    [[31,130],[38,139],[45,144],[44,146],[35,139],[31,130]],
    [[50,-10],[58,-6],[59,-2],[54,0],[51,-4],[50,-10]],
    [[-70,-180],[-73,-120],[-70,-60],[-76,0],[-71,60],[-74,120],[-70,180]]
  ];
  const paths=[];
  for(let lat=-75;lat<=75;lat+=15){const p=[];for(let lon=-180;lon<=180;lon+=3)p.push(xyz(lat,lon));paths.push(p);}
  for(let lon=-180;lon<180;lon+=15){const p=[];for(let lat=-90;lat<=90;lat+=3)p.push(xyz(lat,lon));paths.push(p);}
  const coastline=land.map(poly=>{let out=[];for(let i=0;i<poly.length-1;i++){const a=poly[i],b=poly[i+1],n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))/3);for(let j=0;j<=n;j++)out.push(xyz(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n));}return out;});
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const routes=targets.map(t=>{const a=xyz(home.lat,home.lon), b=xyz(t.lat,t.lon);const theta=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));const points=[];for(let i=0;i<=100;i++){const k=i/100, lift=1+Math.sin(Math.PI*k)*(.12+theta*.055),sin=Math.sin(theta);points.push(a.map((v,j)=>(v*Math.sin((1-k)*theta)+b[j]*Math.sin(k*theta))/sin*lift));}return {t,points};});
  function render(){
    const box=canvas.getBoundingClientRect(); if(!box.width||!box.height)return;
    const dpr=Math.min(window.devicePixelRatio||1,2),w=box.width,h=box.height;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const cx=w*.5, cy=h*.5, R=Math.min(w,h)*.39;
    const yaw=(29*rad)+angle, tilt=-12*rad, ca=Math.cos(yaw),sa=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
    const proj=v=>{const x=v[0]*ca+v[2]*sa,z=-v[0]*sa+v[2]*ca,y=v[1]*ct-z*st,depth=v[1]*st+z*ct;return [cx+x*R,cy-y*R,depth];};
    const draw=(points,front,color,width,dash=[])=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();let prev=null;for(const v of points){const p=proj(v);let visible=front?p[2]>=0:p[2]<0;if(visible){if(prev)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);prev=p;}else prev=null;}ctx.stroke();ctx.setLineDash([]);};
    const glow=ctx.createRadialGradient(cx-R*.2,cy-R*.25,R*.03,cx,cy,R*1.37);glow.addColorStop(0,'rgba(69,150,150,.17)');glow.addColorStop(.65,'rgba(11,36,51,.28)');glow.addColorStop(1,'rgba(11,36,51,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.fillStyle='rgba(7,24,39,.6)';ctx.fill();ctx.strokeStyle='rgba(120,203,192,.5)';ctx.lineWidth=1.2;ctx.stroke();
    paths.forEach(p=>draw(p,false,'rgba(76,146,153,.12)',.65));
    coastline.forEach(p=>draw(p,false,'rgba(92,151,159,.12)',.8));
    paths.forEach(p=>draw(p,true,'rgba(111,204,192,.42)',.7));
    coastline.forEach(p=>draw(p,true,'rgba(157,219,210,.9)',1.1));
    routes.forEach(({t,points})=>draw(points,false,'rgba(245,166,35,.13)',1.4,[2,5]));
    routes.forEach(({t,points})=>draw(points,true,t.kind==='hq'?'rgba(255,198,98,.98)':'rgba(100,222,210,.95)',1.8,[2,4]));
    for(const {t,points} of routes){const k=(angle*7+targets.indexOf(t)*.16)%1;const v=points[Math.floor((k+1)%1*100)],p=proj(v);if(p[2]>=0){ctx.beginPath();ctx.arc(p[0],p[1],2.6,0,Math.PI*2);ctx.fillStyle=t.kind==='hq'?'#f5a623':'#b9fff0';ctx.fill();}}
    const markers=[home,...targets];
    for(const m of markers){const p=proj(xyz(m.lat,m.lon));if(p[2]<.05)continue;const color=m.kind==='home'||m.kind==='hq'?'#ffc565':'#70d7c9';ctx.beginPath();ctx.arc(p[0],p[1],m.kind==='home'||m.kind==='hq'?4.5:3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.beginPath();ctx.arc(p[0],p[1],m.kind==='home'||m.kind==='hq'?8:5.5,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=.5;ctx.stroke();ctx.globalAlpha=1;const label=m.label, align=p[0]>cx?'left':'right',offset=align==='left'?8:-8;ctx.font='600 '+(w<360?10:11)+'px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.strokeStyle='#0b2031';ctx.lineWidth=3;ctx.strokeText(label,p[0]+offset,p[1]-9);ctx.fillStyle=m.kind==='home'?'#ffdc99':'#e2efef';ctx.fillText(label,p[0]+offset,p[1]-9);}
  }
  function tick(t){if(lastTime)angle-=(Math.min(40,t-lastTime)/1000)*.17;lastTime=t;render();if(running&&inView&&!document.hidden)frame=requestAnimationFrame(tick);}
  function sync(){if(frame!==null)cancelAnimationFrame(frame);frame=null;lastTime=0;if(running&&inView&&!document.hidden)frame=requestAnimationFrame(tick);else if(inView)render();if(button){button.textContent=running?'Pause globe':'Play globe';button.setAttribute('aria-pressed',String(!running));}}
  if(button)button.addEventListener('click',()=>{running=!running;sync();});
  reduce.addEventListener?.('change',e=>{running=!e.matches;sync();});
  if('ResizeObserver' in window)new ResizeObserver(()=>{if(!running)render();}).observe(canvas);else window.addEventListener('resize',render);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.02}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame!==null)cancelAnimationFrame(frame);frame=null;lastTime=0;}else sync();});
  sync();
})();
