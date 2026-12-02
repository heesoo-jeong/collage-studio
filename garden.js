// 들정원 엔진 — 절차적 식물 생성 · 불규칙 식재 · 계절 · 바람
// 들정원 샌드박스(heesoo-jeong.github.io/garden)에서 가져와 콜라주 공방에 붙인 모듈
import * as THREE from 'three';
const MAXP=3000;
const SP = {
  eoksae:   {ko:'억새', la:'Miscanthus sinensis', type:'grass', head:'plume', h:1.6, w:.9, bloom:[9,10], fl:'#e6dcc6', leaf:'#76875a', fall:'#c9a56e', blades:46, bl:1.15, bw:.03, stems:[4,8], tilt:.35, arch:.25},
  sukeuryeong:{ko:'수크령', la:'Pennisetum alopecuroides', type:'grass', head:'plume', brush:true, h:.75, w:.75, bloom:[8,10], fl:'#b59a8a', leaf:'#7f9160', fall:'#c7aa75', blades:52, bl:.7, bw:.016, stems:[9,15], tilt:.75, arch:.55},
  molinia:  {ko:'몰리니아', la:'Molinia caerulea', type:'grass', head:'plume', h:1.1, w:.55, bloom:[8,9], fl:'#9b8a6a', leaf:'#6f8556', fall:'#d4a85c', blades:34, bl:.55, bw:.014, stems:[8,14], tilt:.32, arch:.1, thinPlume:true},
  saechoo:  {ko:'사초', la:'Carex', type:'grass', head:'none', h:.35, w:.5, bloom:[5,5], fl:'#8a8a5f', leaf:'#8c9a5c', fall:'#a5965e', blades:44, bl:.45, bw:.011, stems:[0,0], ever:true},
  stipa:    {ko:'나래새', la:'Stipa tenuissima', type:'grass', head:'plume', h:.55, w:.55, bloom:[6,8], fl:'#e8dcb0', leaf:'#a9b276', fall:'#dccb94', blades:64, bl:.5, bw:.006, stems:[10,18], tilt:.55, arch:.6, thinPlume:true},
  echinacea:{ko:'에키네시아', la:'Echinacea purpurea', type:'clump', head:'daisy', petals:14, droop:.55, cc:'#9a4a18', cone:1.6, hsz:1.15, h:.9, w:.5, bloom:[7,8], fl:'#c86b98', leaf:'#5e7a45', stems:[3,6], tilt:.3, branch:.25, bAng:.5, ll:.12, lw:.035, basal:8, bl:.2, bw:.06},
  rudbeckia:{ko:'루드베키아', la:'Rudbeckia fulgida', type:'clump', head:'daisy', petals:13, droop:.22, cc:'#2a1a10', cone:1.2, h:.7, w:.5, bloom:[7,9], fl:'#e9b62c', leaf:'#5a7542', stems:[4,7], tilt:.38, branch:.4, depth:2, bAng:.6, ll:.09, lw:.03, basal:8, bl:.16, bw:.06},
  helenium: {ko:'헬레니움', la:'Helenium', type:'clump', head:'daisy', petals:12, droop:.5, cc:'#5b3416', cone:1.5, hsz:.85, h:1.0, w:.5, bloom:[8,9], fl:'#d0642c', leaf:'#5e7745', stems:[3,5], tilt:.25, branch:.55, depth:2, bAng:.55, ll:.1, lw:.018},
  gujeolcho:{ko:'구절초', la:'Chrysanthemum zawadskii', type:'clump', head:'daisy', petals:17, droop:-.05, cc:'#e9c23c', cone:.6, h:.5, w:.45, bloom:[9,10], fl:'#f4efe6', leaf:'#6c8450', stems:[5,9], tilt:.55, branch:.3, ll:.06, lw:.03, wob:.18},
  ssukbu:   {ko:'쑥부쟁이', la:'Aster yomena', type:'clump', head:'daisy', petals:20, droop:0, cc:'#e8c444', cone:.6, hsz:.62, h:.8, w:.55, bloom:[9,10], fl:'#a99ad0', leaf:'#5f7a4a', stems:[3,6], tilt:.3, branch:.7, depth:2, bAng:.6, ll:.08, lw:.015},
  bulgaemi: {ko:'벌개미취', la:'Aster koraiensis', type:'clump', head:'daisy', petals:18, droop:.05, cc:'#e6c040', cone:.6, hsz:.8, h:.6, w:.5, bloom:[7,9], fl:'#b7a6dc', leaf:'#5f7d4a', stems:[3,6], tilt:.35, branch:.5, depth:2, bAng:.55, ll:.1, lw:.02, basal:8, bl:.2, bw:.04},
  sangguk:  {ko:'산국', la:'Chrysanthemum boreale', type:'clump', head:'daisy', petals:10, droop:0, cc:'#d9a91f', cone:.9, hsz:.42, h:.9, w:.55, bloom:[10,10], fl:'#f0cf3e', leaf:'#617c47', stems:[3,6], tilt:.42, branch:.75, depth:2, bAng:.7, ll:.06, lw:.03},
  geumgye:  {ko:'금계국', la:'Coreopsis', type:'clump', head:'daisy', petals:10, droop:.1, cc:'#b4701a', cone:.7, hsz:.85, h:.6, w:.45, bloom:[6,7], fl:'#f2c230', leaf:'#66833f', stems:[4,8], tilt:.45, branch:.5, depth:2, bAng:.5, ll:.07, lw:.01},
  salvia:   {ko:'살비아 네모로사', la:'Salvia nemorosa', type:'clump', head:'spike', h:.55, w:.45, bloom:[5,7], fl:'#5b4aa0', leaf:'#5b7748', stems:[8,14], tilt:.38, branch:.15, bAng:.35, ll:.07, lw:.03},
  agastache:{ko:'아가스타케', la:'Agastache', type:'clump', head:'spike', h:.9, w:.45, bloom:[7,9], fl:'#7d6bb8', leaf:'#62804c', stems:[4,7], tilt:.22, branch:.35, bAng:.4, ll:.07, lw:.035},
  veronicastrum:{ko:'냉초', la:'Veronicastrum', type:'clump', head:'spike', hsz:1.25, h:1.5, w:.5, bloom:[7,8], fl:'#d9d2ea', leaf:'#4f6d3f', stems:[2,4], tilt:.12, branch:0, whorl:true, ll:.12, lw:.025},
  kkori:    {ko:'꼬리풀', la:'Pseudolysimachion', type:'clump', head:'spike', h:.6, w:.45, bloom:[7,8], fl:'#5866b8', leaf:'#5e7b48', stems:[4,7], tilt:.32, branch:.3, bAng:.4, ll:.07, lw:.022},
  liatris:  {ko:'리아트리스', la:'Liatris spicata', type:'clump', head:'spike', hsz:1.3, h:.8, w:.35, bloom:[7,8], fl:'#a2479a', leaf:'#5d7a45', stems:[3,6], tilt:.16, branch:0, ll:.1, lw:.007, basal:14, bl:.3, bw:.012},
  lythrum:  {ko:'부처꽃', la:'Lythrum anceps', type:'clump', head:'spike', h:1.0, w:.5, bloom:[7,8], fl:'#b3367f', leaf:'#5a7744', stems:[4,8], tilt:.25, branch:.45, bAng:.35, ll:.07, lw:.015},
  perovskia:{ko:'러시안 세이지', la:'Perovskia', type:'clump', head:'spike', hsz:.9, airy:true, h:1.0, w:.7, bloom:[7,9], fl:'#9aa6d6', leaf:'#a0ad9a', stems:[8,14], tilt:.5, branch:.6, depth:2, bAng:.5, ll:.04, lw:.015},
  kkotbeom: {ko:'꽃범의꼬리', la:'Physostegia', type:'clump', head:'spike', h:.8, w:.45, bloom:[8,9], fl:'#e0a6c0', leaf:'#5c7a46', stems:[3,6], tilt:.16, branch:.1, ll:.08, lw:.02},
  eryngium: {ko:'에린지움', la:'Eryngium planum', type:'clump', head:'globe', hsz:.7, h:.8, w:.5, bloom:[7,8], fl:'#7f9bc6', leaf:'#7b8f86', stems:[2,4], tilt:.25, branch:.8, depth:2, bAng:.7, ll:.05, lw:.02, basal:6, bl:.15, bw:.07},
  jeolgut:  {ko:'절굿대', la:'Echinops setifer', type:'clump', head:'globe', hsz:1.15, h:1.1, w:.5, bloom:[7,8], fl:'#6f86c4', leaf:'#6f826a', stems:[1,3], tilt:.15, branch:.35, bAng:.5, ll:.14, lw:.05},
  allium:   {ko:'알리움', la:'Allium', type:'clump', head:'globe', big:true, h:.8, w:.3, bloom:[5,6], fl:'#9a5fb5', leaf:'#78905a', stems:[1,1], tilt:.08, branch:0, ll:0, basal:5, bl:.3, bw:.03},
  achillea: {ko:'톱풀', la:'Achillea', type:'clump', head:'umbel', h:.7, w:.45, bloom:[6,8], fl:'#e5c45a', leaf:'#7a8d5f', stems:[3,6], tilt:.25, branch:.25, bAng:.3, ll:.07, lw:.015},
  achilleaP:{ko:'분홍 톱풀', la:'Achillea millefolium', type:'clump', head:'umbel', h:.6, w:.45, bloom:[6,8], fl:'#e3a3ac', leaf:'#76895c', stems:[3,6], tilt:.3, branch:.25, bAng:.3, ll:.07, lw:.015},
  sedum:    {ko:'꿩의비름', la:'Hylotelephium', type:'clump', head:'umbel', h:.5, w:.45, bloom:[8,10], fl:'#c7838c', leaf:'#8aa07c', stems:[5,9], tilt:.5, branch:0, ll:.06, lw:.04, arch:.1},
  gilincho: {ko:'기린초', la:'Phedimus kamtschaticus', type:'clump', head:'umbel', hsz:.7, h:.3, w:.4, bloom:[6,7], fl:'#e7c23a', leaf:'#6f8a4c', stems:[6,10], tilt:.6, branch:0, ll:.04, lw:.025, arch:.15},
  verbena:  {ko:'버베나', la:'Verbena bonariensis', type:'clump', head:'umbel', hsz:.55, h:1.4, w:.45, bloom:[7,10], fl:'#8a56b0', leaf:'#5b7744', stems:[2,3], tilt:.15, branch:.7, depth:2, bAng:.55, ll:.05, lw:.012, basal:4},
  cheungkkot:{ko:'층꽃나무', la:'Caryopteris incana', type:'clump', head:'umbel', hsz:.6, h:.7, w:.55, bloom:[8,9], fl:'#6f7fc4', leaf:'#7d9070', stems:[6,10], tilt:.45, branch:.3, bAng:.45, ll:.05, lw:.02},
  stachys:  {ko:'램스이어', la:'Stachys byzantina', type:'clump', head:'spike', hsz:.7, h:.35, w:.5, bloom:[6,6], fl:'#b9a2c4', leaf:'#bfc4b4', ever:true, stems:[2,4], tilt:.2, branch:0, ll:.05, lw:.03, basal:14, bl:.16, bw:.07},
  wonchuri: {ko:'원추리', la:'Hemerocallis', type:'grass', head:'star', hsz:1.45, cc:'#e0b43c', h:1.05, w:.75, bloom:[6,8], fl:'#f4e27c', leaf:'#6f9a45', fall:'#b79a5c', blades:26, bl:.85, bw:.038, stems:[4,8], tilt:.3, arch:.06, branch:.5, depth:1, bAng:.35, wob:.08},
  ijilpul:  {ko:'이질풀', la:'Geranium thunbergii', type:'clump', leaf2:'round', mound:24, mh:.3, lr:.085, lobes:5, head:'daisy', petals:5, pl:.026, pw:.03, droop:-.15, cc:'#f3d6e6', cone:.4, h:.45, w:.65, bloom:[6,9], fl:'#d0579a', leaf:'#5f8a4e', stems:[8,14], tilt:1.0, arch:.25, branch:.6, depth:2, bAng:.6, ll:.03, lw:.02, wob:.2},
  geranium: {ko:'제라늄 로잔', la:"Geranium 'Rozanne'", type:'clump', leaf2:'round', mound:26, mh:.32, lr:.08, lobes:5, head:'daisy', petals:5, pl:.03, pw:.034, droop:-.1, cc:'#f4f0ff', cone:.4, h:.5, w:.75, bloom:[6,10], fl:'#6d6fd0', leaf:'#5c8250', stems:[8,14], tilt:1.05, arch:.25, branch:.6, depth:2, bAng:.6, ll:.03, lw:.02, wob:.2},
  alchemilla:{ko:'알케밀라', la:'Alchemilla mollis', type:'clump', leaf2:'round', mound:18, mh:.28, lr:.11, lobes:7, head:'mist', mistN:9, h:.45, w:.7, bloom:[6,7], fl:'#d8e27a', leaf:'#8fa58a', stems:[6,10], tilt:.85, arch:.2, branch:.85, depth:2, bAng:.6, ll:0, wob:.2},
  heuchera: {ko:'휴케라', la:'Heuchera', type:'clump', leaf2:'round', mound:18, mh:.22, lr:.095, lobes:6, head:'mist', mistN:6, h:.55, w:.5, bloom:[6,7], fl:'#f2c9d6', leaf:'#7a8f9a', stems:[3,6], tilt:.25, branch:.4, bAng:.4, ll:0},
  gypsophila:{ko:'안개초', la:'Gypsophila paniculata', type:'clump', head:'mist', mistN:7, h:.7, w:.75, bloom:[6,8], fl:'#f6f6ee', leaf:'#8ba082', stems:[4,7], tilt:.75, branch:.95, depth:2, bAng:.65, ll:.035, lw:.006, basal:4, bl:.12, bw:.015, wob:.22},
  bibichu:  {ko:'비비추', la:'Hosta', type:'clump', head:'spike', hsz:.9, h:.65, w:.7, bloom:[7,8], fl:'#ab9cd6', leaf:'#6c8f5b', stems:[2,5], tilt:.15, branch:0, ll:0, basal:12, bl:.3, bw:.17},
  noruojum: {ko:'노루오줌', la:'Astilbe', type:'clump', head:'spike', airy:true, hsz:1.15, h:.75, w:.55, bloom:[6,8], fl:'#e59ab6', leaf:'#4f7a46', stems:[3,6], tilt:.22, branch:.55, bAng:.45, ll:.08, lw:.04, basal:10, bl:.2, bw:.07},
  nepeta:   {ko:'개박하', la:'Nepeta', type:'clump', head:'spike', hsz:.6, h:.5, w:.8, bloom:[5,9], fl:'#8f93dc', leaf:'#87a07e', stems:[12,20], tilt:1.0, arch:.3, branch:.3, ll:.04, lw:.025, wob:.18},
  sanguisorba:{ko:'오이풀', la:'Sanguisorba', type:'clump', head:'spike', hsz:.5, h:1.2, w:.5, bloom:[8,9], fl:'#7d2c3c', leaf:'#5a7646', stems:[2,4], tilt:.2, branch:.6, depth:2, bAng:.55, ll:.06, lw:.03, basal:6, bl:.25, bw:.06},
};

/* ───────────── 구성(믹스) ───────────── */
const COMPS = [
  {id:'starry', ko:'별빛 원추리 화단', mix:{wonchuri:4, ijilpul:2.5, geranium:2.5, alchemilla:2, gypsophila:2, kkori:1.5, salvia:1.2, achilleaP:1}},
  {id:'shade', ko:'반그늘 숲 가장자리', mix:{bibichu:3, alchemilla:2.5, heuchera:2, noruojum:2.5, saechoo:2.5, geranium:1.5}},
  {id:'cottage', ko:'구름 같은 코티지 가든', mix:{nepeta:3, geranium:2.5, gypsophila:2, alchemilla:2, allium:1.2, achilleaP:1.5, stipa:2}},
  {id:'meadow', ko:'억새 들판', mix:{eoksae:5, molinia:3, sukeuryeong:2, ssukbu:2, gujeolcho:1.5, sanguisorba:1, bulgaemi:1.2}},
  {id:'blue', ko:'푸른 여름 화단', mix:{salvia:3, agastache:2.5, eryngium:2, jeolgut:1.2, perovskia:2, stipa:3, achillea:1, kkori:2}},
  {id:'autumn', ko:'늦가을 들국화', mix:{gujeolcho:3, ssukbu:3, sangguk:2.5, eoksae:2, sukeuryeong:2, sedum:1.5, cheungkkot:1.5}},
  {id:'silver', ko:'은빛 건조 경사', mix:{perovskia:3, stachys:3, eryngium:2, stipa:4, achillea:1.5, allium:1, gilincho:1.5}},
  {id:'sunset', ko:'따뜻한 노을빛', mix:{rudbeckia:3, helenium:2.5, achillea:2, sukeuryeong:3, sanguisorba:1.2, molinia:1.5, geumgye:1.5}},
  {id:'pastel', ko:'파스텔 정원', mix:{achilleaP:3, kkotbeom:2, veronicastrum:1.5, gujeolcho:1.5, stipa:3, allium:1.2, salvia:1.5, bulgaemi:1.5}},
  {id:'prairie', ko:'자줏빛 프레리', mix:{echinacea:3, liatris:2, verbena:2, molinia:3, veronicastrum:1.3, agastache:1.5, lythrum:1.5}},
  {id:'edge', ko:'집 앞 사계절 화단', mix:{saechoo:3, salvia:2, sedum:2, allium:1.2, rudbeckia:1.5, sukeuryeong:2, stachys:1.5, gilincho:1.5}},
  {id:'wild', ko:'한국 들꽃 언덕', mix:{bulgaemi:2.5, kkori:2, lythrum:2, gujeolcho:2, sangguk:1.5, gilincho:1.5, sukeuryeong:2.5, eoksae:1.5, cheungkkot:1.2}},
  {id:'all', ko:'모든 식물 섞기', mix:null},
];
const ALLMIX={}; for(const k in SP) ALLMIX[k]=SP[k].type==='grass'?1.6:1; COMPS.find(c=>c.id==='all').mix=ALLMIX;

/* ───────────── 유틸 ───────────── */
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y,s){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,2246822519);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v)}
function inPoly(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)c=!c}return c}
function polyArea(p){let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=(p[j].x+p[i].x)*(p[j].z-p[i].z);return Math.abs(s/2)}
const C=h=>new THREE.Color(h);
const PAPER=C('#f3f0e9'), PAPER2=C('#faf8f3');
const STRAW=C('#b39a72'), DEAD=C('#7d6a52'), SEED=C('#5e4a38');

/* ───────────── 바람 + 부분 색 셰이더 ─────────────
   모든 식물 재질이 같은 바람 함수를 쓰므로 줄기 끝과 꽃이 함께 흔들린다 */
const U={uTime:{value:0},uWind:{value:1}};
const PROJ=`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
vec4 wpos = modelMatrix * mvPosition;
float hh = max( wpos.y, 0.0 );
float ph = wpos.x*0.55 + wpos.z*0.37;
float gust = 0.55 + 0.45*sin( uTime*0.33 + wpos.x*0.07 - wpos.z*0.05 );
float amp = 0.045 * gust * pow( hh, 1.4 ) * uWind;
wpos.x += sin( uTime*1.9 + ph ) * amp + amp*0.7;
wpos.z += cos( uTime*1.4 + ph*1.3 ) * amp * 0.5;
mvPosition = viewMatrix * wpos;
gl_Position = projectionMatrix * mvPosition;`;
function patch(m){
  m.userData.uCenter??={value:new THREE.Color(1,1,1)};
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,U); sh.uniforms.uCenter=m.userData.uCenter;
    sh.vertexShader='uniform float uTime;\nuniform float uWind;\nattribute float aShade;\nattribute float aPart;\nvarying float vShade;\nvarying float vPart;\n'+
      sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvShade=aShade; vPart=aPart;').replace('#include <project_vertex>',PROJ);
    sh.fragmentShader='uniform vec3 uCenter;\nvarying float vShade;\nvarying float vPart;\n'+
      sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb = mix( diffuseColor.rgb, uCenter, vPart ) * vShade;');
  };
  return m;
}
const depthMat=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}));

/* ───────────── 지오메트리 ───────────── */
const M4=()=>new THREE.Matrix4();
function attrs(g,shade=1,part=0){
  g=g.index?g.toNonIndexed():g; if(!g.attributes.normal)g.computeVertexNormals();
  const n=g.attributes.position.count,a=new Float32Array(n),b=new Float32Array(n),P=g.attributes.position;
  for(let i=0;i<n;i++){a[i]=typeof shade==='function'?shade(P.getX(i),P.getY(i),P.getZ(i)):shade;b[i]=part}
  g.setAttribute('aShade',new THREE.BufferAttribute(a,1)); g.setAttribute('aPart',new THREE.BufferAttribute(b,1)); return g;
}
function merge(list){
  const out=new THREE.BufferGeometry();
  for(const [k,sz] of [['position',3],['normal',3],['aShade',1],['aPart',1]]){
    const arr=new Float32Array(list.reduce((s,g)=>s+g.attributes[k].array.length,0));let o=0;
    for(const g of list){arr.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}
    out.setAttribute(k,new THREE.BufferAttribute(arr,sz));
  }
  return out;
}
// 잎·꽃잎: +x 방향으로 뻗는 휘어진 띠
function blade(len,w,bend,segs=4,s0=.68,s1=1.12){
  const P=[],S=[];
  const pt=(t,sd)=>{const prof=w*.5*(Math.sin(Math.PI*Math.min(1,Math.pow(t,.7)))*.92+(1-t)*.08);return[t*len,-bend*t*t*len,sd*prof]};
  for(let i=0;i<segs;i++){const t0=i/segs,t1=(i+1)/segs,a=pt(t0,-1),b=pt(t0,1),c=pt(t1,-1),d=pt(t1,1);
    P.push(...a,...b,...c,...b,...d,...c);const sa=lerp(s0,s1,t0),sb=lerp(s0,s1,t1);S.push(sa,sa,sb,sa,sb,sb)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();
  g.setAttribute('aShade',new THREE.Float32BufferAttribute(S,1));g.setAttribute('aPart',new THREE.Float32BufferAttribute(new Array(S.length).fill(0),1));return g;
}
const orient=(g,elev,az,y=0)=>g.applyMatrix4(M4().makeTranslation(0,y,0).multiply(M4().makeRotationY(az)).multiply(M4().makeRotationZ(elev)));
function normalize(g,rad,height){g.computeBoundingBox();const b=g.boundingBox;const r=Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z);g.scale(rad/r,height/b.max.y,rad/r);return g}
function fib(i,n){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=i*2.39996;return new THREE.Vector3(Math.cos(a)*rr,y,Math.sin(a)*rr)}
const floret=(s)=>new THREE.OctahedronGeometry(s,0);
function headGeo(sp,seed){
  const r=rng(seed),L=[],add=(g,sh,pt=0)=>L.push(attrs(g,sh,pt));
  if(sp.head==='daisy'){
    const n=sp.petals,dr=sp.droop||0,pl=sp.pl||.06,pw=sp.pw||.022;
    for(let i=0;i<n;i++){const g=blade(pl+r()*pl*.2,pw,dr*.35,3,.82,1.08);orient(g,-dr*.9+(r()-.5)*.18,i/n*Math.PI*2+(r()-.5)*.12);L.push(g)}
    for(let i=0;i<(n>7?Math.round(n*.6):0);i++){const g=blade(.05,.02,dr*.3,2,.7,1);orient(g,-dr*.8+.08,(i+.5)/(n*.6)*Math.PI*2,-.003);L.push(g)}
    const c=new THREE.SphereGeometry(.02,10,6,0,Math.PI*2,0,Math.PI/2);c.scale(1,sp.cone,1);
    add(c,(x,y)=>.75+y*12,1);
  }else if(sp.head==='star'){
    // 원추리처럼 여섯 장의 뾰족한 꽃덮이가 별 모양으로 벌어짐
    for(let i=0;i<6;i++){const inner=i%2,g=blade(inner?.075:.09,inner?.032:.026,-.12,5,.9,1.2);orient(g,(inner?.32:.2)+(r()-.5)*.12,i/6*Math.PI*2+(r()-.5)*.1);L.push(g)}
    const c=new THREE.ConeGeometry(.012,.04,6,1,true);c.rotateX(Math.PI);c.translate(0,.012,0);add(c,.9,1);
    for(let i=0;i<6;i++){const g=new THREE.CylinderGeometry(.0012,.0012,.05,3);g.translate(0,.025,0);g.applyMatrix4(M4().makeRotationY(i).multiply(M4().makeRotationZ(.25)));add(g,1.1,1)}
  }else if(sp.head==='mist'){
    // 안개꽃·알케밀라처럼 아주 작은 꽃이 흩뿌려진 송이
    const N=sp.mistN||8;for(let i=0;i<N;i++){const v=fib(i,N).multiplyScalar(.016+r()*.01),g=floret(.0045+r()*.002);g.translate(v.x,Math.abs(v.y)*.6,v.z);add(g,.9+r()*.3)}
  }else if(sp.head==='spike'){
    const N=sp.airy?11:15;
    for(let i=0;i<N;i++){const t=i/(N-1),g=floret((sp.airy?.009:.013)*(1-t*.55)),a=i*2.39996,rd=(sp.airy?.024:.016)*(1-t*.6);
      g.translate(Math.cos(a)*rd,t*.27,Math.sin(a)*rd);add(g,.78+r()*.32+t*.12)}
    const tip=floret(.006);tip.translate(0,.285,0);add(tip,1.1);
  }else if(sp.head==='globe'){
    if(sp.big){const core=new THREE.IcosahedronGeometry(.04,1);add(core,.6);
      for(let i=0;i<70;i++){const v=fib(i,70).multiplyScalar(.052),g=floret(.008);g.translate(v.x,v.y,v.z);add(g,.85+r()*.35)}}
    else{const core=new THREE.IcosahedronGeometry(.028,1);add(core,.82);
      for(let i=0;i<40;i++){const v=fib(i,40),g=new THREE.ConeGeometry(.0045,.018,3);g.translate(0,.009,0);
        g.applyMatrix4(M4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v)));g.translate(v.x*.026,v.y*.026,v.z*.026);add(g,.9+r()*.3)}}
  }else if(sp.head==='umbel'){
    const N=26;for(let i=0;i<N;i++){const rd=Math.sqrt((i+.5)/N)*.078,a=i*2.39996,g=floret(.0095);
      g.translate(Math.cos(a)*rd,.02*(1-(rd/.078)**2)+r()*.005,Math.sin(a)*rd);add(g,.8+r()*.35)}
    for(let i=0;i<6;i++){const g=new THREE.CylinderGeometry(.002,.002,.03,3);g.translate(0,-.012,0);
      g.applyMatrix4(M4().makeRotationZ((r()-.5)*.8));add(g,.6)}
  }else if(sp.head==='plume'){
    if(sp.brush){for(let i=0;i<30;i++){const t=i/29,g=floret(.011*(1-Math.abs(t-.45)*.9)),a=i*2.39996;
      g.translate(Math.cos(a)*.016+t*.03,t*.15,Math.sin(a)*.016);add(g,.8+r()*.3+t*.1)}}
    else{const nn=sp.thinPlume?5:9;for(let i=0;i<nn;i++){const g=new THREE.ConeGeometry(sp.thinPlume?.004:.006,(sp.thinPlume?.16:.26)+r()*.08,3);g.translate(0,.14,0);
      g.applyMatrix4(M4().makeRotationY(i/nn*Math.PI*2).multiply(M4().makeRotationX(.12+r()*.35)));add(g,(x,y)=>.75+y*1.4)}}
  }
  const g=merge(L);g.scale(sp.hsz||1,sp.hsz||1,sp.hsz||1);return g;
}
const headCache={};
/* ── 절차적 식물: 줄기가 휘며 갈라지고, 마디마다 잎이 달린다 ── */
const UPV=new THREE.Vector3(0,1,0);
function tube(a,b,r0,r1,sh=.7){const d=b.clone().sub(a),L=d.length();if(L<1e-4)return null;
  const g=new THREE.CylinderGeometry(r1,r0,L,3,1,true);g.translate(0,L/2,0);
  g.applyMatrix4(M4().compose(a,new THREE.Quaternion().setFromUnitVectors(UPV,d.normalize()),new THREE.Vector3(1,1,1)));return attrs(g,sh)}
function placeLeaf(g,pos,az,elev){return g.applyMatrix4(M4().makeTranslation(pos.x,pos.y,pos.z).multiply(M4().makeRotationY(az)).multiply(M4().makeRotationZ(elev)))}
// 갈라진 둥근 잎 (제라늄·알케밀라류): 잎자루가 붙는 오목한 홈이 있는 원반
function roundLeaf(R,lobes,cup,r){
  const P=[],S=[],n=26,cx=R*.92,th0=Math.PI+.28,span=Math.PI*2-.56,jit=Array.from({length:n+1},()=>(r()-.5)*.06);
  const pt=i=>{const th=th0+span*i/n,rr=R*(1+.17*Math.cos(lobes*(th-Math.PI))+jit[i]);const x=Math.cos(th)*rr,z=Math.sin(th)*rr;return[cx+x,-cup*(x*x+z*z)/R,z]};
  let prev=pt(0);
  for(let i=1;i<=n;i++){const cur=pt(i);P.push(cx,R*.04,0,...prev,...cur);S.push(1.12,.72,.72);prev=cur}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();
  g.setAttribute('aShade',new THREE.Float32BufferAttribute(S,1));g.setAttribute('aPart',new THREE.Float32BufferAttribute(new Array(S.length).fill(0),1));return g;
}
function rvec(r){return new THREE.Vector3(r()-.5,r()-.5,r()-.5)}
function buildPlant(sp,seed){
  const r=rng(seed),parts=[],tips=[],H=sp.h;
  const push=g=>{if(g)parts.push(g)};
  if(sp.type==='grass'){
    // 분수처럼 사방으로 휘어지는 잎
    for(let i=0;i<sp.blades;i++){const len=sp.bl*(.5+r()*.65),g=blade(len,sp.bw*(.8+r()*.5),.35+r()*1.05,5,.5,1.15);
      placeLeaf(g,new THREE.Vector3((r()-.5)*.07,0,(r()-.5)*.07),r()*Math.PI*2,.75+r()*.75);push(g)}
  }else if(sp.leaf2==='round'){
    // 돔 모양으로 소복하게 쌓인 둥근 잎
    const nb=sp.mound||22;
    for(let i=0;i<nb;i++){const az=r()*Math.PI*2,d=sp.w*.46*Math.sqrt(r()),y=sp.mh*(.35+.65*r())*(1-.45*d/(sp.w*.46));
      const tip=new THREE.Vector3(Math.cos(az)*d,y,-Math.sin(az)*d),mid=new THREE.Vector3(Math.cos(az)*d*.35,y*.75,-Math.sin(az)*d*.35);
      push(tube(new THREE.Vector3(0,0,0),mid,.0035,.003,.75));push(tube(mid,tip,.003,.0025,.8));
      const R=(sp.lr||.07)*(.75+r()*.5);const g=roundLeaf(R,sp.lobes||5,.12+r()*.12,r);
      placeLeaf(g,tip,az+(r()-.5)*.5,-.15+r()*.35+d*.4);push(g)}
  }else{
    const nb=Math.round((sp.basal??7)*1.5),bl=(sp.bl??.2)*1.25,bw=(sp.bw??.05)*1.2;
    for(let i=0;i<nb;i++){const g=blade(bl*(.6+r()*.6),bw*(.8+r()*.4),.4+r()*.5,4,.5,1.05);placeLeaf(g,new THREE.Vector3(0,.01,0),i/nb*Math.PI*2+r()*.6,.2+r()*.6);push(g)}
  }
  const [s0,s1]=sp.stems, ns=s0+Math.floor(r()*(s1-s0+1));
  const depthMax=sp.depth??(sp.branch?1:0), wob=sp.wob??.16, arch=sp.arch??0;
  function grow(p,dir,len,depth,rad){
    const segs=depth?4:7, step=len/segs; let pos=p.clone(), d=dir.clone();
    const az0=Math.atan2(-d.z,d.x);
    for(let k=0;k<segs;k++){
      const t=(k+1)/segs;
      d.add(rvec(r).multiplyScalar(wob)).addScaledVector(UPV,depth?.05:.035-arch*.12*t).normalize();
      if(arch){const out=new THREE.Vector3(d.x,0,d.z);if(out.lengthSq()>1e-6)d.addScaledVector(out.normalize(),arch*.08).normalize()}
      const np=pos.clone().addScaledVector(d,step);
      push(tube(pos,np,rad*(1-k/segs*.55),rad*(1-(k+1)/segs*.55),sp.type==='grass'?.8:.68));
      // 마디 잎 (어긋나기/마주나기 섞임)
      if(sp.ll && k<segs-1 && sp.type!=='grass'){
        const sz=sp.ll*1.55*(1-t*.5)*(depth?.75:1);
        const n=1+Math.floor(r()*2.6);
        for(let j=0;j<n;j++){const g=blade(sz*(.75+r()*.5),Math.max(sp.lw*1.6,.012)*(.8+r()*.4),.25+r()*.45,3,.6,1.08);
          placeLeaf(g,np,az0+(k*2.4)+j*(Math.PI*2/n)+(r()-.5)*.7,.1+r()*.8);push(g)}
      }
      // 곁가지
      const canBranch=depth<depthMax && k>=Math.floor(segs*.35) && k<segs-1;
      if(canBranch && r()<sp.branch){
        const axis=d.clone().cross(rvec(r)).normalize();
        const bd=d.clone().applyAxisAngle(axis,(sp.bAng||.5)*(.7+r()*.6));
        grow(np,bd,len*(.32+r()*.3)*(1-t*.3),depth+1,rad*.72);
      }
      pos=np;
    }
    tips.push({p:pos.clone(),d:d.clone(),lvl:depth});
    // 냉초처럼 꼭대기에서 촛대처럼 갈라짐
    if(sp.whorl&&depth===0){const n=3+Math.floor(r()*3);for(let j=0;j<n;j++){const a=j/n*Math.PI*2+r();
      const bd=new THREE.Vector3(Math.cos(a)*.45,1,Math.sin(a)*.45).normalize();
      const q=pos.clone().addScaledVector(bd,len*.12);push(tube(pos,q,rad*.4,rad*.3));
      const qq=q.clone().addScaledVector(UPV.clone().addScaledVector(bd,.2).normalize(),len*.06);push(tube(q,qq,rad*.3,rad*.25));
      tips.push({p:qq,d:UPV.clone().addScaledVector(bd,.25).normalize(),lvl:1})}}
  }
  for(let i=0;i<ns;i++){
    const a=r()*Math.PI*2, tl=Math.min(1.1,(sp.tilt||.2)*1.4*(.3+r()*.9));
    const dir=new THREE.Vector3(Math.sin(tl)*Math.cos(a),Math.cos(tl),Math.sin(tl)*Math.sin(a));
    const base=new THREE.Vector3(Math.cos(a)*sp.w*.08*r(),0,Math.sin(a)*sp.w*.08*r());
    grow(base,dir,H*(.72+r()*.32)*(sp.type==='grass'?1.05:1),0,(sp.type==='grass'?.0035:.0055)*(.8+r()*.4));
  }
  // 꽃 방향: 데이지·산방꽃은 하늘 쪽, 수상꽃·이삭은 줄기 방향
  const upW={daisy:.55,umbel:.7,globe:.3,spike:.1,plume:0,none:0,star:.35,mist:.5}[sp.head];
  for(const t of tips){const dd=t.d.clone().lerp(UPV,upW).normalize();t.q=new THREE.Quaternion().setFromUnitVectors(UPV,dd)}
  return {geo:merge(parts),tips};
}
const VARIANTS=5, bodyCache={};
function variant(k,v){const c=(bodyCache[k]??=[]);return c[v]??=buildPlant(SP[k],(k.charCodeAt(0)*977+k.length*131+v*7919)|0)}

const mat=(c,o={})=>patch(new THREE.MeshStandardMaterial({color:c,roughness:.72,flatShading:false,side:THREE.DoubleSide,...o}));

/* ───────────── 식재 알고리즘 ─────────────
   무작위 다트 던지기 + 종별 크기에 따른 간격 + 노이즈 군락 + 드문드문 섞이는 개체 */
function plantBed(bed){
  const comp=COMPS.find(c=>c.id===bed.comp), keys=Object.keys(comp.mix), r=rng(bed.seed);
  const total=keys.reduce((s,k)=>s+comp.mix[k],0);
  let minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9; for(const p of bed.pts){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z)}
  const area=polyArea(bed.pts), cs=.6, grid=new Map(), out=[];
  const key=(x,z)=>Math.floor(x/cs)+','+Math.floor(z/cs);
  const pick=(x,z)=>{
    if(r()<.08){let t=r()*total;for(const k of keys){t-=comp.mix[k];if(t<=0)return k}return keys[0]}
    let best=keys[0],bs=-1;
    keys.forEach((k,i)=>{const sc=SP[k].type==='grass'&&comp.mix[k]>=3?1.3:1.9+(i%3)*.5;
      const n=vnoise(x/sc+i*3.1,z/sc,bed.seed*31+i*97);
      const s=(comp.mix[k]/total)*(.12+Math.pow(n,2.4)*2.6)*(.6+r()*.8);if(s>bs){bs=s;best=k}});
    return best};
  const tries=Math.min(Math.ceil(area*60),40000);
  for(let t=0;t<tries;t++){
    const x=lerp(minX,maxX,r()), z=lerp(minZ,maxZ,r());
    if(!inPoly(x,z,bed.pts)) continue;
    const k=pick(x,z), sp=SP[k], rad=sp.w*.5*(.75+r()*.5);
    let ok=true; const gx=Math.floor(x/cs),gz=Math.floor(z/cs);
    for(let i=-2;i<=2&&ok;i++)for(let j=-2;j<=2&&ok;j++){const c=grid.get((gx+i)+','+(gz+j));if(!c)continue;
      for(const o of c){if(Math.hypot(o.x-x,o.z-z)<(o.rad+rad)*.56){ok=false;break}}}
    if(!ok) continue;
    const p={k,v:Math.floor(r()*VARIANTS),x,z,rad,rot:r()*Math.PI*2,s:.82+r()*.36};
    out.push(p); if(out.length>=MAXP)break; const kk=key(x,z); (grid.get(kk)??grid.set(kk,[]).get(kk)).push(p);
  }
  bed.plants=out;
}

/* ───────────── 계절 모델 ───────────── */
function season(sp,m){ // m: 1.0 ~ 12.99
  const [s,e]=sp.bloom, leaf=C(sp.leaf), dead=sp.type==='grass'?C(sp.fall):DEAD.clone();
  let grow,fol;
  if(sp.ever){grow=(m<3.5||m>11.5)?.75:lerp(.75,1,ss((m-3.5)/2.5));fol=leaf.clone().lerp(dead,sp.type==='grass'&&(m>10.5||m<3.5)?.45:0)}
  else{
    const full=Math.max(s,6);
    if(m<3.2) grow=.92; else if(m<3.6) grow=lerp(.92,.04,(m-3.2)/.4); else if(m<full) grow=lerp(.04,1,ss((m-3.6)/(full-3.6))); else grow=1;
    if(m<3.6) fol=dead; else if(m<9.4) fol=leaf; else fol=leaf.clone().lerp(dead,ss((m-9.4)/2));
  }
  let bloom=0,seed=0;
  if(sp.head!=='none'){
    const on=ss((m-s)/.6), off=ss((m-(e+1))/.7);
    bloom=on*(1-off); seed=off;
    if(m<3.6) seed=1-ss((m-3.1)/.5);
    if(sp.big && m>e+1.8) seed=0;
  }
  const seedF=seed>0?clamp(seed/(bloom+seed+1e-6)):0;
  const headC=C(sp.fl).lerp(sp.type==='grass'?STRAW:SEED,seedF);
  const centerC=C(sp.cc||sp.fl).lerp(SEED,seedF*.8);
  const headS=bloom+seed*(sp.type==='grass'?.95:.8);
  return {grow,fol,headC,headS,centerC};
}


/* ───────────── 장면에 붙이는 정원 ───────────── */
const UP=new THREE.Vector3(0,1,0);
export {SP,COMPS};
export function createGarden({extraPatch=null}={}){
  const group=new THREE.Group();group.name='정원';
  const st={month:5.5,beds:[],nextId:1};
  let meshes={};
  const wrap=m=>{if(extraPatch){const p=m.onBeforeCompile;m.onBeforeCompile=sh=>{p&&p(sh);extraPatch(sh)}}return m};
  const soilMat=wrap(new THREE.MeshStandardMaterial({color:0x5b4a3b,roughness:1,side:THREE.DoubleSide}));
  const gmat=(c,o)=>wrap(mat(c,o));
  function frameMatrix(b){const u=new THREE.Vector3(...b.u),w=new THREE.Vector3(...b.w),n=new THREE.Vector3(...b.n);
    return new THREE.Matrix4().makeBasis(u,w,n).setPosition(new THREE.Vector3(...b.o).addScaledVector(n,.004))}
  function toWorld(b,x,z){return new THREE.Vector3(...b.o).addScaledVector(new THREE.Vector3(...b.u),x).addScaledVector(new THREE.Vector3(...b.w),z)}
  function bedVisual(b){
    const sh=new THREE.Shape(b.pts.map(p=>new THREE.Vector2(p.x,p.z)));
    const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false,curveSegments:2}),soilMat);
    m.matrixAutoUpdate=false;m.matrix.copy(frameMatrix(b));m.receiveShadow=true;m.castShadow=true;m.userData.gardenSoil=true;
    b.vis=m;group.add(m);
  }
  function fill(b){plantBed(b);for(const p of b.plants){const v=toWorld(b,p.x,p.z);p.wx=v.x;p.wy=v.y;p.wz=v.z}}
  function rebuild(){
    for(const k in meshes){const o=meshes[k];for(const x of o.bodies){group.remove(x.mesh);x.mesh.material.dispose()}if(o.head){group.remove(o.head);o.head.material.dispose()}}
    meshes={};const by={};
    for(const b of st.beds)for(const p of b.plants)(by[p.k]??=[]).push(p);
    for(const k in by){
      const sp=SP[k],list=by[k],bodies=[],fm=gmat(sp.leaf);
      for(let v=0;v<VARIANTS;v++){const lv=list.filter(p=>p.v===v);if(!lv.length)continue;
        const mesh=new THREE.InstancedMesh(variant(k,v).geo,fm,lv.length);bodies.push({mesh,list:lv});group.add(mesh)}
      const nH=list.reduce((s,p)=>s+variant(k,p.v).tips.length,0);let head=null;
      if(sp.head!=='none'&&nH){head=new THREE.InstancedMesh(headCache[k]??=headGeo(sp,k.length*131+7),gmat(sp.fl,{roughness:.55,emissive:sp.fl,emissiveIntensity:.12}),nH);group.add(head)}
      for(const mm of [...bodies.map(x=>x.mesh),head])if(mm){mm.castShadow=mm.receiveShadow=true;mm.customDepthMaterial=depthMat;mm.frustumCulled=false;mm.userData.gardenPlant=true}
      meshes[k]={bodies,head,list,fm};
    }
    update();
  }
  const O=new THREE.Object3D(),qR=new THREE.Quaternion(),tv=new THREE.Vector3(),hidden=new THREE.Matrix4().makeScale(0,0,0),LV=[1,.78,.62];
  function update(){
    const m=1+st.month;
    for(const k in meshes){
      const sp=SP[k],o=meshes[k],se=season(sp,m),g=se.grow,sxz=.5+.5*g;
      o.fm.color.copy(se.fol);
      if(o.head){o.head.material.color.copy(se.headC);o.head.material.emissive.copy(se.headC);o.head.material.userData.uCenter.value.copy(se.centerC)}
      for(const x of o.bodies){x.list.forEach((p,i)=>{O.position.set(p.wx,p.wy,p.wz);O.rotation.set(0,p.rot,0);O.scale.set(p.s*sxz,p.s*Math.max(g,.001),p.s*sxz);O.updateMatrix();x.mesh.setMatrixAt(i,O.matrix)});x.mesh.instanceMatrix.needsUpdate=true}
      if(o.head){let hi=0;const show=se.headS>.02;
        for(const p of o.list){qR.setFromAxisAngle(UP,p.rot);
          for(const t of variant(k,p.v).tips){if(!show){o.head.setMatrixAt(hi++,hidden);continue}
            tv.set(t.p.x*p.s*sxz,t.p.y*p.s*g,t.p.z*p.s*sxz).applyQuaternion(qR);
            O.position.set(p.wx+tv.x,p.wy+tv.y,p.wz+tv.z);O.quaternion.copy(qR).multiply(t.q);O.scale.setScalar(se.headS*LV[t.lvl]*(.85+p.s*.2));O.updateMatrix();o.head.setMatrixAt(hi++,O.matrix)}}
        o.head.instanceMatrix.needsUpdate=true}
    }
  }
  function addBedRaw(b){b.id=st.nextId++;fill(b);st.beds.push(b);bedVisual(b);return b}
  const api={
    group,COMPS,SP,
    get beds(){return st.beds},
    get month(){return st.month},
    get plantCount(){return st.beds.reduce((s,b)=>s+b.plants.length,0)},
    // 3D 점들(같은 면 위)과 그 면의 법선으로 화단을 만든다
    addBedFromPoints(points,normal,comp,seed=(Math.random()*1e9)|0){
      const n=normal.clone().normalize(),o=points[0].clone();
      let u=new THREE.Vector3(1,0,0).projectOnPlane(n);if(u.lengthSq()<1e-4)u=new THREE.Vector3(0,0,1).projectOnPlane(n);u.normalize();
      const w=new THREE.Vector3().crossVectors(n,u).normalize();
      const pts=points.map(p=>{const d=p.clone().sub(o);return{x:d.dot(u),z:d.dot(w)}});
      if(pts.length<4||polyArea(pts)<.15)return null;
      const b=addBedRaw({comp,seed,pts,o:o.toArray(),u:u.toArray(),w:w.toArray(),n:n.toArray()});rebuild();return b},
    removeBed(b){st.beds=st.beds.filter(x=>x!==b);if(b.vis){group.remove(b.vis);b.vis.geometry.dispose()}rebuild()},
    undo(){const b=st.beds[st.beds.length-1];if(b)api.removeBed(b);return!!b},
    clear(){for(const b of st.beds)if(b.vis){group.remove(b.vis);b.vis.geometry.dispose()}st.beds=[];rebuild()},
    reroll(){for(const b of st.beds){b.seed=(Math.random()*1e9)|0;fill(b)}rebuild()},
    setMonth(v){st.month=((v%12)+12)%12;update()},
    setWind(on){U.uWind.value=on?1:0},
    tick(t){U.uTime.value=t},
    serialize(){return st.beds.map(({comp,seed,pts,o,u,w,n})=>({comp,seed,pts,o,u,w,n}))},
    restore(list){api.clear();for(const b of list||[]){try{addBedRaw({...b})}catch(e){}}rebuild()},
    meshes(){const a=[];group.traverse(o=>{if(o.isMesh)a.push(o)});return a},
  };
  U.uWind.value=0;
  return api;
}
