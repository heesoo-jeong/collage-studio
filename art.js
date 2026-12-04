// 화풍 후처리 — 들정원 샌드박스(heesoo-jeong.github.io/garden)의 스타일 셰이더를 콜라주 공방 컴포저에 붙인 패스
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const U={uTime:{value:0}};
const rt={texture:null,depthTexture:null},rtP={texture:null};   // 아래 복사한 셰이더 정의가 참조하는 자리
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const NOISE=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}`;
const pass1=new THREE.ShaderMaterial({defines:{R:2},
  uniforms:{tDiffuse:{value:rt.texture},tDepth:{value:rt.depthTexture},res:{value:new THREE.Vector2(1,1)},near:{value:.1},far:{value:300},isOrtho:{value:0}},
  vertexShader:VS, fragmentShader:`
uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 res; uniform float near; uniform float far; uniform float isOrtho;
varying vec2 vUv;${NOISE}
float ld(vec2 uv){float d=texture2D(tDepth,uv).x; return isOrtho>.5? near+d*(far-near) : near*far/(far-d*(far-near));}
void main(){
  vec2 px=1./res, q=vUv*res;
  vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0),c;
  for(int j=0;j<=R;j++)for(int i=0;i<=R;i++){
    vec2 o=vec2(float(i),float(j))*px;
    c=texture2D(tDiffuse,vUv+vec2(-o.x,-o.y)).rgb;m0+=c;s0+=c*c;
    c=texture2D(tDiffuse,vUv+vec2( o.x,-o.y)).rgb;m1+=c;s1+=c*c;
    c=texture2D(tDiffuse,vUv+vec2( o.x, o.y)).rgb;m2+=c;s2+=c*c;
    c=texture2D(tDiffuse,vUv+vec2(-o.x, o.y)).rgb;m3+=c;s3+=c*c;
  }
  float n=float((R+1)*(R+1)); vec3 col=m0/n,mm,v; float best=1e9,sg;
  mm=m0/n;v=abs(s0/n-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  mm=m1/n;v=abs(s1/n-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  mm=m2/n;v=abs(s2/n-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  mm=m3/n;v=abs(s3/n-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  // 깊이 윤곽선
  float d=ld(vUv);
  float tl=ld(vUv+px*vec2(-1,1)),t=ld(vUv+px*vec2(0,1)),tr=ld(vUv+px*vec2(1,1));
  float l=ld(vUv+px*vec2(-1,0)),r=ld(vUv+px*vec2(1,0));
  float bl=ld(vUv+px*vec2(-1,-1)),b=ld(vUv+px*vec2(0,-1)),br=ld(vUv+px*vec2(1,-1));
  float gx=(tr+2.*r+br)-(tl+2.*l+bl), gy=(tl+2.*t+tr)-(bl+2.*b+br);
  float edge=length(vec2(gx,gy))/max(d,.001);
  float line=smoothstep(.06,.18,edge);
  col=mix(col,col*vec3(.3,.28,.32)+vec3(.012,.01,.016),line*.78);
  // 물감 색감
  float lu=lum(col); col=mix(vec3(lu),col,1.3); col=pow(max(col,0.),vec3(1.05))*vec3(1.03,1.,.94);
  gl_FragColor=vec4(col,1.);
}`});
const pass2=new THREE.ShaderMaterial({
  uniforms:{tPaint:{value:rtP.texture},res:{value:new THREE.Vector2(1,1)},brush:{value:1.4}},
  vertexShader:VS, fragmentShader:`
uniform sampler2D tPaint; uniform vec2 res; uniform float brush; varying vec2 vUv;${NOISE}
float strokeH(vec2 q,vec2 t){vec2 p=vec2(dot(q,t),dot(q,vec2(-t.y,t.x)));
  return vn(p*vec2(.075,.42))*.6+vn(p*vec2(.16,.9)+3.7)*.4;}
void main(){
  vec2 px=1./res, q=vUv*res;
  // 구조 텐서로 형태의 결 방향 구하기
  float Sxx=0.,Syy=0.,Sxy=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 o=vec2(float(i),float(j))*px*2.;
    float gx=lum(texture2D(tPaint,vUv+o+vec2(px.x,0)).rgb)-lum(texture2D(tPaint,vUv+o-vec2(px.x,0)).rgb);
    float gy=lum(texture2D(tPaint,vUv+o+vec2(0,px.y)).rgb)-lum(texture2D(tPaint,vUv+o-vec2(0,px.y)).rgb);
    Sxx+=gx*gx;Syy+=gy*gy;Sxy+=gx*gy;}
  float ang=.5*atan(2.*Sxy,Sxx-Syy)+1.5708;
  float coh=sqrt((Sxx-Syy)*(Sxx-Syy)+4.*Sxy*Sxy)/(Sxx+Syy+1e-5);
  float na=vn(q/70.)*6.2832+vn(q/23.)*1.2;
  float strength=smoothstep(.0004,.004,Sxx+Syy)*coh;
  vec2 tA=vec2(cos(ang),sin(ang)), tN=vec2(cos(na),sin(na));
  vec2 t=normalize(mix(tN,tA*sign(dot(tA,tN)+1e-4),strength));
  // 붓으로 결 따라 문지르기
  float len=brush*(.6+vn(q/9.)*.9);
  vec3 col=vec3(0); float wsum=0.;
  for(int k=-5;k<=5;k++){float fk=float(k);float w=exp(-fk*fk/14.);
    col+=texture2D(tPaint,vUv+t*fk*len*px).rgb*w;wsum+=w;}
  col/=wsum;
  // 임파스토: 붓자국 높이 → 음영·하이라이트
  float h0=strokeH(q,t),hx=strokeH(q+vec2(1,0),t),hy=strokeH(q+vec2(0,1),t);
  vec3 nrm=normalize(vec3((h0-hx)*1.6,(h0-hy)*1.6,1.));
  vec3 L=normalize(vec3(-.55,.65,.55));
  col*=1.+(dot(nrm,L)-L.z)*mix(.18,.45,strength);
  col+=pow(max(dot(reflect(-L,nrm),vec3(0,0,1)),0.),28.)*.03;
  // 캔버스
  float weave=sin(gl_FragCoord.x*1.3)*sin(gl_FragCoord.y*1.3);
  col*=1.+weave*.018;
  col*=mix(1.,.82,smoothstep(.35,.95,length(vUv-.5)*1.35));
  gl_FragColor=vec4(max(col,0.),1.);
  #include <colorspace_fragment>
}`});
const COMMON=`
uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform sampler2D tPaint; uniform vec2 res; uniform float near; uniform float far; uniform float isOrtho; uniform float uTime; uniform float uGain; uniform float uDist;
varying vec2 vUv;${NOISE}
float ld(vec2 uv){float d=texture2D(tDepth,uv).x; return isOrtho>.5? near+d*(far-near) : near*far/(far-d*(far-near));}
float isBg(vec2 uv){return step(.99999,texture2D(tDepth,uv).x);}
float dEdge(vec2 uv,vec2 px){
  float d=ld(uv);
  float tl=ld(uv+px*vec2(-1,1)),t=ld(uv+px*vec2(0,1)),tr=ld(uv+px*vec2(1,1));
  float l=ld(uv+px*vec2(-1,0)),r=ld(uv+px*vec2(1,0));
  float bl=ld(uv+px*vec2(-1,-1)),b=ld(uv+px*vec2(0,-1)),br=ld(uv+px*vec2(1,-1));
  return length(vec2((tr+2.*r+br)-(tl+2.*l+bl),(tl+2.*t+tr)-(bl+2.*b+br)))/max(d,.001);}
float lEdge(vec2 uv,vec2 px){
  #define LU(o) lum(texture2D(tDiffuse,uv+px*o).rgb)
  float gx=(LU(vec2(1,1))+2.*LU(vec2(1,0))+LU(vec2(1,-1)))-(LU(vec2(-1,1))+2.*LU(vec2(-1,0))+LU(vec2(-1,-1)));
  float gy=(LU(vec2(-1,1))+2.*LU(vec2(0,1))+LU(vec2(1,1)))-(LU(vec2(-1,-1))+2.*LU(vec2(0,-1))+LU(vec2(1,-1)));
  return length(vec2(gx,gy));}
`;
const FRAG={
waterPre:`
void main(){
  vec2 px=1./res,q=vUv*res;
  vec2 w=(vec2(vn(q/40.),vn(q/40.+9.1))-.5)*px*7.;
  vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0),c;
  for(int j=0;j<=3;j++)for(int i=0;i<=3;i++){
    vec2 o=vec2(float(i),float(j))*px*1.1;
    c=texture2D(tDiffuse,vUv+w+vec2(-o.x,-o.y)).rgb;m0+=c;s0+=c*c;
    c=texture2D(tDiffuse,vUv+w+vec2( o.x,-o.y)).rgb;m1+=c;s1+=c*c;
    c=texture2D(tDiffuse,vUv+w+vec2( o.x, o.y)).rgb;m2+=c;s2+=c*c;
    c=texture2D(tDiffuse,vUv+w+vec2(-o.x, o.y)).rgb;m3+=c;s3+=c*c;
  }
  vec3 col=m0/16.,mm,v;float best=1e9,sg;
  mm=m0/16.;v=abs(s0/16.-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  mm=m1/16.;v=abs(s1/16.-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  mm=m2/16.;v=abs(s2/16.-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  mm=m3/16.;v=abs(s3/16.-mm*mm);sg=v.r+v.g+v.b;if(sg<best){best=sg;col=mm;}
  float bg=isBg(vUv+w);
  gl_FragColor=vec4(col,1.-bg);
}`,
water:`
vec3 P(vec2 uv){return texture2D(tPaint,uv).rgb;}
void main(){
  vec2 px=1./res,q=vUv*res;
  // 물의 흐름: 큰 소용돌이 + 잔물결로 물감이 밀려 번진다
  vec2 flow=(vec2(vn(q/70.),vn(q/70.+11.))-.5)*px*9.+(vec2(vn(q/18.),vn(q/18.+3.))-.5)*px*3.5;
  vec2 uv=vUv+flow;
  vec3 c=vec3(0);float a=0.;
  for(int k=0;k<7;k++){float an=float(k)*2.39996+vn(q/30.)*6.;vec2 o=vec2(cos(an),sin(an))*px*(1.+float(k)*.7);
    vec4 t=texture2D(tPaint,uv+o);c+=t.rgb;a+=t.a;}
  c/=7.;a/=7.;
  // 넓게 번진 바탕색과의 차이 = 물이 마르며 가장자리에 고인 자국
  vec3 wide=vec3(0);for(int k=0;k<8;k++){float an=float(k)*.785+.3;wide+=P(uv+vec2(cos(an),sin(an))*px*11.);}wide/=8.;
  float pool=smoothstep(.015,.11,length(c-wide));
  vec3 paper=vec3(.97,.955,.925);
  float ph=vn(q*.22)*.55+vn(q*.7)*.3+vn(q*1.9)*.15;               // 냉압지 요철
  paper*=.97+.05*ph;
  float l=lum(c); vec3 wash=mix(vec3(l),c,1.75)*1.18;
  float dens=.7+.3*vn(q/55.+2.)+.2*vn(q/14.);                   // 물감 농도 얼룩
  vec3 col=mix(paper,wash,clamp(dens,0.,1.1)*a);
  col=mix(col,col*col/paper,pool*.55*a);                           // 테두리에 진하게 고임
  float gran=vn(q*.85)*vn(q*2.3);
  col*=1.-(1.-lum(col))*(gran-.2)*.6*a;                             // 안료 입자
  col=mix(col,col*.86,(1.-ph)*(1.-lum(col))*.6);                    // 종이 골에 고인 물감
  float dry=step(.78,vn(q*.3+vn(q/20.)*3.))*smoothstep(.55,.8,l);   // 마른 붓 자국에 비치는 종이
  col=mix(col,paper,dry*.7*a);
  float sk=smoothstep(.12,.3,dEdge(vUv+flow*.3,px));                 // 연필 밑그림
  col=mix(col,col*.72,sk*.22);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`,
pen:`
float stroke(vec2 q,float ang,float sp,float len,float t,float seed){
  vec2 cs=vec2(cos(ang),sin(ang));float s=dot(q,cs),r=dot(q,vec2(-cs.y,cs.x));
  float row=floor(r/sp),fr=fract(r/sp);
  float off=hash(vec2(row,seed))*len,sg=floor((s+off)/len),fs=fract((s+off)/len);
  float h1=hash(vec2(row,sg+seed*3.)),h2=hash(vec2(sg,row+seed*7.));
  fr+=(h2-.5)*.35+(fs-.5)*(h1-.5)*.5;                                 // 손으로 그어 살짝 기운 획
  float body=1.-smoothstep(.06,.2,abs(fr-.5));
  float present=step(h1,t*1.3-.05);
  float taper=smoothstep(0.,.18,fs)*smoothstep(1.,.75,fs);
  return body*present*taper*(.55+.45*h2);}
void main(){
  vec2 px=1./res,q=vUv*res;float k=res.x/1400.;vec2 qs=q/max(k,1.);
  vec3 c=texture2D(tDiffuse,vUv).rgb;float l=clamp(lum(c)*2.1*uGain,0.,1.);
  float t=smoothstep(.3,1.,1.-l);                                        // 어두움
  vec3 paper=vec3(.958,.952,.94);
  float tooth=vn(q*1.35)*.5+vn(q*3.3)*.5;
  paper*=.985+.03*tooth;
  vec3 graph=vec3(.055,.055,.065);
  // 연필 외곽선: 두 번 겹쳐 그은 흔들리는 선, 힘 조절, 중간중간 끊김
  vec2 j1=(vec2(vn(q/7.),vn(q/7.+5.))-.5)*px*3.2, j2=(vec2(vn(q/11.+2.),vn(q/11.+8.))-.5)*px*4.;
  float press=.5+.5*vn(q/26.);
  float e1=smoothstep(.13,.3,dEdge(vUv+j1,px)*uDist)*step(.22,vn(q/6.));
  float e2=smoothstep(.16,.36,dEdge(vUv+j2,px*1.4)*uDist)*.55;
  float line=max(e1,e2)*press;
  // 명암: 짧게 끊어 그은 해칭을 어두운 만큼 겹친다
  float h=stroke(qs,-1.0,3.1,20.,t,1.)
         +stroke(qs,.42,3.5,16.,t-.32,2.)*.9
         +stroke(qs,-.18,2.7,12.,t-.6,3.)*.85;
  float smudge=t*.18*(.6+.4*vn(q/40.));                                 // 문질러 번진 흑연
  float mark=clamp(h*.62+line+smudge,0.,1.);
  float g=smoothstep(.3,.75,tooth+(press-.5)*.35);                      // 종이 결에 걸린 흑연 입자
  mark*=.5+.5*g;
  vec3 col=mix(paper,graph,mark*.82);
  col=mix(col,paper,isBg(vUv)*(1.-line));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`,
paper:`
void main(){
  vec2 px=1./res,q=vUv*res;float k=max(1.,res.x/1400.);
  vec3 c=texture2D(tDiffuse,vUv).rgb;float l=lum(c);
  vec3 tone=vec3(.985,.975,.955)*pow(clamp(l*1.05,0.,1.2),.92);        // 한 가지 종이색, 빛과 그림자만
  float d=ld(vUv),dmin=d,dmax=d;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float z=ld(vUv+vec2(float(i),float(j))*px*k);dmin=min(dmin,z);dmax=max(dmax,z);}
  float front=smoothstep(.02,.06,(dmax-d)/d), back=smoothstep(.02,.06,(d-dmin)/d);
  // 접촉 그림자 (가까운 링 샘플 중 더 가까운 면이 많을수록 어둡게)
  float occ=0.;for(int k2=0;k2<12;k2++){float an=float(k2)*.5236;vec2 o=vec2(cos(an),sin(an))*px*k*(4.+float(k2%3)*3.);
    float z=ld(vUv+o);occ+=smoothstep(.0,.04,(d-z)/d)*(1.-smoothstep(.15,.6,(d-z)/d));}
  occ/=12.;
  vec3 col=tone*(1.-occ*.42);
  col=mix(col,min(col*1.08+.03,vec3(1.)),front*.75);                  // 종이 단면이 빛을 받음
  col=mix(col,col*.62,back*.55);                                       // 뒤쪽 면에 생기는 가는 그림자 선
  col*=1.+(vn(q*vec2(.12,1.7))-.5)*.035+(vn(q*1.7)-.5)*.025;           // 종이 섬유
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`,
scan:`
void main(){
  vec2 q=vUv*res; float cell=max(3.5,4.2*res.x/1600.);
  vec2 g=floor(q/cell); vec2 ctr=(g+.2+.6*vec2(hash(g),hash(g+7.1)))*cell; vec2 uc=ctr/res;
  float d=texture2D(tDepth,uc).x; vec3 col=vec3(0);
  if(d<.99999){
    float lin=ld(uc)/uDist;
    float rad=clamp(9./lin,.7,1.7)*cell*.32;
    float dt=1.-smoothstep(rad*.45,rad,length(q-ctr));
    float keep=step(hash(g+3.3),clamp(1.5-lin/38.,.12,1.));
    vec3 c=texture2D(tDiffuse,uc).rgb;
    c=pow(c,vec3(.75))*2.+.02; c*=mix(.35,1.,smoothstep(.02,.12,lum(c)-.02));
    float sweep=fract(uTime*.09)*44.;
    float band=exp(-pow((lin-sweep)/.7,2.));
    col=(c+vec3(.25,.85,1.)*band*1.4)*dt*keep*(1.-smoothstep(25.,45.,lin)*.7);
  }
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`,
riso:`
float ht(vec2 q,float a,float cell,float amt){
  vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));
  vec2 f=fract(r/cell)-.5; float rad=sqrt(clamp(amt,0.,1.))*.72;
  return 1.-smoothstep(rad-.09,rad+.09,length(f));}
void main(){
  vec2 px=1./res,q=vUv*res; float cell=max(4.,5.2*res.x/1600.);
  vec3 cA=texture2D(tDiffuse,vUv+px*vec2(1.5,-1.)).rgb, cB=texture2D(tDiffuse,vUv+px*vec2(-1.2,.8)).rgb, cC=texture2D(tDiffuse,vUv).rgb;
  vec3 paper=vec3(.965,.945,.895);
  // 색상(색조)은 잉크 조합으로, 어두움은 전체 망점 밀도로
  vec3 tA=cA*2.4,tB=cB*2.4,tC=cC*2.4;
  vec3 hA=tA/max(max(tA.r,tA.g),max(tA.b,1e-3)),hB=tB/max(max(tB.r,tB.g),max(tB.b,1e-3)),hC=tC/max(max(tC.r,tC.g),max(tC.b,1e-3));
  float dA=1.-clamp(max(tA.r,max(tA.g,tA.b)),0.,1.),dB=1.-clamp(max(tB.r,max(tB.g,tB.b)),0.,1.),dC=1.-clamp(max(tC.r,max(tC.g,tC.b)),0.,1.);
  float sat=clamp((max(cC.r,max(cC.g,cC.b))-min(cC.r,min(cC.g,cC.b)))*6.,0.,1.);
  float cy=(1.-hB.r)*.9*sat+dB*.45, ma=(1.-hA.g)*.85*sat+dA*.3, ye=(1.-hC.b)*.9*sat+dC*.25;
  vec3 col=paper;
  col*=mix(vec3(1),vec3(.031,.09,.37),ht(q,.26,cell,cy*1.15));
  col*=mix(vec3(1),vec3(1.,.065,.43),ht(q,1.31,cell,ma*1.05));
  col*=mix(vec3(1),vec3(1.,.81,0.),ht(q,.79,cell,ye*.95)*.9);
  col*=1.-(hash(q)-.5)*.07;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`,
dither:`
float B2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float B4(vec2 a){return B2(.5*a)*.25+B2(a);}
float B8(vec2 a){return B4(.5*a)*.25+B2(a);}
void main(){
  float ps=max(2.,2.*res.x/1400.);
  vec2 q=vUv*res; vec2 cq=(floor(q/ps)+.5)*ps; vec2 uv=cq/res; vec2 px=1./res;
  vec3 c=texture2D(tDiffuse,uv).rgb; float l=pow(clamp((lum(c)*3.4*uGain-.12)/.88,0.,1.),.7);
  float on=step(B8(cq/ps)+.008,l);
  float e=smoothstep(.12,.25,dEdge(uv,px*ps*.5));
  on*=1.-e;
  vec3 col=mix(vec3(.011,.012,.019),vec3(.69,.79,.82),on);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`,
};

// 조경(식물·화단)만 화풍을 바꾸고, 나머지 모델은 원래 렌더를 그대로 둔다
const COMPOSE_FS=`uniform sampler2D tOrig,tArt,tMask;uniform vec2 res;uniform float rad;varying vec2 vUv;
void main(){vec2 px=1./res;float m=texture2D(tMask,vUv).r;
 for(int k=0;k<12;k++){float a=float(k)*.5236;m=max(m,texture2D(tMask,vUv+vec2(cos(a),sin(a))*px*rad).r*.85);m=max(m,texture2D(tMask,vUv+vec2(cos(a),sin(a))*px*rad*.5).r);}
 vec4 o=texture2D(tOrig,vUv);vec3 a=texture2D(tArt,vUv).rgb;gl_FragColor=vec4(mix(o.rgb,a,clamp(m,0.,1.)),o.a);}`;
export const ART={none:'조경: 콜라주 (기본)',oil:'유화',water:'수채화',pen:'연필 드로잉',paper:'종이 모형',scan:'점군 스캔',riso:'리소그래프',dither:'1비트 디더링'};
export class ArtPass extends Pass{
  constructor({scene,getCamera,hideForDepth=()=>[],getDist=()=>1,gain=1,maskRoot=null}){
    super();this.maskRoot=maskRoot;
    this.rtM=new THREE.WebGLRenderTarget(2,2);this.rtC=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType});
    this.blackMat=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide});this.whiteMat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
    this.comp=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:COMPOSE_FS,uniforms:{tOrig:{value:null},tArt:{value:this.rtC.texture},tMask:{value:this.rtM.texture},res:{value:new THREE.Vector2(1,1)},rad:{value:2}}});this.getDist=getDist;this.gain=gain;this.scene=scene;this.getCamera=getCamera;this.hideForDepth=hideForDepth;this.style='none';this.enabled=false;this.needsSwap=true;
    this.depthRT=new THREE.WebGLRenderTarget(2,2);this.depthRT.depthTexture=new THREE.DepthTexture(2,2);
    this.rtA=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType});this.rtB=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType});
    this.depthMat=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});
    this.quad=new FullScreenQuad();
    this.mats={};
    for(const k in FRAG)this.mats[k]=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:COMMON+FRAG[k],
      uniforms:{tDiffuse:{value:null},tDepth:{value:this.depthRT.depthTexture},tPaint:{value:this.rtB.texture},res:{value:new THREE.Vector2(1,1)},near:{value:.1},far:{value:300},isOrtho:{value:0},uTime:U.uTime,uGain:{value:1},uDist:{value:1}}});
    this.mats.water.uniforms.tPaint.value=this.rtB.texture;
    this.p1=pass1;this.p2=pass2;this.p1.uniforms.tDepth.value=this.depthRT.depthTexture;this.p2.uniforms.tPaint.value=this.rtA.texture;
  }
  get animated(){return this.enabled&&this.style==='scan'}
  tick(t){U.uTime.value=t}
  setSize(w,h){
    this.depthRT.setSize(w,h);this.rtA.setSize(w,h);this.rtM.setSize(w,h);this.rtC.setSize(w,h);this.comp.uniforms.res.value.set(w,h);
    const hw=Math.max(1,Math.round(w/2)),hh=Math.max(1,Math.round(h/2));this.rtB.setSize(hw,hh);
    for(const k in this.mats)this.mats[k].uniforms.res.value.set(w,h);this.mats.waterPre.uniforms.res.value.set(hw,hh);
    this.p1.uniforms.res.value.set(w,h);this.p2.uniforms.res.value.set(w,h);this.p2.uniforms.brush.value=Math.max(.8,(w/1400)*.85);
  }
  render(renderer,writeBuffer,readBuffer){
    const sc=this.scene,cam=this.getCamera();
    // 깊이만 따로 그려서 윤곽선·접촉 그림자·점군에 쓴다
    const hid=this.hideForDepth().filter(o=>o&&o.visible);hid.forEach(o=>o.visible=false);
    const bg=sc.background,ov=sc.overrideMaterial,au=renderer.shadowMap.autoUpdate;
    sc.background=null;sc.overrideMaterial=this.depthMat;renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(this.depthRT);renderer.clear();renderer.render(sc,cam);
    sc.overrideMaterial=ov;sc.background=bg;renderer.shadowMap.autoUpdate=au;hid.forEach(o=>o.visible=true);
    const isO=cam.isOrthographicCamera?1:0;
    for(const m of [this.p1,...Object.values(this.mats)]){const u=m.uniforms;if(u.near){u.near.value=cam.near;u.far.value=cam.far;u.isOrtho.value=isO}if(u.uGain){u.uGain.value=(this.gains&&this.gains[this.style])??this.gain;u.uDist.value=this.getDist()}}
    // 조경 마스크: 장면 전체를 검게 그려 깊이를 채운 뒤, 정원만 흰색으로 덧그림 (모델에 가려진 부분은 빠짐)
    let out=this.renderToScreen?null:writeBuffer;const s=this.style,final=out;
    if(this.maskRoot){
      const ac=renderer.autoClear;
      sc.background=null;sc.overrideMaterial=this.blackMat;renderer.shadowMap.autoUpdate=false;hid.forEach(o=>o.visible=false);
      renderer.setRenderTarget(this.rtM);renderer.setClearColor(0x000000,1);renderer.clear();renderer.render(sc,cam);
      sc.overrideMaterial=null;sc.background=bg;hid.forEach(o=>o.visible=true);
      const keep=[];this.maskRoot.traverse(o=>{if(o.isMesh){keep.push([o,o.material]);o.material=this.whiteMat}});
      renderer.autoClear=false;renderer.render(this.maskRoot,cam);renderer.autoClear=ac;
      for(const [o,m] of keep)o.material=m;renderer.shadowMap.autoUpdate=au;
      out=this.rtC;this.comp.uniforms.rad.value=(s==='water'?5:s==='oil'?2.5:1.2)*Math.max(1,this.comp.uniforms.res.value.x/1600);
    }
    const run=(mat,target)=>{this.quad.material=mat;renderer.setRenderTarget(target);if(target)renderer.clear();this.quad.render(renderer)};
    if(s==='oil'){this.p1.uniforms.tDiffuse.value=readBuffer.texture;run(this.p1,this.rtA);run(this.p2,out)}
    else if(s==='water'){this.mats.waterPre.uniforms.tDiffuse.value=readBuffer.texture;run(this.mats.waterPre,this.rtB);this.mats.water.uniforms.tDiffuse.value=readBuffer.texture;run(this.mats.water,out)}
    else{const m=this.mats[s];m.uniforms.tDiffuse.value=readBuffer.texture;run(m,out)}
    if(this.maskRoot){this.comp.uniforms.tOrig.value=readBuffer.texture;run(this.comp,final)}
  }
}
