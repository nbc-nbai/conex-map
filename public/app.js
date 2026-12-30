{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('en-US');
const ORDER=['S','B','D','M','A','V'];
const T={S:'Sellers and rental',B:'Modular builders',D:'Depots and repair',M:'Modify containers',A:'Architects and engineers',V:'Moving and storage'};
const EM={S:'🏷️',B:'🏗️',D:'🏭',M:'🔧',A:'📐',V:'🚚'};
const T1={S:'Container seller or rental',B:'Modular builder',D:'Depot or repair yard',M:'Container modifier',A:'Architect or engineer',V:'Moving and storage containers'};
const RGB={S:[38,118,220],B:[240,172,0],M:[232,62,28],D:[10,160,118],A:[124,77,204],V:[120,136,143]};
const NAMES={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',PR:'Puerto Rico',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',GU:'Guam',AB:'Alberta',BC:'British Columbia',MB:'Manitoba',NB:'New Brunswick',NL:'Newfoundland',NS:'Nova Scotia',ON:'Ontario',PE:'Prince Edward Island',QC:'Quebec',SK:'Saskatchewan'};
const GAPR=75,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S={types:new Set(ORDER),st:'',q:'',src:'',rad:100,c:null,cn:'',bad:false,mode:'stacks',sel:null};
let D=[],Z={},M=[],geo,hits=[],P=[],shown=80,dk=null,vs={longitude:-96,latitude:38.5,zoom:3.6,pitch:48,bearing:-8},level=null,gaps=[];
const {Deck,MapView,GeoJsonLayer,ColumnLayer,ScatterplotLayer,ArcLayer,TextLayer,PolygonLayer,FlyToInterpolator,WebMercatorViewport}=self.deck||{};

const miles=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[1]-a[1])*r/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin((b[0]-a[0])*r/2)**2;return 7918*Math.asin(Math.sqrt(x))};
const col=c=>S.types.size===1&&S.types.has('M')?'M':c.t;
const place=l=>[l.c,l.s].filter(Boolean).join(', ');
const cities=c=>c.cities;

function within(ll,r,list=D){const n={S:0,B:0,D:0,M:0,A:0,V:0,all:0};for(const c of list)if(c.G.some(l=>miles(ll,l.ll)<=r)){if(c.t!=='M')n[c.t]++;if(c.k)n.M++;n.all++}return n}
function findNear(v){
  v=v.trim().toLowerCase();if(!v)return null;
  if(/^\d+$/.test(v)){if(v.length<5)return null;const z=Z[v.slice(0,3)];return z?{ll:z,n:'ZIP '+v}:undefined}
  if(v.length<3)return null;
  const [city,st]=v.split(',').map(x=>x.trim()),ok=s=>!st||s.toLowerCase()===st||(NAMES[s]||'').toLowerCase()===st;
  const m=M.find(m=>m.n.toLowerCase()===city&&ok(m.s));if(m)return{ll:m.ll,n:m.n+', '+m.s};
  const p=D.flatMap(c=>c.G).filter(l=>l.c.toLowerCase()===city&&ok(l.s));return p.length?{ll:p[0].ll,n:place(p[0])}:undefined;
}

function filter(){
  const q=S.q.toLowerCase().split(/\s+/).filter(Boolean);
  const base=D.filter(c=>{
    if(S.bad)return false;
    if(S.st&&c.s!==S.st&&!c.L.some(l=>l.s===S.st))return false;
    if(S.src==='2+'?c.m<2:S.src&&!c.q.includes(S.src))return false;
    if(q.length&&!q.every(w=>c.h.includes(w)))return false;
    c.d=null;if(S.c){for(const l of c.G){const d=miles(S.c,l.ll);if(c.d===null||d<c.d){c.d=d;c.near=l}}if(c.d===null||c.d>S.rad)return false}
    return true});
  hits=base.filter(c=>S.types.has(c.t)||c.k&&S.types.has('M'));
  hits.sort(S.c?(a,b)=>a.d-b.d:(a,b)=>a.n.localeCompare(b.n,'en',{sensitivity:'base'}));
  P=[];const cell={};
  for(const c of hits)for(const l of c.G){if(S.st&&l.s!==S.st)continue;if(S.c&&miles(S.c,l.ll)>S.rad)continue;
    const k=l.ll.join(),n=cell[k]=(cell[k]??-1)+1,a=n*2.4,r=n?.008*Math.sqrt(n):0;P.push({c,l,ll:l.ll,p:[l.ll[0]+Math.cos(a)*r*1.25,l.ll[1]+Math.sin(a)*r]})}
  shown=80;level=null;
  const n={};ORDER.forEach(t=>n[t]=base.filter(c=>t==='M'?c.k:c.t===t).length);const mx=Math.max(1,...Object.values(n));
  $('types').innerHTML=ORDER.map(t=>`<button class="ty" data-t="${t}" aria-pressed="${S.types.has(t)}" style="--c:var(--${t})"><span>${EM[t]} ${T[t]}</span><b>${fmt(n[t])}</b><span><i style="width:${n[t]/mx*100}%"></i></span></button>`).join('');
  $('big').innerHTML=[['Companies',hits.length],['Locations',P.length],['Modify containers',hits.filter(c=>c.k).length]].map(([a,b])=>`<div><dt>${a}</dt><dd data-n="${b}">0</dd></div>`).join('');
  $('fdone').textContent=`Show ${fmt(hits.length)} ${hits.length===1?'company':'companies'}`;bars();panel();scan();count();rise(first?0:420);draw();
}

function bars(){
  const by={};for(const c of D)if((S.types.has(c.t)||c.k&&S.types.has('M'))&&NAMES[c.s]){const b=by[c.s]??={n:0},t=col(c);b[t]=(b[t]||0)+1;b.n++}
  const top=Object.entries(by).sort((a,b)=>b[1].n-a[1].n).slice(0,24),mx=top[0]?.[1].n||1;
  $('bars').classList.toggle('has',!!S.st&&top.some(t=>t[0]===S.st));
  $('bars').innerHTML=top.map(([s,v])=>`<button data-s="${s}" class="${s===S.st?'on':''}" aria-label="${NAMES[s]}, ${v.n} companies"><b>${v.n}</b><div style="height:${v.n/mx*66}%">${ORDER.filter(t=>v[t]).map(t=>`<i style="--c:var(--${t});flex:${v[t]}"></i>`).join('')}</div><span>${s}</span></button>`).join('');
}
const li=(c,right,sub)=>`<li><button class="li" data-id="${esc(c.id)}" style="--c:var(--${col(c)})"><i></i><b>${esc(c.n)}</b><em>${right}</em><small>${sub}</small></button></li>`;
const nets=()=>hits.filter(c=>c.cities>=3).sort((a,b)=>b.cities-a.cities);
function panel(){
  if(S.mode==='proj')return ppanel();  if(S.mode==='watch')return wpanel();if(S.mode==='flow')return fpanel();
  let h='',a='',b='';
  if(S.mode==='nets'){const N=nets();a=`${N.length} multi-city networks`;b='Companies listed in three or more cities';
    h=N.map(c=>li(c,`<strong>${c.cities}</strong> cities`,T1[c.t])).join('')}
  else if(S.mode==='gaps'){a='Where modifiers are thin';b=`Sellers and depots per listed modifier, within ${GAPR} miles`;
    h=gaps.map((m,i)=>`<li><button class="li" data-g="${i}" style="--c:${m.n.M?'var(--V)':'var(--M)'}"><i></i><b>${esc(m.m.n)}, ${esc(m.m.s)}</b><em><strong>${m.n.M?m.r.toFixed(m.r<10?1:0)+' : 1':'none listed'}</strong></em><span class="split">${['S','D','M'].map(t=>`<i style="background:var(--${t});flex:${m.n[t]}"></i>`).join('')}</span><small>${m.n.S} sellers, ${m.n.D} depots, ${m.n.M} modifiers</small></button></li>`).join('')}
  else{a=S.bad?'Place not found':`${fmt(hits.length)} ${hits.length===1?'company':'companies'}`;b=S.bad?'Try a five-digit ZIP, or add the state, like Houston, TX':S.c?`Within ${S.rad} miles of ${S.cn}`:S.st?NAMES[S.st]:'US and Canada';
    h=hits.slice(0,shown).map(c=>li(c,c.d!=null&&S.c?'About '+Math.max(5,Math.round(c.d/5)*5)+' mi':c.cities>1?c.cities+' cities':'',esc(place(S.c&&c.near||c.L[0]||{c:c.c,s:c.s})||'Location not listed')+' · '+T1[c.t]+(c.k&&c.t!=='M'?', also modifies':'')+(c.u?' · Not confirmed':''))).join('')+(hits.length>shown?`<li class="more"><button class="btn" id="more">Show more</button></li>`:'')}
  $('rh').innerHTML=`<b>${esc(a)}</b><span>${esc(b)}</span>`;
  $('list').innerHTML=h||'<li class="none">🤷 Nothing matches. Clear a filter or widen the distance.</li>';
  document.querySelectorAll('.list .li').forEach((e,i)=>i<16?e.style.setProperty('--i',i):e.style.animation='none');
  const off=hits.filter(c=>!c.G.length).length,cap={
    stacks:['Every box is one location',`Boxes stack where companies crowd together. Zoom in to break the stacks apart.`],
    points:['Location by location','Pick a dot to open the company. Click open ground to scan an area.'],
    nets:[N0(),'Lines run out from the most central city in each network.'],
    gaps:[G0(),`Taller means more sellers and depots per listed modifier. Red means no modifier is listed within ${GAPR} miles.`]}[S.mode];
  $('cap').innerHTML=`<b>${esc(cap[0])}</b><span>${esc(cap[1])}${off&&(S.mode==='stacks'||S.mode==='points')?` ${fmt(off)} companies have no mapped location.`:''}</span>`;
}
const N0=()=>{const n=nets()[0];return n?`${n.n} reaches ${n.cities} cities`:'No networks in this view'};
const G0=()=>{const n=gaps.filter(g=>!g.n.M).length;return `${n} metros with no listed modifier`};
function scan(){
  const e=$('scan');e.hidden=!S.c;if(!S.c)return;const n=within(S.c,S.rad);
  e.innerHTML=`<h3>${S.rad} miles around ${esc(S.cn)}</h3>${ORDER.map(t=>`<p style="--c:var(--${t})"><span><i></i>${T[t]}</span><b>${n[t]}</b></p>`).join('')}<button class="x" aria-label="Close area scan">×</button>`;
  e.querySelector('.x').onclick=()=>{S.c=null;S.bad=false;$('near').value='';filter();home()};
}

/* 3D container stacks: footprint follows the zoom level so stacks split as you go in */
function stacks(z){
  const s=2**(4-z),cell=92e3*s,w=34e3*s,h=17e3*s,H=15e3*s,B={};
  for(const p of P){const y=p.ll[1]*110540,x=p.ll[0]*111320*Math.cos(Math.round(y/cell)*cell/110540*Math.PI/180),k=Math.round(x/cell)+'|'+Math.round(y/cell);(B[k]??=[]).push(p)}
  const o=[];
  for(const L of Object.values(B)){
    L.sort((a,b)=>ORDER.indexOf(a.c.t)-ORDER.indexOf(b.c.t)||a.c.n.localeCompare(b.c.n));
    const n=L.length,piles=n<5?1:n<13?2:n<31?4:6,cols=piles>1?2:1,rows=piles/cols;
    const cx=L.reduce((a,p)=>a+p.ll[0],0)/n,cy=L.reduce((a,p)=>a+p.ll[1],0)/n,mx=111320*Math.cos(cy*Math.PI/180),per=Math.ceil(n/piles);
    L.forEach((p,i)=>{const pile=Math.floor(i/per),f=i%per,c=pile%cols,r=Math.floor(pile/cols);
      o.push({...p,p:[cx+(c-(cols-1)/2)*w*1.12/mx,cy+(r-(rows-1)/2)*h*1.25/110540,f*H*1.1],w,h,H})})}
  return o;
}
let boxes=[],spot=null,spot0=0,first=true,drop=null,sweep=null,since=0,running=false,netA=[],drift=0,tour=0;
/* Light and dark: follows the device until someone picks */
const SKIN={light:{far:[240,243,243],farL:[190,201,204],land:[255,255,255],line:[170,184,188],pick:[255,226,214],grat:[20,50,60,16],dull:[134,150,155],ink:[20,34,38],halo:[255,255,255],dim:176,tip:['#14201f','#fff']},dark:{far:[43,54,59],farL:[78,93,99],land:[58,71,77],line:[108,126,133],pick:[112,68,56],grat:[255,255,255,14],dull:[140,156,162],ink:[255,255,255],halo:[24,32,36],dim:52,tip:['#fff','#14201f']}};
let K=SKIN[document.documentElement.dataset.theme]||SKIN.light;
function skin(t,keep){document.documentElement.dataset.theme=t;K=SKIN[t];if(keep)try{localStorage.setItem('cm_theme',t)}catch{}
  $('theme').textContent=t==='dark'?'☀️ Light':'🌙 Dark';$('theme').setAttribute('aria-label',`Switch to ${t==='dark'?'light':'dark'} mode`);if(dk){hold=true;dk.setProps({layers:[]});setTimeout(()=>{hold=false;draw()},90)}}
let hold=false;
const phone=()=>matchMedia('(max-width:900px)').matches,toMap=()=>{if(phone())$('map').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})};
function sheet(on){document.body.classList.toggle('filters',on);$('fbtn').setAttribute('aria-expanded',on);if(on)$('fdone').focus({preventScroll:true});else if(phone())$('fbtn').focus({preventScroll:true})}
const now=()=>performance.now(),out3=x=>1-(1-x)**3,bounce=x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375};
const rise=ms=>{drop=calm||!ms?null:{t:now(),ms,fall:false};wake()};
function rain(){if(calm)return;drop={t:now()+350,ms:850,fall:true};wake()}
function wake(){if(!running&&dk&&!calm){running=true;requestAnimationFrame(tick)}}
function tick(t){
  if(document.hidden){running=false;return}
  if(drop&&t>drop.t+(drop.fall?3100:drop.ms))drop=null;
  if(sweep&&t>sweep+2600)sweep=null;
  since=t;draw(true);
  if(drop||sweep||S.sel||S.mode==='nets'||S.mode==='gaps'||S.mode==='watch'||S.mode==='flow'||S.c||psel)requestAnimationFrame(tick);else{running=false;draw()}
}
document.addEventListener('visibilitychange',()=>wake());
const box=(d,i)=>{ // where a container is right now: falling from the sky, rising with a filter, or at rest
  if(!drop)return d.p;const f=d.p[2]/(d.H*1.1);
  if(drop.fall){const wait=(d.p[0]+130)*18+f*70,k=(since-drop.t-wait)/drop.ms;return k<=0?[0,-85,0]:k>=1?d.p:[d.p[0],d.p[1],d.p[2]+(1-bounce(k))*d.H*46]}
  const k=Math.min(1,Math.max(0,(since-drop.t-f*16)/drop.ms));return[d.p[0],d.p[1],d.p[2]*out3(k)]};
function count(){document.querySelectorAll('#big dd').forEach(e=>{const to=+e.dataset.n,k=e.previousElementSibling.textContent,a=count.v?.[k]??0;(count.v??={})[k]=to;if(calm){e.textContent=fmt(to);return}
  const t0=now(),d=first?1700:450,f=()=>{if(!e.isConnected)return;const x=Math.min(1,(now()-t0)/d);e.textContent=fmt(Math.round(a+(to-a)*out3(x)));if(x<1)requestAnimationFrame(f)};f()})}
const merc=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360)),unmerc=y=>(2*Math.atan(Math.exp(y))-Math.PI/2)*180/Math.PI;
function pulse(a,i,t){const r=((t/ (1500+a.m*1.1))+i*.37)%1,y0=merc(a.a[1]),y1=merc(a.b[1]);return[a.a[0]+(a.b[0]-a.a[0])*r,unmerc(y0+(y1-y0)*r),Math.sqrt(r*(1-r))*a.m*1609*.45]}
const rings=(id,data,rgb,px,speed=2200)=>[0,.5].map(o=>{const k=((since/speed)+o)%1;return new ScatterplotLayer({id:id+o,data,getPosition:d=>d,getRadius:1,radiusUnits:'pixels',radiusScale:6+k*px,filled:false,stroked:true,getLineColor:[...rgb,255],lineWidthUnits:'pixels',getLineWidth:2,opacity:calm?.6:(1-k)**1.5})});

const ring=(ll,mi)=>Array.from({length:97},(_,i)=>{const a=i/96*Math.PI*2,d=mi*1.609/6371,la=ll[1]*Math.PI/180,p=Math.asin(Math.sin(la)*Math.cos(d)+Math.cos(la)*Math.sin(d)*Math.cos(a));return[ll[0]+Math.atan2(Math.sin(a)*Math.sin(d)*Math.cos(la),Math.cos(d)-Math.sin(la)*Math.sin(p))*180/Math.PI,p*180/Math.PI]});
const grat=[];for(let x=-170;x<=-50;x+=5)grat.push([[x,12],[x,72]]);for(let y=15;y<=70;y+=5)grat.push(Array.from({length:25},(_,i)=>[-170+i*5,y]));

function arcs(list){const o=[];for(const c of list){const G=c.G;if(G.length<2)continue;const m=[G.reduce((a,l)=>a+l.ll[0],0)/G.length,G.reduce((a,l)=>a+l.ll[1],0)/G.length],h=G.reduce((a,l)=>miles(m,l.ll)<miles(m,a.ll)?l:a);for(const l of G)if(l!==h&&miles(l.ll,h.ll)>5)o.push({c,a:h.ll,b:l.ll,l,m:miles(h.ll,l.ll)})}return o}
function draw(anim){
  if(!dk||hold)return;const z=Math.min(11,Math.max(2,Math.round(vs.zoom*2)/2)),sel=S.sel,mode=S.mode;
  if(level!==z){const had=level!==null;level=z;boxes=stacks(z);if(had&&!drop&&mode==='stacks'&&!calm){drop={t:now(),ms:380,fall:false};since=now();setTimeout(wake)}}
  const dim=sel?70:255,u=2**(4-z),L=[
    new GeoJsonLayer({id:'land2',data:geo.C,filled:true,stroked:true,getFillColor:K.far,getLineColor:K.farL,lineWidthMinPixels:.6}),
    new GeoJsonLayer({id:'land',data:geo.S,filled:true,stroked:true,pickable:false,getFillColor:f=>S.st&&f.properties.n===NAMES[S.st]?K.pick:K.land,getLineColor:K.line,lineWidthMinPixels:.8,updateTriggers:{getFillColor:S.st}}),
    new deck.PathLayer({id:'grat',data:grat,getPath:d=>d,getColor:K.grat,widthMinPixels:1})];
  if(S.c)L.push(new PolygonLayer({id:'ring',data:[ring(S.c,S.rad)],getPolygon:d=>d,getFillColor:[232,62,28,16],getLineColor:[...K.ink,220],lineWidthMinPixels:1.5,filled:true,stroked:true}));
  if(mode==='stacks')L.push(new ColumnLayer({id:'boxes',data:boxes,diskResolution:4,vertices:[[1,.5],[-1,.5],[-1,-.5],[1,-.5]],radius:17e3*u,extruded:true,pickable:true,autoHighlight:true,highlightColor:[...K.ink,150],getPosition:box,getElevation:d=>d.H,getFillColor:d=>{const c=RGB[col(d.c)];return sel&&d.c!==sel?[...c.map(v=>v*.25+K.dim),255]:c},material:{ambient:.62,diffuse:.6,shininess:12,specularColor:[25,25,25]},updateTriggers:{getFillColor:[sel?.id,S.types.size],getPosition:drop?since:0}}));
  if(mode==='points'||mode==='nets')L.push(new ScatterplotLayer({id:'dots',data:P,pickable:true,autoHighlight:true,highlightColor:[...K.ink,255],getPosition:d=>d.p,getRadius:900,radiusMinPixels:mode==='nets'?2:3.6,radiusMaxPixels:11,stroked:mode==='points',getLineColor:K.halo,lineWidthMinPixels:1,getFillColor:d=>[...RGB[col(d.c)],mode==='nets'?90:sel&&d.c!==sel?60:235],updateTriggers:{getFillColor:[sel?.id,mode,S.types.size]}}));
  if(!anim||!netA.k||netA.k!==hits){netA=sel?arcs([sel]):mode==='nets'?arcs(nets()):[];netA.k=hits}const A=netA;
  const N=mode==='nets'&&!sel?nets():[];if(N.length&&!calm){const i=Math.floor(Math.max(0,since-spot0)/4200)%N.length;if(spot!==N[i]){spot=N[i];const e=$('cap');e.innerHTML=`<b>${esc(spot.n)}</b><span>${spot.cities} cities. ${T1[spot.t]}. Lines join its locations.</span>`;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');document.querySelectorAll('.li.now').forEach(x=>x.classList.remove('now'));document.querySelector(`.li[data-id="${CSS.escape(spot.id)}"]`)?.classList.add('now')}}else if(mode!=='nets'||sel||calm)spot=null;
  const lit=d=>!spot||d.c===spot;
  if(A.length)L.push(new ArcLayer({id:'arcs',data:A,pickable:true,autoHighlight:true,getSourcePosition:d=>d.a,getTargetPosition:d=>d.b,getSourceColor:d=>[...RGB[d.c.t],lit(d)?255:38],getTargetColor:d=>[...RGB[d.c.t],lit(d)?255:38],getWidth:d=>sel||spot&&lit(d)?3.2:1.3,updateTriggers:{getSourceColor:spot?.id,getTargetColor:spot?.id,getWidth:[spot?.id,sel?.id]},getHeight:.45,greatCircle:false}));
  if(A.length&&!calm)L.push(new ScatterplotLayer({id:'flow',data:spot?A.filter(lit):A,getPosition:(d,{index})=>pulse(d,index,since),getRadius:1,radiusUnits:'pixels',radiusScale:sel||spot?4.5:3,billboard:true,getFillColor:[...K.ink,255],updateTriggers:{getPosition:since}}));
  if(mode==='gaps')L.push(new ColumnLayer({id:'gaps',data:gaps,diskResolution:4,angle:45,radius:26e3*u,extruded:true,pickable:true,autoHighlight:true,highlightColor:[...K.ink,150],getPosition:d=>d.m.ll,getElevation:(d,{index})=>(Math.min(d.r,60)*9e3*u+3e3*u)*(drop?out3(Math.min(1,Math.max(0,(since-drop.t-index*14)/700))):1),updateTriggers:{getElevation:drop?since:0},getFillColor:d=>d.n.M?K.dull:RGB.M,material:{ambient:.62,diffuse:.6,shininess:12,specularColor:[25,25,25]}}));
  if(mode==='gaps')L.push(...rings('gp',gaps.filter(d=>!d.n.M).map(d=>d.m.ll),RGB.M,26));
  if(S.c&&sweep){const el=Math.max(0,since-sweep),k=Math.max(.02,Math.min(1,el/900)),a=el/2600*Math.PI*4,R=ring(S.c,S.rad*out3(k)),n=Math.floor(a/(Math.PI*2)*96);L.push(new PolygonLayer({id:'swp',data:Array.from({length:14},(_,i)=>({i,p:[S.c,R[(n-i+960)%96],R[(n-i+961)%96]]})),getPolygon:d=>d.p,getFillColor:d=>[255,75,43,Math.round(120*(1-d.i/14))],stroked:false,updateTriggers:{getPolygon:since}}))}
  if(S.c&&!calm)L.push(...rings('ce',[S.c],[255,75,43],20));
  if(sel&&sel.G.length&&!calm)L.push(...rings('sp',sel.G.map(l=>l.ll),K.ink,24,1700));
  if(sel&&sel.G.length)L.push(new ScatterplotLayer({id:'sel',data:sel.G,getPosition:l=>l.ll,getRadius:1e3,radiusMinPixels:11,radiusMaxPixels:18,filled:false,stroked:true,getLineColor:K.ink,lineWidthMinPixels:2}));
  if(mode==='watch')L.push(...wlayers());if(mode==='flow')L.push(...flayers(u));if(mode==='proj')L.push(...players(u));
  L.push(new TextLayer({id:'names',data:mode==='flow'?(size().width>620?PORTS:PORTS.filter(p=>/^(Los A|New Y|Houston|Savannah|Vancouver)/.test(p.n))):M.filter(m=>z>=5.5||m.big&&(size().width>620||z>=4.5)),getPosition:d=>d.ll,getText:d=>d.n,getSize:z>=5.5?16:15,getColor:[...K.ink,sel?170:255],fontFamily:'Barlow',fontWeight:600,characterSet:'auto',fontSettings:{sdf:true,radius:12,buffer:6},outlineWidth:3,outlineColor:[...K.halo,255],getPixelOffset:d=>size().width<=620&&d.teu?({'Los Angeles':[34,24],'New York and New Jersey':[-62,24],Savannah:[-10,26],Vancouver:[24,-20]}[d.n]||[0,26]):d.off||[0,17],parameters:{depthCompare:'always'},updateTriggers:{getPixelOffset:mode==='flow',getSize:z>=5.5}}));
  dk.setProps({layers:L});if(!anim)wake();
}
/* Movement: 2025 port volume and the main rail lanes inland. Lanes are simplified and box counts on rail are illustrative */
const PORTS=[['Los Angeles','CA',-118.27,33.74,10239318,[-150,33],'US'],['Long Beach','CA',-118.2,33.75,9881595,[-149,27],'US'],['New York and New Jersey','NY',-74.1,40.67,8897531,[-52,40],'US'],['Savannah','GA',-81.12,32.1,5691480,[-57,30],'US'],['Houston','TX',-95.0,29.68,4303345,[-88,22.5],'US'],['Vancouver','BC',-123.1,49.28,3778996,[-150,48],'CA'],['Virginia','VA',-76.33,36.9,3239638,[-54,35.5],'US'],['Seattle and Tacoma','WA',-122.38,47.45,3156598,[-150,44],'US'],['Charleston','SC',-79.92,32.83,2565297,[-56,32.5],'US'],['Oakland','CA',-122.32,37.8,2253976,[-150,38],'US'],['Montréal','QC',-73.53,45.56,1510000,[-57,48.5],'CA'],['Jacksonville','FL',-81.55,30.38,1388841,[-60,26.5],'US'],['Prince Rupert','BC',-130.33,54.3,885797,[-150,53],'CA'],['Halifax','NS',-63.57,44.65,502000,[-50,43.5],'CA']].map(([n,s,x,y,teu,from,k])=>({n,s,ll:[x,y],teu,from,k,off:{'Los Angeles':[-58,-6],'Long Beach':[-20,38],Savannah:[-52,-6],Charleston:[58,-8],Jacksonville:[0,34],Vancouver:[0,-22]}[n]}));
const CHI=[-87.65,41.85],MSP=[-93.26,44.98],AMA=[-101.83,35.22],MEM=[-90.05,35.1];
const LANES=[['Los Angeles to Chicago','BNSF Southern Transcon',[[-118.2,33.8],[-117.02,34.9],[-111.65,35.2],[-106.77,34.66],AMA,[-97.34,37.69],[-94.58,39.1],[-90.37,40.95],CHI]],['Seattle to Chicago','BNSF Northern Transcon',[[-122.33,47.55],[-117.43,47.66],[-109.68,48.55],[-101.3,48.23],[-96.79,46.88],MSP,CHI]],['Oakland to Chicago','Union Pacific Overland Route',[[-122.3,37.8],[-119.81,39.53],[-111.97,41.22],[-104.82,41.14],[-95.94,41.26],CHI]],['Los Angeles to Dallas','Southern route through El Paso',[[-118.2,33.8],[-114.62,32.69],[-110.93,32.22],[-106.49,31.76],[-102.08,32],[-96.8,32.78]]],['Los Angeles to Memphis','Splits from the Transcon at Amarillo',[AMA,[-97.52,35.47],[-95.99,36.15],MEM]],['Memphis to Atlanta','Onward leg into the Southeast',[MEM,[-86.8,33.52],[-84.39,33.75]]],['Chicago to New York and New Jersey','Eastern leg through Harrisburg',[CHI,[-83.56,41.66],[-81.7,41.5],[-80,40.44],[-76.88,40.27],[-74.15,40.7]]],['Vancouver to Chicago','CPKC',[[-123,49.25],[-114.08,51.05],[-105.55,50.4],MSP,CHI]],['Montréal to Chicago','CPKC',[[-73.55,45.52],[-79.4,43.7],[-83.05,42.33],CHI]]].map(([n,r,p])=>{const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+miles(p[i-1],p[i]));return{n,r,p,d,len:d.at(-1)}});
const along=(l,t)=>{const x=Math.max(0,Math.min(1,t))*l.len;let i=1;while(i<l.d.length-1&&l.d[i]<x)i++;const k=(x-l.d[i-1])/(l.d[i]-l.d[i-1]||1);return[l.p[i-1][0]+(l.p[i][0]-l.p[i-1][0])*k,l.p[i-1][1]+(l.p[i][1]-l.p[i-1][1])*k]};
const PAL=[RGB.S,RGB.M,RGB.B,RGB.D],SHIPS=PORTS.flatMap((p,j)=>{const n=Math.max(1,Math.round(p.teu/1e6));return Array.from({length:n},(_,i)=>({kind:'sea',p,o:(i+j*.37)/n,c:PAL[(i+j)%4]}))});
const TRAINS=LANES.flatMap((l,j)=>{const n=Math.max(2,Math.round(l.len/420));return Array.from({length:n},(_,i)=>Array.from({length:7},(_,q)=>({kind:'rail',l,o:i/n+j*.13,q,c:PAL[(i*3+q+j)%4]}))).flat()});
let lane=null;
const sail=d=>{const t=((since/17000)+d.o)%1,a=d.p.from,b=d.p.ll,y=Math.sin(t*Math.PI)*1.6;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+y]};
const roll=(d,u)=>{const t=((since/(d.l.len*11))+d.o)%1;return along(d.l,t-d.q*34*u/d.l.len)};
function flayers(u){
  const on=d=>!lane||d===lane,m=[lane&&lane.n];
  return[new deck.PathLayer({id:'sea',data:PORTS,getPath:p=>Array.from({length:21},(_,i)=>{const t=i/20;return[p.from[0]+(p.ll[0]-p.from[0])*t,p.from[1]+(p.ll[1]-p.from[1])*t+Math.sin(t*Math.PI)*1.6]}),getColor:p=>[38,118,220,on(p)?120:30],getWidth:1.5,widthUnits:'pixels',updateTriggers:{getColor:m}}),
  new deck.PathLayer({id:'rail',data:LANES,pickable:true,autoHighlight:true,highlightColor:[232,62,28,255],getPath:l=>l.p,getColor:l=>[...K.ink,on(l)?200:45],getWidth:l=>l===lane?5:3,widthUnits:'pixels',widthMinPixels:2,jointRounded:true,capRounded:true,updateTriggers:{getColor:m,getWidth:m}}),
  new ScatterplotLayer({id:'ports',data:PORTS,pickable:true,autoHighlight:true,highlightColor:[232,62,28,120],getPosition:p=>p.ll,getRadius:p=>Math.sqrt(p.teu/1e6)*7+3,radiusUnits:'pixels',getFillColor:[232,62,28,60],stroked:true,getLineColor:[232,62,28,255],lineWidthMinPixels:2}),
  new ColumnLayer({id:'ships',data:SHIPS.filter(d=>on(d.p)),diskResolution:4,vertices:[[1,.5],[-1,.5],[-1,-.5],[1,-.5]],radius:24e3*u,extruded:true,getPosition:sail,getElevation:22e3*u,getFillColor:d=>d.c,updateTriggers:{getPosition:since},material:{ambient:.62,diffuse:.6}}),
  new ColumnLayer({id:'trains',data:TRAINS.filter(d=>on(d.l)),diskResolution:4,vertices:[[1,.5],[-1,.5],[-1,-.5],[1,-.5]],radius:19e3*u,extruded:true,getPosition:d=>roll(d,u),getElevation:19e3*u,getFillColor:d=>d.c,updateTriggers:{getPosition:since,getElevation:u},material:{ambient:.62,diffuse:.6}})];
}
function fpanel(){
  $('rh').innerHTML='<b>14 ports, 9 rail lanes</b><span>Port volume in 2025, in TEU (20-foot units)</span>';const mx=PORTS[0].teu;
  $('list').innerHTML=PORTS.map((p,i)=>`<li><button class="li${lane===p?' now':''}" data-p="${i}" style="--c:var(--M)"><i></i><b>${esc(p.n)}</b><em><strong>${(p.teu/1e6).toFixed(p.teu<1e6?2:1)}M</strong></em><span class="split"><i style="background:var(--S);width:${p.teu/mx*100}%"></i></span></button></li>`).join('')+LANES.map((l,i)=>`<li><button class="li${lane===l?' now':''}" data-l="${i}" style="--c:var(--ink)"><i></i><b>${esc(l.n)}</b><em></em><small>${esc(l.r)}</small></button></li>`).join('')+'<li class="none">Sources: <a href="https://market-insights.upply.com/en/largest-container-ports-in-the-world" target="_blank" rel="noopener noreferrer">Upply</a> for US ports, <a href="https://www.pmsaship.com/maritime-insights-blog/december2025teusfinal" target="_blank" rel="noopener noreferrer">PMSA</a> for Vancouver and Prince Rupert, <a href="https://www.freightamigo.com/en/blog/logistics/largest-ports-in-canada-a-2026-logistics-guide/" target="_blank" rel="noopener noreferrer">FreightAmigo</a> for Montréal and Halifax.</li>';
  document.querySelectorAll('.list .li').forEach((e,i)=>i<16?e.style.setProperty('--i',i):e.style.animation='none');
  $('cap').innerHTML=lane?`<b>${esc(lane.n)}</b><span>${lane.teu?fmt(lane.teu)+' TEU in 2025, imports, exports and empties together.':esc(lane.r)+'. About '+fmt(Math.round(lane.len/50)*50)+' miles along this simplified line.'}</span>`:'<b>How containers move</b><span>More boxes at sea means a busier port. Rail lanes are simplified, and boxes on them are for show, not live tracking.</span>';
}
function pickLane(x){lane=lane===x?null:x;fpanel();if(lane)fit(lane.p||[lane.ll,[lane.ll[0]+(lane.from[0]-lane.ll[0])*.35,lane.ll[1]+(lane.from[1]-lane.ll[1])*.35]],5.5);else{home()}draw()}
/* Lookout: rows come live from Supabase and need the team key. Nothing from that list is stored in this repo. */
const API='https://rsyrqpzbcluivtxapogf.supabase.co/rest/v1/rpc/site_watch_list',PUB='sb_publishable_fF9zbyVi69RccejcWZlRvA_MrgqRnYz';
const RN={R:'Reported by a third party',H:'High concern',W:'Watch',N:'Not scored',I:'Directory listing, unchecked',C:'Cleared, not fake'},RC={R:[214,34,24],H:[226,112,0],W:[196,152,0],N:[120,134,138],I:[150,162,166],C:[24,150,80]};
const css=r=>`rgb(${RC[r]||RC.N})`,mem={get(){try{return localStorage.getItem('cm_key')||''}catch{return''}},set(v){try{v?localStorage.setItem('cm_key',v):localStorage.removeItem('cm_key')}catch{}}};
let W=[],WH=[],won=new Set(['R','H','W','N','I']),wsel=null;
const site=s=>String(s||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/ ?#]/)[0],digits=s=>(String(s||'').match(/\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}/g)||[]).map(x=>x.replace(/\D/g,''));
async function unlock(key){
  const r=await fetch(API,{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify({p_key:key})}),j=await r.json().catch(()=>null);
  if(!r.ok||!Array.isArray(j))throw Error(j&&j.message==='bad link'?'That key did not work.':'Could not reach the list. Try again.');
  const byW={},byP={};D.forEach(c=>{if(c.w)byW[c.w]=c;for(const p of[c.p,...c.L.map(l=>l.p)])digits(p).forEach(x=>byP[x]=c)});
  W=j.map(r=>({...r,ll:r.lat!=null&&r.lng!=null?[+r.lng,+r.lat]:null,hit:byW[site(r.site)]||digits(r.contact).map(x=>byP[x]).find(Boolean)||null,h:[r.site,r.name,r.city,r.state,r.contact,r.notes,r.grp].join(' ').toLowerCase()}));
  const o='RHWNIC';W.sort((a,b)=>o.indexOf(a.rating)-o.indexOf(b.rating)||(b.points||0)-(a.points||0)||a.site.localeCompare(b.site));mem.set(key);$('lookout').hidden=$('traf').hidden=false;badge();
}
function wfilter(){const q=S.q.toLowerCase().split(/\s+/).filter(Boolean);WH=W.filter(r=>won.has(r.rating)&&(!S.st||r.state===NAMES[S.st]||r.state===S.st)&&q.every(w=>r.h.includes(w)))}
function wpanel(){
  wfilter();const m=WH.filter(r=>r.hit).length;
  $('rh').innerHTML=`<b>${fmt(WH.length)} to look out for</b><span>Our read, not proof of fraud. Do not share.</span><div class="rate">${Object.keys(RN).map(k=>`<button data-r="${k}" aria-pressed="${won.has(k)}" style="--c:${css(k)}"><i></i>${RN[k]} <b>${W.filter(r=>r.rating===k).length}</b></button>`).join('')}</div>`;
  $('list').innerHTML=WH.slice(0,shown).map(r=>`<li><button class="li" data-w="${esc(r.id)}" style="--c:${css(r.rating)}"><i></i><b>${esc(r.site)}</b><em>${r.points!=null?esc(r.points)+' pts':''}</em><small>${esc([r.city,r.state].filter(Boolean).join(', ')||'Location unknown')} · ${esc(RN[r.rating]||r.rating)}${r.hit?' · Matches our list':''}</small></button></li>`).join('')+(WH.length>shown?'<li class="more"><button class="btn" id="more">Show more</button></li>':'')||'<li class="none">Nothing matches.</li>';
  const on=WH.filter(r=>r.ll).length;
  $('cap').innerHTML=`<b>Companies to look out for</b><span>${on} of ${WH.length} claim a mappable location. Lines join sites we think are connected.${m?` ${m} ${m===1?'shares':'share'} a website or phone with a company on the main map.`:''}</span>`;
}
function wopen(id,move=true){
  const r=W.find(r=>String(r.id)===String(id));if(!r)return;wsel=r;const same=r.grp?W.filter(x=>x.grp===r.grp&&x!==r):[],el=$('card');let u='';try{const x=new URL(r.source_url);if(/^https?:$/.test(x.protocol))u=x.href}catch{}
  el.style.setProperty('--c',css(r.rating));
  el.innerHTML=`<header><button id="back">Back</button><h2 tabindex="-1" id="ct">${esc(r.site)}</h2><p>${esc(RN[r.rating]||r.rating)}${r.points!=null?', '+esc(r.points)+' points':''}</p></header>
  ${r.hit?`<p class="fl">Shares a website or phone with ${esc(r.hit.n)} on the main map. It may be a copycat of them.</p>`:''}
  <section>${[['Name',r.name],['Claimed location',[r.city,r.state].filter(Boolean).join(', ')],['Contact shown',r.contact],['What we saw',r.notes]].filter(x=>x[1]).map(([a,b])=>`<h2>${a}</h2><p style="margin:0;overflow-wrap:anywhere;white-space:pre-line">${esc(b)}</p>`).join('')}
  ${same.length?`<h2>Connected: ${esc(r.grp)}</h2><ul class="locs">${same.map(x=>`<li>${esc(x.site)}</li>`).join('')}</ul>`:''}
  ${u?`<h2>Source</h2><p style="margin:0"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(new URL(u).hostname)}</a></p>`:''}
  <p class="note">The site is not linked here on purpose. Our rating is a judgment, not proof of fraud.</p></section>`;
  el.hidden=false;el.scrollTop=0;$('back').onclick=()=>{wsel=null;el.hidden=true;draw()};draw();if(move&&r.ll)fit([r.ll],6.5);$('ct').focus({preventScroll:true});
}
function wlayers(){
  const on=WH.filter(r=>r.ll),g={},A=[],n={};for(const r of on)if(r.grp)(g[r.grp]??=[]).push(r);for(const L of Object.values(g))for(let i=1;i<L.length;i++)A.push({a:L[0].ll,b:L[i].ll,r:L[i]});
  const pos=r=>r._p;on.forEach(r=>{const k=r.ll.join(),i=n[k]=(n[k]??-1)+1,a=i*2.4,q=i?.07*Math.sqrt(i):0;r._p=[r.ll[0]+Math.cos(a)*q,r.ll[1]+Math.sin(a)*q]});
  return[new ArcLayer({id:'wa',data:A,getSourcePosition:d=>d.a,getTargetPosition:d=>d.b,getSourceColor:d=>[...RC[d.r.rating]||RC.N,190],getTargetColor:d=>[...RC[d.r.rating]||RC.N,190],getWidth:1.6,getHeight:.4}),
  new ScatterplotLayer({id:'wd',data:[...on].reverse(),pickable:true,autoHighlight:true,highlightColor:[...K.ink,255],getPosition:pos,getRadius:3e3,radiusMinPixels:6,radiusMaxPixels:13,stroked:true,lineWidthMinPixels:1.5,getLineColor:r=>r===wsel?K.ink:K.halo,getFillColor:r=>[...RC[r.rating]||RC.N,wsel&&r!==wsel?90:240],updateTriggers:{getFillColor:wsel?.id,getLineColor:wsel?.id}})];
}
function gate(msg='',next=null){
  const el=$('card');el.style.setProperty('--c','#d62218');
  el.innerHTML=`<header><button id="back">Back</button><h2>${next?'Add a company':'Scam list'}</h2><p>Paste the team link or key</p></header><form id="kf" class="kf"><label for="k">Team link or key</label><input id="k" type="password" autocomplete="off" required><button class="btn">Open</button><p role="alert" id="km">${esc(msg)}</p><p class="note">It is the same link that opens Container site watch. This browser remembers it.</p></form>`;
  el.hidden=false;$('k').focus();$('back').onclick=()=>{el.hidden=true;history.replaceState(null,'',location.pathname)};
  $('kf').onsubmit=async e=>{e.preventDefault();const v=$('k').value.trim(),k=(v.match(/k=([\w-]{20,})/)||[,v])[1];$('km').textContent='Checking';try{await unlock(k);el.hidden=true;next?next():mode('watch')}catch(x){$('km').textContent=x.message}};
}
async function lookout(){if(W.length)return mode('watch');const k=mem.get();if(!k)return gate();try{await unlock(k);mode('watch')}catch(x){if(/key/.test(x.message))mem.set('');gate(x.message)}}
/* Projects: finished container and modular buildings, placed by city and joined to the companies behind them */
let J=[],JH=[],psel=null;
const JK={C:'Container project',M:'Modular project'},JC={C:RGB.M,M:RGB.B},team=j=>j.by.map(b=>({...b,o:D.find(c=>c.id===b.id)}));
function did(c){const L=J.filter(j=>j.by.some(b=>b.id===c.id));return L.length?`<section><h2>Projects</h2><div class="go">${L.map(j=>`<button data-j="${j.id}">${esc(j.n)}, ${esc(place(j))}</button>`).join('')}</div></section>`:''}
function pfilter(){const q=S.q.toLowerCase().split(/\s+/).filter(Boolean);JH=J.filter(j=>{const h=[j.n,j.c,j.s,NAMES[j.s],j.use,JK[j.k],...j.by.map(b=>b.n)].join(' ').toLowerCase();return(!S.st||j.s===S.st)&&(!S.c||miles(S.c,j.ll)<=S.rad)&&q.every(w=>h.includes(w))}).sort((a,b)=>a.n.localeCompare(b.n))}
function ppanel(){
  pfilter();const n=JH.filter(j=>j.k==='C').length;
  $('rh').innerHTML=`<b>${JH.length} ${JH.length===1?'project':'projects'}</b><span>${n} container, ${JH.length-n} modular</span>`;
  $('list').innerHTML=JH.map(j=>`<li><button class="li${psel===j?' now':''}" data-j="${j.id}" style="--c:var(--${j.k==='C'?'M':'B'})"><i></i><b>${esc(j.n)}</b><em>${j.b?`<strong>${j.b}</strong> ${j.k==='C'?j.b===1?'container':'containers':'modules'}`:''}</em><small>${esc(place(j))} · ${esc(j.use)}</small></button></li>`).join('')||'<li class="none">🤷 No projects match. Clear a filter or widen the distance.</li>';
  document.querySelectorAll('.list .li').forEach((e,i)=>i<16?e.style.setProperty('--i',i):e.style.animation='none');
  $('cap').innerHTML=psel?`<b>${esc(psel.n)}</b><span>${team(psel).some(b=>b.o?.G[0]&&miles(b.o.G[0].ll,psel.ll)>5)?'Lines run to the companies behind it.':team(psel).some(b=>b.o)?'The company behind it is in the same area.':esc(psel.use)+', '+esc(place(psel))}</span>`:'<b>What has been built</b><span>Taller stacks used more boxes. Red is containers, yellow is modular. Placed by city, not by address.</span>';
}
function popen(id,move=true){
  stopTour();const j=J.find(j=>j.id===id);if(!j)return;S.sel=null;history.replaceState(null,'',location.pathname);psel=j;const el=$('card');el.style.setProperty('--c',`var(--${j.k==='C'?'M':'B'})`);
  el.innerHTML=`<header><button id="back">Back</button><h2 tabindex="-1" id="ct">${esc(j.n)}</h2><p>${JK[j.k]}, ${esc(place(j))}</p></header><section>${[['What it is',j.use],[j.k==='C'?'Containers used':'Modules used',j.b],['Finished',j.f]].filter(x=>x[1]).map(([a,b])=>`<h2>${a}</h2><p style="margin:0">${esc(b)}</p>`).join('')}
  ${team(j).map(b=>`<h2>${esc(b.r)}</h2>${b.o?`<div class="go"><button data-co="${esc(b.id)}">${esc(b.o.n)}</button></div>`:`<p style="margin:0">${esc(b.n)}</p>`}`).join('')}
  <h2>Source</h2><p style="margin:0"><a href="${esc(j.src)}" target="_blank" rel="noopener noreferrer">${esc(new URL(j.src).hostname.replace('www.',''))}</a></p><p class="note">Shown by city, not at its street address.</p></section>`;
  el.hidden=false;el.scrollTop=0;$('back').onclick=()=>{psel=null;el.hidden=true;ppanel();refit();draw()};el.querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>open(b.dataset.co));
  ppanel();draw();if(move)fit([j.ll,...team(j).flatMap(b=>b.o?.G[0]?[b.o.G[0].ll]:[])],8);$('ct').focus({preventScroll:true});wake();
}
function players(u){
  const put=[],B=[],gap=46e3*u;for(const j of JH){const mx=111320*Math.cos(j.ll[1]*Math.PI/180);let x,y,i=0;do{const a=i*2.4,r=i?gap*.62*Math.sqrt(i):0;x=j.ll[0]+Math.cos(a)*r/mx;y=j.ll[1]+Math.sin(a)*r/110540;i++}while(i<90&&put.some(p=>Math.hypot((p[0]-x)*mx,(p[1]-y)*110540)<gap));put.push([x,y]);
    const n=Math.max(1,Math.min(9,Math.round(Math.sqrt(j.b||4))));for(let f=0;f<n;f++)B.push({j,p:[x,y,f*13e3*u],f})}
  const A=psel?team(psel).filter(b=>b.o?.G[0]&&miles(b.o.G[0].ll,psel.ll)>5).map(b=>({a:b.o.G[0].ll,b:psel.ll,c:RGB[b.o.t],m:miles(b.o.G[0].ll,psel.ll)})):[],o=[];
  o.push(new ColumnLayer({id:'pj',data:B,diskResolution:4,vertices:[[1,.5],[-1,.5],[-1,-.5],[1,-.5]],radius:19e3*u,extruded:true,pickable:true,autoHighlight:true,highlightColor:[...K.ink,150],getPosition:d=>d.p,getElevation:12e3*u,getFillColor:d=>{const c=JC[d.j.k],s=d.f%2?.8:1;return psel&&d.j!==psel?[...c.map(v=>v*.25+K.dim),255]:c.map(v=>v*s)},material:{ambient:.62,diffuse:.6,shininess:12,specularColor:[25,25,25]},updateTriggers:{getFillColor:[psel?.id,K.dim],getPosition:u,getElevation:u}}));
  if(A.length){o.push(new ArcLayer({id:'pa',data:A,getSourcePosition:d=>d.a,getTargetPosition:d=>d.b,getSourceColor:d=>d.c,getTargetColor:d=>d.c,getWidth:3.2,getHeight:.45}));
    if(!calm)o.push(new ScatterplotLayer({id:'pf',data:A,getPosition:(d,{index})=>pulse(d,index,since),getRadius:1,radiusUnits:'pixels',radiusScale:4.5,billboard:true,getFillColor:[...K.ink,255],updateTriggers:{getPosition:since}}))}
  return o}
const size=()=>{const r=$('map').getBoundingClientRect();return{width:r.width,height:r.height}};
function fly(v,ms=1400){vs={...vs,...v};dk?.setProps({initialViewState:{...vs,...(calm?{}:{transitionDuration:ms,transitionInterpolator:new FlyToInterpolator({speed:2})}),_:Math.random()}});draw()}
function fit(L,max=9,pad=70){
  if(!L.length||!dk)return;const xs=L.map(l=>l[0]),ys=L.map(l=>l[1]),e=.15,{width,height}=size();
  const v=new WebMercatorViewport({width,height}).fitBounds([[Math.min(...xs)-e,Math.min(...ys)-e],[Math.max(...xs)+e,Math.max(...ys)+e]],{padding:Math.min(pad,width/5,height/5)});
  fly({longitude:v.longitude,latitude:v.latitude,zoom:Math.min(max,v.zoom)});
}
const home=ms=>{const{width,height}=size(),v=new WebMercatorViewport({width,height}).fitBounds([[-124,25],[-68,50]],{padding:14});fly({longitude:-95.6,latitude:vs.pitch?37.6:38.6,zoom:v.zoom-(vs.pitch?.04:0),bearing:vs.pitch?-8:0},ms)};
const refit=()=>S.c?fit(ring(S.c,S.rad),10,20):S.st&&P.length?fit(P.map(p=>p.ll),8):home();

function profile(c){
  const x={...c.x},ev=c.ev||'';if(/linkedin\.com\/company/.test(ev))x.li??=ev;else if(/instagram\.com/.test(ev))x.ig??=ev;else if(/facebook\.com/.test(ev)&&!/marketplace/.test(ev))x.fb??=ev;
  const e=encodeURIComponent,where=[c.c,c.s].filter(Boolean).join(', '),a=(h,l,k)=>`<a href="${esc(h)}" data-k="${k}" target="_blank" rel="noopener noreferrer">${l}</a>`,ok=u=>/^https:\/\/([a-z]+\.)?(linkedin|facebook|instagram)\.com\//.test(u||'');
  const real=[[x.li,'💼 LinkedIn'],[x.fb,'👍 Facebook'],[x.ig,'📸 Instagram']].filter(y=>ok(y[0])).map(y=>a(y[0],y[1],'profile')).join('');
  const look=[a('https://www.google.com/search?q='+e(`${c.n} ${where} reviews`),'⭐ Google reviews','reviews'),a(`https://www.bbb.org/search?find_text=${e(c.n)}${where?'&find_loc='+e(where):''}`,'🛡️ BBB','reviews'),ok(x.li)?'':a('https://www.linkedin.com/search/results/companies/?keywords='+e(c.n),'💼 LinkedIn','profile'),ok(x.fb)?'':a('https://www.facebook.com/search/pages/?q='+e(c.n),'👍 Facebook','profile')].join('');
  return `<section class="pf">${real?`<h2>Their pages</h2><div class="go">${real}</div>`:''}<h2>Look them up</h2><div class="go">${look}</div><p class="note">These open a search for the company name, so check that the result is the right company.</p></section>`}
function open(id,move=true){stopTour();
  const c=D.find(c=>c.id===id);if(!c)return;S.sel=c;psel=null;track('company',c.n);const w=/^[a-z0-9.-]+$/i.test(c.w||'')?c.w:'',o=c.G[0],n=o&&within(o.ll,50,D.filter(x=>x!==c)),el=$('card');
  const gm=l=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([c.n,l.a,l.c,l.s,l.z].filter(Boolean).join(' '));
  el.style.setProperty('--c',`var(--${c.t})`);
  el.innerHTML=`<header><button id="back">Back</button><h2 tabindex="-1" id="ct">${esc(c.n)}</h2><p>${T1[c.t]}${c.k&&c.t!=='M'?', also modifies containers':''}</p></header>
  <div class="go">${c.p?`<a href="tel:${esc(c.p.replace(/[^\d+]/g,''))}">${esc(c.p)}</a>`:''}${w?`<a href="https://${esc(w)}" target="_blank" rel="noopener noreferrer">${esc(w)}</a>`:''}<button id="copy">Copy link</button>${mem.get()?'<button id="off">Take off the map</button>':''}</div>
  ${c.f?`<p class="fl">${esc(c.f)}</p>`:''}
  ${did(c)}${profile(c)}
  ${n?`<section><h2>Also within 50 miles of ${esc(o.c)}</h2><div class="near">${['S','B','D','M'].map(t=>`<div style="--c:var(--${t})"><b>${n[t]}</b><span>${{S:'sellers',B:'modular',D:'depots',M:'modifiers'}[t]}</span></div>`).join('')}</div></section>`:''}
  <section><h2>${c.L.length>1?`${c.L.length} listed addresses`:'Address'}</h2><ul class="locs">${c.L.map(l=>`<li>${esc(l.a||'Street address not listed')}<br>${esc(place(l))} ${esc(l.z)}<br>${l.p&&l.p!==c.p?esc(l.p)+' · ':''}<a href="${esc(gm(l))}" target="_blank" rel="noopener noreferrer">Google Maps</a></li>`).join('')||`<li>${c.s?esc(NAMES[c.s]||c.s)+'. No address listed':'Not listed. Check the website'}</li>`}</ul>
  ${/^https?:\/\/[^/]/i.test(c.ev||'')?`<h2>${c.k?'Why we say they modify':'Where we found them'}</h2><p style="margin:0"><a href="${esc(c.ev)}" target="_blank" rel="noopener noreferrer">${/npsa/.test(c.ev)?'NPSA listing mentions modification':esc(new URL(c.ev).hostname.replace('www.',''))}</a></p>`:''}
  <h2>Found in</h2><p style="margin:0">${esc(c.q.join(', '))}</p></section>`;
  el.hidden=false;el.scrollTop=0;$('back').onclick=close;el.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=b.dataset.j;if(S.mode!=='proj')mode('proj');popen(j)});if($('off'))$('off').onclick=e=>takeOff(c.id,e.target);
  $('copy').onclick=async e=>{try{await navigator.clipboard.writeText(location.origin+'/#'+c.id);e.target.textContent='Copied'}catch{e.target.textContent='Copy failed'}};
  history.replaceState(null,'','#'+c.id);draw();if(move&&c.G.length)fit(c.G.map(l=>l.ll),7.5);$('ct').focus({preventScroll:true});
}
function shut(){if(!S.sel)return;S.sel=null;$('card').hidden=true;history.replaceState(null,'',location.pathname)}
function close(){const id=S.sel?.id;shut();refit();document.querySelector(`.li[data-id="${CSS.escape(id||'')}"]`)?.focus({preventScroll:true})}
function area(ll,name){sweep=now();S.c=ll;S.cn=name;S.bad=false;shut();filter();refit()}

function csv(){
  const q=v=>{v=String(v??'');if(/^[=+@-]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'},rows=[['Company','Type','Modifies','City','State','Address','Phone','Website','Addresses listed','Sources','Notes']];
  hits.forEach(c=>rows.push([c.n,T1[c.t],c.k?'Yes':'',c.c,c.s,c.L[0]?.a||'',c.p,c.w,c.L.length,c.q.join('; '),c.f]));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download='conex-map.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function tip({object:o,layer}){
  if(!o||!layer)return null;if(layer.id==='wd')return{html:`<b>${esc(o.site)}</b>${esc(RN[o.rating]||'')}`,className:'tip',style:{background:K.tip[0],color:K.tip[1],padding:'9px 13px',font:'500 16px/1.35 Barlow,sans-serif'}};const c=o.c,h=layer.id==='pj'?`<b>${esc(o.j.n)}</b>${esc(o.j.use)}<br>${esc(place(o.j))}`:layer.id==='ports'?`<b>${esc(o.n)}</b>${fmt(o.teu)} TEU in 2025`:layer.id==='rail'?`<b>${esc(o.n)}</b>${esc(o.r)}`:layer.id==='gaps'?`<b>${esc(o.m.n)}, ${esc(o.m.s)}</b>${o.n.S} sellers, ${o.n.D} depots, ${o.n.M} modifiers`:c&&c.n?`<b>${esc(c.n)}</b>${T1[c.t]}<br>${esc(place(o.l))}`:'';
  return h?{html:h,className:'tip',style:{background:K.tip[0],color:K.tip[1],padding:'9px 13px',font:'500 16px/1.35 Barlow,sans-serif',maxWidth:'260px'}}:null;
}
function mode(m){stopTour();if(m!==S.mode&&VN[m])track('view',m);const was=S.mode;lane=null;S.mode=m;spot=null;spot0=now();since=spot0;if(m==='flow'){S.c=null;S.bad=false;$('near').value=''}document.body.classList.toggle('flowing',m==='flow');shut();wsel=psel=null;$('card').hidden=true;shown=80;document.body.classList.toggle('projecting',m==='proj');if(m==='watch'){S.c=null;S.bad=false;$('near').value=''}document.body.classList.toggle('watching',m==='watch');filter();if(m==='gaps')drop=calm?null:{t:now(),ms:1700,fall:false};document.querySelectorAll('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));slide();
  if(was==='flow'&&m!=='flow'&&m!=='watch')setTimeout(()=>S.mode===m&&home(),950);
  const flat=m==='points'||m==='watch';$('tilt').textContent=flat?'2D':'3D';panel();$('list').scrollTop=0;fly({pitch:flat?0:48,bearing:flat?0:-8},900)}

function slide(){const b=document.querySelector('#modes [aria-pressed=true]'),i=$('ink');if(b&&!b.hidden){$('modes').scrollTo({left:b.offsetLeft-60,behavior:calm?'auto':'smooth'});i.style.width=b.offsetWidth+'px';i.style.transform=`translateX(${b.offsetLeft}px)`}}
/* Tour: fly the busiest metros one by one */
let stops=[],ti=0,tt0;
function stopTour(){if(!tour)return;clearTimeout(tour);tour=0;$('tour').textContent='▶️ Play tour';$('tour').setAttribute('aria-pressed',false);$('cap').classList.remove('show');panel()}
function playTour(){
  if(tour)return stopTour(),home();if(S.mode!=='stacks')mode('stacks');shut();Object.assign(S,{st:'',c:null,q:'',src:'',bad:false,types:new Set(ORDER)});for(const i of['q','near','state','src'])$(i).value='';filter();
  if(!stops.length){const c=M.map(m=>({m,n:within(m.ll,GAPR)})).sort((a,b)=>b.n.all-a.n.all);for(let s of c)if(stops.length<8&&!stops.some(x=>miles(x.m.ll,s.m.ll)<150)){const big=M.find(m=>miles(m.ll,s.m.ll)<75);s=c.find(x=>x.m===big);stops.push(s)}}
  ti=0;$('tour').textContent='⏹️ Stop tour';$('tour').setAttribute('aria-pressed',true);
  const go=()=>{if(ti>=stops.length){stopTour();home(2600);return}const s=stops[ti++];
    $('cap').innerHTML=`<b>${esc(s.m.n)}</b><span>${s.n.all} companies within ${GAPR} miles. ${s.n.S} sell or rent, ${s.n.B} build modular, ${s.n.M} modify containers.</span>`;$('cap').classList.remove('show');void $('cap').offsetWidth;$('cap').classList.add('show');
    fly({longitude:s.m.ll[0],latitude:s.m.ll[1]-.12,zoom:7.7,pitch:58,bearing:ti%2?18:-26},2600);tour=setTimeout(go,calm?4200:5600)};tour=1;go();
}
/* Companies people add. They live in Supabase and are merged over data.json, so no push is needed */
let base=[],PL=null;
const RPC=API.replace('site_watch_list','conex_map_'),who={get(){try{return localStorage.getItem('cm_who')||''}catch{return''}},set(v){try{localStorage.setItem('cm_who',v)}catch{}}};
async function rpc(f,body){const r=await fetch(RPC+f,{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>null);if(!r.ok)throw Error(j?.message==='bad link'?'That key did not work.':j?.code==='P0001'?j.message:'Could not save. Check the fields and try again.');return j}
const prep=c=>{c.L??=[];c.q??=[];c.G=c.L.filter(l=>l.ll);c.c??=c.L[0]?.c||'';c.s??=c.L[0]?.s||'';c.m??=c.q.length;c.f??='';c.cities=new Set(c.L.map(l=>l.c.toLowerCase()+l.s)).size;c.h=[c.n,c.w,c.c,c.s,NAMES[c.s],...c.L.flatMap(l=>[l.c,l.s,NAMES[l.s],l.z])].join(' ').toLowerCase()};
const metros=()=>{gaps=M.map(m=>{const n=within(m.ll,GAPR);return{m,n,r:(n.S+n.D)/Math.max(n.M,.5)}}).filter(g=>g.n.S+g.n.D>=5).sort((a,b)=>(!!a.n.M-!!b.n.M)||b.r-a.r)};
function merge({live=[],hidden=[]}){const out=new Set([...hidden,...live.map(c=>c.id)]);D=[...D.filter(c=>!out.has(c.id)),...live].sort((a,b)=>a.n.localeCompare(b.n))}
function changed(){metros();filter()}
let copied=false;
async function sync(k){ // the first visit with the key copies the map file into the database
  const p=await rpc('pending',{p_key:k});
  if(p.base<base.length&&!copied){copied=true;const rows=base.map(({id,n,t,k,w,p,ev,f,q,L})=>({id,n,t,k,w,p,ev,f,q,L}));for(let i=0;i<rows.length;i+=250)await rpc('import',{p_key:k,p_rows:rows.slice(i,i+250)})}
  return p.rows}
async function badge(){const k=mem.get();if(!k)return;try{const n=(await sync(k)).length;$('add').textContent=n?`Add or review (${n})`:'Add company'}catch{}}
async function spots(){if(PL)return PL;const r=await fetch('/places.txt');if(!r.ok)throw Error('Could not load the place list. Try again.');const L={z:new Map(),c:new Map()};for(const x of(await r.text()).split('\n')){const[z,c,s,lo,la]=x.split('|');if(!s)continue;const k=c.toLowerCase()+'|'+s;if(z)L.z.set(z,{c,s,ll:[+lo,+la]});if(!L.c.has(k))L.c.set(k,[+lo,+la])}return PL=L}
function addForm(){
  if(!mem.get())return gate('',addForm);spots().catch(()=>{});const el=$('card');el.style.setProperty('--c','var(--M)');
  const sts=Object.keys(NAMES).sort((x,y)=>NAMES[x].localeCompare(NAMES[y])),f=(id,l,x='')=>`<label class="f"><span>${l}</span><input id="${id}" autocomplete="off" ${x}></label>`;
  el.innerHTML=`<header><button id="back">Back</button><h2 tabindex="-1" id="ct">Add a company</h2><p>Everyone sees it on the map right away</p></header><div id="queue"></div>
  <form id="af" class="kf">${f('an','Company name','required maxlength="160"')}<label class="f"><span>Type</span><select id="at">${ORDER.map(t=>`<option value="${t}">${T1[t]}</option>`).join('')}</select></label>
  <label class="ck"><input type="checkbox" id="ak"> They modify containers</label>
  <div class="two">${f('az','ZIP (US only)','inputmode="numeric" maxlength="5"')}<label class="f"><span>State or province</span><select id="as"><option value=""></option>${sts.map(s=>`<option value="${s}">${NAMES[s]}</option>`).join('')}</select></label></div>
  ${f('ac','City')}${f('aa','Street address (optional)')}${f('aw','Website')}${f('ap','Phone','type="tel" maxlength="60"')}${f('ae','Link, such as their Facebook page')}${f('ao','Your name','required maxlength="60"')}
  <button class="btn go1">Add to the map</button><p role="alert" id="km"></p></form>`;
  el.hidden=false;el.scrollTop=0;$('ao').value=who.get();$('back').onclick=()=>{el.hidden=true};$('ct').focus({preventScroll:true});queue();
  $('at').onchange=()=>{if($('at').value==='M')$('ak').checked=true};
  $('az').oninput=async()=>{const z=$('az').value.trim();if(!/^\d{5}$/.test(z))return;try{const p=(await spots()).z.get(z);if(p&&$('ac')){$('ac').value=p.c;$('as').value=p.s}}catch{}};
  $('af').onsubmit=async e=>{e.preventDefault();const m=$('km'),b=el.querySelector('.go1'),v=i=>$(i).value.trim(),w=site(v('aw')),ph=digits(v('ap'))[0],c=v('ac'),s=$('as').value,z=v('az'),n=v('an');
    if(w&&!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(w)){m.textContent='That website does not look right. Try something like example.com';return}
    if(/(^|\.)(facebook|instagram|linkedin)\.com$/.test(w)){m.textContent='Put social media links in the Link box instead.';return}
    const dup=D.find(x=>w&&x.w===w||ph&&[x.p,...x.L.map(l=>l.p)].some(q=>digits(q).includes(ph))||x.n.toLowerCase()===n.toLowerCase()&&(!s||x.s===s));
    if(dup){m.innerHTML=`Already on the map: <button type="button" class="link" id="dp">${esc(dup.n)}</button>`;$('dp').onclick=()=>open(dup.id);return}
    let ev=v('ae');if(ev&&!/^https?:/i.test(ev))ev='https://'+ev;
    m.textContent='Saving';b.disabled=true;who.set(v('ao'));
    try{const P=await spots(),ll=P.z.get(z)?.ll||P.c.get(c.toLowerCase()+'|'+s)||null;if((c||z)&&!ll)throw Error('We could not find that place. Check the ZIP, or the city and state.');
      const slug=n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100),r=await rpc('add',{p_key:mem.get(),p_who:v('ao'),p_row:{n,t:$('at').value,k:$('ak').checked,w,p:v('ap'),ev,loc:{a:v('aa'),c,s,z,lng:ll?.[0],lat:ll?.[1]},taken:base.map(x=>x.id).filter(i=>i.startsWith(slug))}});
      put(r);track('add',r.n);open(r.id)}catch(x){m.textContent=x.message;b.disabled=false;if(/key/.test(x.message)){mem.set('');gate(x.message,addForm)}}};
}
function put(r){merge({live:[r]});prep(D.find(c=>c.id===r.id));Object.assign(S,{st:'',c:null,q:'',src:'',bad:false,types:new Set(ORDER)});for(const i of['q','near','state','src'])$(i).value='';changed()}
async function queue(){
  let rows;try{rows=await sync(mem.get())}catch(x){if(/key/.test(x.message)){mem.set('');gate(x.message,addForm)}return}
  const q=$('queue');if(!q||!rows.length)return;
  q.innerHTML=`<h2>${rows.length} to review</h2>${rows.map(r=>`<div class="rv" data-r="${esc(r.id)}"><b>${esc(r.n)}</b><small>${esc([r.L[0]&&place(r.L[0]),T1[r.t]].filter(Boolean).join(' · '))}${r.f?'<br>'+esc(r.f):''}</small>${/^https?:/i.test(r.ev)?`<a href="${esc(r.ev)}" target="_blank" rel="noopener noreferrer">See where we found it</a>`:''}<div class="row"><button class="btn" data-ok="live">Put on map</button><button class="btn" data-ok="hidden">Skip</button></div></div>`).join('')}<p id="qm" role="alert"></p><h2>Or add one yourself</h2>`;
  q.onclick=async e=>{const b=e.target.closest('[data-ok]');if(!b)return;const d=b.closest('.rv');b.disabled=true;
    try{const r=await rpc('status',{p_key:mem.get(),p_who:$('ao').value.trim()||who.get()||'Team',p_id:d.dataset.r,p_status:b.dataset.ok});if(b.dataset.ok==='live')put(r);d.remove();q.querySelector('h2').textContent=q.querySelectorAll('.rv').length+' to review';badge()}catch(x){b.disabled=false;$('qm').textContent=x.message}};
}
async function takeOff(id,b){
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Press again to take it off';return}
  b.disabled=true;try{const k=mem.get();await sync(k);await rpc('status',{p_key:k,p_who:who.get()||'Team',p_id:id,p_status:'hidden'});D=D.filter(c=>c.id!==id);close();changed()}catch(x){b.disabled=false;b.textContent=x.message}
}
/* Feature requests: anyone can send one, only people with the team key can read them */
function askForm(){
  const el=$('card');shut();el.style.setProperty('--c','var(--M)');
  el.innerHTML=`<header><button id="back">Back</button><h2 tabindex="-1" id="ct">Request a feature</h2><p>What would make this map more useful to you?</p></header>
  <form id="rf" class="kf"><label class="f"><span>Your idea</span><textarea id="rt" rows="5" maxlength="1000" required></textarea></label><label class="f"><span>Your name (optional)</span><input id="rn" autocomplete="off" maxlength="60"></label><button class="btn go1">Send it</button><p role="alert" id="km"></p></form><div id="asks"></div>`;
  el.hidden=false;el.scrollTop=0;$('rn').value=who.get();$('back').onclick=()=>{el.hidden=true};$('ct').focus({preventScroll:true});asks();
  $('rf').onsubmit=async e=>{e.preventDefault();const b=el.querySelector('.go1'),m=$('km');b.disabled=true;m.textContent='Sending';try{await rpc('request',{p_text:$('rt').value,p_who:$('rn').value.trim()});$('rt').value='';m.textContent='🎉 Got it, thank you!';track('request');asks()}catch(x){m.textContent=x.message}b.disabled=false};
}
async function asks(){
  const k=mem.get();if(!k)return;let r;try{r=await rpc('requests',{p_key:k})}catch{return}const q=$('asks');if(!q)return;
  q.innerHTML=r.length?`<h2>${r.length} open ${r.length===1?'request':'requests'}</h2>${r.map(x=>`<div class="rv"><p>${esc(x.body)}</p><small>${esc([x.who,new Date(x.at).toLocaleDateString('en-US',{month:'short',day:'numeric'})].filter(Boolean).join(' · '))}</small><button class="btn" data-id="${+x.id}">Mark done</button></div>`).join('')}`:'';
  q.onclick=async e=>{const b=e.target.closest('[data-id]');if(!b)return;b.disabled=true;try{await rpc('request_done',{p_key:k,p_id:+b.dataset.id});asks()}catch(x){b.disabled=false;b.textContent='Try again'}};
}
/* One short welcome on the first visit */
function hello(){
  let seen='';try{seen=localStorage.getItem('cm_hi')}catch{}if(seen||location.hash.length>1)return;const d=$('hi');
  d.innerHTML=`<h2 id="hih">👋 Welcome to Conex Map</h2><p>See who sells, builds, designs, stores and modifies containers across the US and Canada.</p><ul><li><span>🔎</span>Search a company, city or state</li><li><span>📍</span>Type a ZIP to see who is nearby</li><li><span>📦</span>Pick any box to see who it is</li><li><span>🏙️</span>Open Projects to see what has been built</li><li><span>🚢</span>Open Movement to see how containers travel</li></ul><button class="btn go1" id="hio">Explore the map</button>`;
  const bye=()=>{d.close();try{localStorage.setItem('cm_hi','1')}catch{}};d.onclose=()=>{try{localStorage.setItem('cm_hi','1')}catch{}};d.onclick=e=>{if(e.target===d)bye()};d.showModal();$('hio').onclick=bye}
/* Visit counts: no cookies and no IP address. A random id lasts until the tab closes */
let TQ=[],TV=null,TS='',tt9=0;
const quiet=navigator.webdriver&&!window.cmTest||navigator.doNotTrack==='1';
function track(k,v=''){if(quiet||!TS)return;v=String(v).trim().slice(0,120);if(/@|\d{7,}/.test(v.replace(/[ ().-]/g,'')))return;TQ.push({k,v});clearTimeout(tt9);tt9=setTimeout(flush,3000)}
function flush(){if(!TS||!TV&&!TQ.length)return;const body={p_sid:TS,p_visit:TV,p_events:TQ.splice(0,40)};TV=null;fetch(RPC+'log',{method:'POST',keepalive:true,headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{})}
function visit(){
  if(quiet)return;const u=new URL(location.href),q=u.searchParams,g=n=>(q.get(n)||'').trim();let old='',ret=false;
  try{old=sessionStorage.getItem('cm_sid')||'';ret=localStorage.getItem('cm_seen')==='1';localStorage.setItem('cm_seen','1')}catch{}
  TS=old||(crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16)));
  try{sessionStorage.setItem('cm_sid',TS)}catch{}
  let ref='';try{ref=new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./,'');if(ref===location.hostname)ref='';ref=ref==='lnkd.in'?'linkedin':ref==='t.co'?'x':ref.replace(/^(linkedin|facebook|instagram|google|bing|youtube|tiktok|x)\.com$/,'$1')}catch{}
  const touch=matchMedia('(pointer:coarse)').matches,w=Math.min(screen.width,screen.height);
  if(!old)TV={source:g('from')||g('utm_source')||(q.has('fbclid')?'facebook':q.has('gclid')?'google ads':''),ref,campaign:g('utm_campaign'),device:!touch?'Computer':w<600?'Phone':'Tablet',ret,team:!!mem.get()||/^#(k=|lookout)/.test(location.hash)};
  for(const n of['from','utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'])q.delete(n);if(u.href!==location.href)history.replaceState(null,'',u.pathname+u.search+u.hash);
  setTimeout(flush,1200);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  document.addEventListener('click',e=>{const l=e.target.closest('#card a[href]');if(l&&S.sel)track(l.dataset.k?l.dataset.k:l.protocol==='tel:'?'phone':/google\./.test(l.hostname)?'maps':'website',S.sel.n)},true);
}
const VN={stacks:'Stacks',points:'Points',nets:'Networks',flow:'Movement',gaps:'Gaps',proj:'Projects'},RG=new Intl.DisplayNames(['en'],{type:'region'});
function traffic(days=30,team=false){
  const k=mem.get();if(!k)return;const el=$('card');shut();el.style.setProperty('--c','var(--M)');
  el.innerHTML=`<header><button id="back">Back</button><h2 tabindex="-1" id="ct">Traffic</h2><p>Only people with the team link see this</p></header><section><div class="row tr">${[7,30,90].map(d=>`<button class="btn" data-d="${d}" aria-pressed="${d===days}">${d} days</button>`).join('')}</div><label class="ck"><input type="checkbox" id="tm" ${team?'checked':''}> Count our own team</label><div id="td" aria-live="polite">Loading</div></section>`;
  el.hidden=false;el.scrollTop=0;$('back').onclick=()=>{el.hidden=true};$('ct').focus({preventScroll:true});el.querySelector('.tr').onclick=e=>{const b=e.target.closest('[data-d]');if(b)traffic(+b.dataset.d,team)};$('tm').onchange=e=>traffic(days,e.target.checked);
  const box=$('td');rpc('traffic',{p_key:k,p_days:days,p_team:team}).then(t=>{
    const pc=n=>t.visits?Math.round(n/t.visits*100)+'%':'0%',mx=Math.max(1,...t.days.map(d=>d.n)),day=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
    const list=(h,r,f=x=>x)=>r.length?`<h2>${h}</h2>${r.map(x=>`<p class="tb"><span>${esc(f(x.l))}</span><b>${fmt(x.n)}</b><i style="width:${x.n/r[0].n*100}%"></i></p>`).join('')}`:'';
    const ac={website:'🌐 Website visits',phone:'📞 Phone taps',profile:'💼 LinkedIn and social clicks',reviews:'⭐ Review lookups',maps:'🗺️ Google Maps opens',download:'⬇️ List downloads',tour:'▶️ Tours played',request:'💡 Feature requests',add:'➕ Companies added'},A=Object.entries(ac).filter(([x])=>t.actions[x]).map(([x,l])=>({l,n:t.actions[x]})).sort((x,y)=>y.n-x.n);
    box.innerHTML=!t.visits?'<p>No visits counted yet for these dates.</p>':`<div class="near tn"><div><b>${fmt(t.visits)}</b><span>visits</span></div><div><b>${pc(t.engaged)}</b><span>clicked or searched</span></div><div><b>${pc(t.returning)}</b><span>came back</span></div></div>
    <h2>Visits by day</h2><div class="dy" role="img" aria-label="Visits by day, busiest day ${mx}">${t.days.map(d=>`<i style="height:${d.n/mx*100}%" title="${day(d.d)}: ${d.n}"></i>`).join('')}</div><p class="dl"><span>${day(t.days[0].d)}</span><span>Today</span></p>
    ${list('Where they came from',t.sources)}${list('Campaigns',t.campaigns)}${list('Companies they opened',t.companies)}${list('What they searched',t.searches)}${list('What they did',A)}${list('Views they used',t.views,x=>VN[x]||x)}${list('Countries',t.countries,x=>{try{return/^[a-z]{2}$/i.test(x)&&!/^(xx|t1)$/i.test(x)?RG.of(x.toUpperCase()):'Unknown'}catch{return x}})}${list('Devices',t.devices)}
    <p class="note">To see which post or email sends people, add a tag to the link you share, like conexmap.com/?from=linkedin</p>`}).catch(x=>{box.textContent=x.message});
}
async function start(){visit();
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.json()};
  const changes=rpc('changes',{}).catch(()=>null);let data;[data,geo,J]=await Promise.all([get('/data.json'),get('/geo.json'),get('/projects.json').catch(()=>[])]);
  D=data.companies;Z=data.zip3;M=data.metros;const BIG=new Set(['Los Angeles','Phoenix','Denver','Dallas','Houston','San Antonio','Atlanta','Miami','Chicago','New York','Toronto','Calgary','Seattle','Minneapolis','Kansas City','Charlotte','Salt Lake City','New Orleans']);M.forEach(m=>{m.big=BIG.has(m.n);if(m.n==='New South Memphis')m.n='Memphis'});M=M.filter(m=>m.n!=='Meads');
  base=D;D=[...D];const more=await Promise.race([changes,new Promise(r=>setTimeout(r,2500))]);if(more)merge(more);else changes.then(m=>{if(m){merge(m);D.forEach(prep);changed()}});
  D.forEach(prep);metros();
  const sts=[...new Set(D.flatMap(c=>[c.s,...c.L.map(l=>l.s)]).filter(s=>NAMES[s]))].sort((a,b)=>NAMES[a].localeCompare(NAMES[b]));
  $('state').innerHTML+=sts.map(s=>`<option value="${s}">${NAMES[s]}</option>`).join('');
  const sc={};D.forEach(c=>c.q.forEach(s=>sc[s]=(sc[s]||0)+1));$('src').innerHTML+=Object.entries(sc).sort((a,b)=>b[1]-a[1]).map(([s,n])=>`<option value="${esc(s)}">${esc(s)} (${n})</option>`).join('');
  $('upd').textContent='Updated '+new Date(data.updated+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})+'.';
  filter();
  try{
    if(!Deck||!document.createElement('canvas').getContext('webgl2'))throw Error('webgl');
    await document.fonts.load('600 14px Barlow');
    dk=new Deck({parent:$('map'),style:{zIndex:0},views:new MapView({repeat:false}),initialViewState:{...vs,zoom:2.6,pitch:0,bearing:0,minZoom:2.4,maxZoom:13,maxPitch:65},controller:{touchRotate:true},getTooltip:tip,pickingRadius:4,
      getCursor:({isDragging,isHovering})=>isDragging?'grabbing':isHovering?'pointer':'crosshair',
      onViewStateChange:({viewState:v})=>{vs={longitude:v.longitude,latitude:v.latitude,zoom:v.zoom,pitch:v.pitch,bearing:v.bearing,minZoom:2.4,maxZoom:13,maxPitch:65};const z=Math.min(11,Math.max(2,Math.round(v.zoom*2)/2));if(z!==level)draw()},
      onClick:i=>{stopTour();if(S.mode==='flow'){if(i.object&&/^(ports|rail)$/.test(i.layer.id))pickLane(i.object);return}if(i.object){if(i.layer.id==='wd')return wopen(i.object.id,false);if(i.layer.id==='pj')return popen(i.object.j.id,false);if(i.layer.id==='gaps')return area(i.object.m.ll,i.object.m.n);if(i.object.c)return open(i.object.c.id,false)}
        if(S.mode==='watch'||S.mode==='proj')return;if(i.coordinate){const near=M.map(m=>[miles(i.coordinate,m.ll),m]).sort((a,b)=>a[0]-b[0])[0];$('near').value='';area(i.coordinate.slice(0,2),near[0]<15?near[1].n:near[0]<400?`a point ${Math.round(near[0]/5)*5} miles from ${near[1].n}`:'this point')}}});
    home(2400);rain();first=false;slide();setTimeout(hello,calm?300:2600);
    let rz;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!S.sel&&!S.c&&!S.st)home(300)},200)}).observe($('map'));
  }catch(e){$('cap').innerHTML='<b>The 3D map needs a newer browser</b><span>Search, filters and the list still work.</span>';dk=null;first=false;count()}
  if(mem.get()){$('lookout').hidden=$('traf').hidden=false;badge()}
  const hash=()=>{const id=decodeURIComponent(location.hash.slice(1)),k=id.match(/^k=([\w-]{20,})$/);if(k){mem.set(k[1]);history.replaceState(null,'',location.pathname);return lookout()}if(id==='lookout'){history.replaceState(null,'',location.pathname);return lookout()}if(id&&id!==S.sel?.id)open(id)};hash();addEventListener('hashchange',hash);
}
let deb;const later=(f,ms)=>{clearTimeout(deb);deb=setTimeout(f,ms)};
let qt;$('q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{const v=e.target.value.trim();if(v.length>2&&S.mode!=='watch')track('search',v)},1600)});$('near').addEventListener('change',e=>{if(e.target.value.trim())track('near',e.target.value)});
$('q').oninput=e=>later(()=>{S.q=e.target.value.trim();shut();if(S.mode==='gaps'||S.mode==='flow')mode('stacks');filter()},130);
$('near').oninput=e=>later(()=>{const r=findNear(e.target.value);S.bad=r===undefined;S.c=r?r.ll:null;S.cn=r?r.n:'';if(S.c)sweep=now();shut();filter();if(!S.bad)refit()},400);
$('state').onchange=e=>{S.st=e.target.value;shut();filter();refit()};
$('rad').onchange=e=>{S.rad=+e.target.value;filter();if(S.c)refit()};
$('src').onchange=e=>{S.src=e.target.value;shut();filter()};
$('types').onclick=e=>{const b=e.target.closest('.ty');if(!b)return;const t=b.dataset.t;
  if(S.types.size===ORDER.length)S.types=new Set([t]);else{S.types.has(t)?S.types.delete(t):S.types.add(t);if(!S.types.size)S.types=new Set(ORDER)}shut();filter();document.querySelector(`.ty[data-t="${t}"]`).focus()};
$('bars').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.st=S.st===b.dataset.s?'':b.dataset.s;$('state').value=S.st;shut();filter();refit()};
$('clear').onclick=()=>{Object.assign(S,{types:new Set(ORDER),st:'',q:'',src:'',c:null,bad:false});for(const i of['q','near','state','src'])$(i).value='';shut();filter();home()};
$('traf').onclick=()=>{sheet(false);if(S.mode==='watch')mode('stacks');traffic()};$('ask').onclick=()=>{sheet(false);if(S.mode==='watch')mode('stacks');askForm()};$('scam').onclick=()=>{sheet(false);lookout()};$('add').onclick=()=>{shut();addForm()};$('fbtn').onclick=()=>sheet(true);$('fdone').onclick=()=>{sheet(false);toMap()};
$('theme').onclick=()=>skin(document.documentElement.dataset.theme==='dark'?'light':'dark',true);skin(document.documentElement.dataset.theme||'light');
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{let v='';try{v=localStorage.getItem('cm_theme')}catch{}if(!v)skin(e.matches?'dark':'light')});addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('filters'))sheet(false)});
$('csv').addEventListener('click',()=>track('download'));$('csv').onclick=csv;
$('rh').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=b.dataset.r;won.has(r)?won.delete(r):won.add(r);wpanel();draw();document.querySelector(`[data-r="${r}"]`).focus()};
let taps=0,tt;$('brand').onclick=()=>{clearTimeout(tt);tt=setTimeout(()=>taps=0,1600);if(++taps===3){taps=0;lookout()}};
$('modes').onclick=e=>{const b=e.target.closest('button');if(b)b.dataset.m==='watch'?lookout():mode(b.dataset.m)};
$('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id!=='more')toMap();if(b.id==='more'){shown+=80;const y=$('list').scrollTop;panel();$('list').scrollTop=y}else if(b.dataset.w)wopen(b.dataset.w);else if(b.dataset.j)popen(b.dataset.j);else if(b.dataset.p)pickLane(PORTS[b.dataset.p]);else if(b.dataset.l)pickLane(LANES[b.dataset.l]);else if(b.dataset.g){const m=gaps[b.dataset.g].m;S.c=null;fly({longitude:m.ll[0],latitude:m.ll[1],zoom:6},1200)}else open(b.dataset.id)};
$('zin').onclick=()=>fly({zoom:Math.min(13,vs.zoom+1)},350);$('zout').onclick=()=>fly({zoom:Math.max(2.4,vs.zoom-1)},350);
$('tilt').onclick=()=>{const f=vs.pitch>5;$('tilt').textContent=f?'2D':'3D';fly({pitch:f?0:48,bearing:f?0:-8},600)};
$('home').onclick=()=>{stopTour();home()};$('tour').onclick=()=>{if(!tour)track('tour');playTour()};for(const t of['pointerdown','click'])for(const e of document.querySelectorAll('.tour,.ctl,.scan'))e.addEventListener(t,v=>v.stopPropagation());
document.addEventListener('input',()=>stopTour());document.addEventListener('click',e=>{if(e.target.closest('[data-t],#clear,#dock,.dock'))stopTour()},true);addEventListener('resize',slide);
$('map').addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS')stopTour()});$('map').addEventListener('wheel',()=>stopTour(),{passive:true});
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('q').focus()}if(e.key==='Escape'){if(S.sel)close();else if(!$('card').hidden)$('back')?.click()}});
start().catch(()=>{$('cap').innerHTML='<b>The data did not load</b><span>Refresh the page.</span>'});
}
