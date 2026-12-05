// Neun gemalte Felder. Jedes hat eigene Größe, Deckkraft und Helligkeit, damit
// es beim Auftritt einzeln von vorn herankommen kann.
export const mosaikFrag = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr, uTime;
uniform vec2 uPointer;
uniform vec4 uFrame;
uniform vec2 uPoly[36];
uniform vec4 uPanel[9];
uniform vec3 uBg;

const vec3 CREAM = vec3(.965,.905,.790);
const vec3 AMBER = vec3(.960,.640,.215);
const vec3 CORAL = vec3(.925,.330,.180);
const vec3 RED   = vec3(.560,.100,.085);
const vec3 PETROL= vec3(.040,.255,.285);
const vec3 TEAL  = vec3(.130,.560,.520);
const vec3 INK   = vec3(.030,.075,.090);
const float PI = 3.14159265;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float tri(float x){ return abs(fract(x)-.5)*2.; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 ramp3(vec3 a, vec3 b, vec3 c, float t){ return t<.5 ? mix(a,b,smoothstep(0.,1.,t*2.)) : mix(b,c,smoothstep(0.,1.,t*2.-1.)); }

vec3 ball(vec2 p, float r, vec3 dark, vec3 mid, vec3 light, float aa, vec3 under){
  float d = length(p)-r;
  vec3 n = vec3(p/r, sqrt(max(0.,1.-dot(p,p)/(r*r))));
  float l = dot(n, normalize(vec3(-.55,-.62,.56)));
  vec3 c = ramp3(dark, mid, light, clamp(l*.62+.36,0.,1.));
  c += .16*AMBER*pow(clamp(dot(n,normalize(vec3(.75,.5,.2))),0.,1.),3.);
  return mix(under, c, smoothstep(aa,-aa,d));
}

// Kugel vor einer Wand, mit langem Schatten
vec3 a0(vec2 p, float aa){
  vec3 c = mix(CORAL, AMBER, smoothstep(-.5,.22,p.y));
  float floorY = .24;
  c = mix(c, mix(RED, CORAL, smoothstep(.24,.5,p.y)), smoothstep(-aa,aa,p.y-floorY));
  vec2 s = (p-vec2(.20,.33))*mat2(1.,0.,0.,3.4);
  c = mix(c, RED*.42, .8*smoothstep(.46,.05,length(s*vec2(.72,1.))));
  return ball(p-vec2(-.06,.03+.012*sin(uTime*.7)), .29, INK, TEAL, CREAM, aa, c);
}
// Säulen in Stufen
vec3 a1(vec2 p, float aa){
  vec3 c = mix(INK, PETROL, smoothstep(-.5,.5,p.y));
  float w = .165, id = floor(p.x/w), x = (fract(p.x/w)-.5)*2.;
  float top = -.30 + .155*(1.+sin(id*1.35+.6)) + .022*sin(uTime*.6+id*1.1);
  float cap = top - .040*sqrt(max(0.,1.-x*x));
  float l = clamp(.5-.62*x-.25*x*x,0.,1.);
  vec3 col = ramp3(RED*.55, CORAL, AMBER, l);
  col *= mix(1.,.45,smoothstep(top,.6,p.y));
  c = mix(c, col, smoothstep(-aa,aa,p.y-cap));
  float e = length(vec2(x, (p.y-top)/.040))-1.;
  c = mix(c, mix(AMBER,CREAM,.75-.3*x), smoothstep(aa*18.,-aa*18.,e));
  return c;
}
// Gewölbte Bögen, wandern langsam nach außen
vec3 a2(vec2 p, float aa, float hw){
  vec2 q = p-vec2(-hw,.5);
  float r = length(q)-uTime*.012, w=.142, id=floor(r/w), t=fract(r/w);
  float k = mod(id,4.);
  vec3 b = k<1. ? CREAM : k<2. ? CORAL : k<3. ? TEAL : AMBER;
  float l = sin(PI*t);
  float side = .5+.5*dot(normalize(q),normalize(vec2(.35,-.9)))*(t-.5)*1.9;
  return mix(b*.16, b, pow(l,.62))*mix(.55,1.12,side);
}
// Dünen
vec3 a3(vec2 p, float aa){
  vec3 c = mix(CREAM, AMBER, smoothstep(-.5,-.02,p.y));
  c = mix(c, mix(CREAM,vec3(1.),.5), smoothstep(aa,-aa,length(p-vec2(.24,-.24))-.105));
  for(int i=0;i<5;i++){
    float f=float(i);
    float y = -.13+f*.125 + (.052+.008*f)*sin(p.x*(2.7+f*.62)+f*2.1+uTime*(.10+.03*f)) + .016*sin(p.x*7.+f);
    float d = p.y-y;
    vec3 a = mix(AMBER,RED,f/4.), b = mix(CORAL,INK,f/4.);
    vec3 col = mix(a*1.12,b,smoothstep(0.,.21,d));
    c = mix(c,col,smoothstep(-aa,aa,d));
  }
  return c;
}
// Gefaltete Fläche
vec3 a4(vec2 p, float aa){
  vec2 q = rot(.32)*p;
  float x = q.x*4.4 + 1.15*tri(q.y*1.15+.2);
  float t = fract(x), id = floor(x);
  float fold = t<.5 ? t*2. : (t-.5)*2.;
  vec3 up = mix(CREAM, AMBER, fold*.65), dn = mix(PETROL*.65, TEAL, fold);
  float s = smoothstep(.5-aa*3.,.5+aa*3.,t);
  vec3 c = mix(up,dn,s);
  float bend = step(.5,fract(q.y*1.15+.2));
  return c*mix(1.,.74,bend);
}
// Rasterpunkte, atmen von der Mitte her
vec3 a5(vec2 p, float aa){
  vec3 c = mix(PETROL*.75, INK, smoothstep(-.2,.8,length(p)));
  vec2 q = rot(PI/4.)*p/.072, g = fract(q)-.5, id = floor(q);
  vec2 ctr = rot(-PI/4.)*((id+.5)*.072);
  float r = .50*(.5+.5*sin(length(ctr-vec2(-.15,.1))*10.5-uTime*.55));
  vec3 d = mix(CREAM, AMBER, smoothstep(-.5,.5,ctr.y));
  return mix(c,d,smoothstep(aa*14.,-aa*14.,length(g)-r*.94));
}
// Strahlen aus der Ecke
vec3 a6(vec2 p, float aa, float hw){
  vec2 q = p-vec2(hw*.78,.46);
  float a = atan(q.y,q.x)/PI*15.+uTime*.05, t=fract(a), r=length(q);
  float odd = mod(floor(a),2.);
  vec3 c = odd<.5 ? mix(RED*.5,CORAL,smoothstep(0.,1.,t)) : mix(AMBER,CREAM,smoothstep(0.,1.,t));
  c *= mix(.42,1.08,smoothstep(.1,.75,r));
  return ball(q,.235,RED*.5,CORAL,CREAM,aa,c);
}
// Versetzte Scheiben
vec3 a7(vec2 p, float aa){
  vec3 c = mix(CORAL, RED*.8, smoothstep(-.5,.5,p.y));
  for(int i=0;i<8;i++){
    float f=float(i)/7.;
    vec2 ctr = vec2(-.40+.80*f, .17*sin(f*5.2+uTime*.22));
    vec2 q = p-ctr; float d=length(q)-.265;
    c *= mix(1.,.62,smoothstep(.09,-.02,length(q-vec2(.035,.03))-.265)*.75);
    vec3 col = mix(mix(INK,TEAL,f), mix(TEAL,CREAM,f), smoothstep(.27,-.27,q.x*.6+q.y));
    c = mix(c,col,smoothstep(aa,-aa,d));
  }
  return c;
}
// Leitungen, in denen Licht läuft
vec3 a8(vec2 p, float aa){
  vec3 c = mix(INK, PETROL*.8, smoothstep(.6,-.5,p.y));
  float s=.25; vec2 q=p/s+vec2(.5,.0), id=floor(q), g=fract(q)-.5;
  float flip = hash(id)<.5 ? 1. : -1.; g.x*=flip;
  vec2 o = dot(g,vec2(1.))>0. ? vec2(.5) : vec2(-.5);
  float r = length(g-o), d=abs(r-.5)-.175;
  float x=(r-.5)/.175;
  vec2 nrm = vec2((g.x-o.x)*flip, g.y-o.y)/r*x;
  float l = clamp(.60+.55*dot(nrm,normalize(vec2(-.6,-.8)))-.30*x*x,0.,1.);
  vec3 col = ramp3(RED*.5,CORAL,CREAM,l);
  float an = atan(g.y-o.y,g.x-o.x);
  float par = mod(id.x+id.y,2.)<.5?1.:-1.;
  float pulse = pow(.5+.5*cos(an*4.*par*flip - uTime*1.5),16.);
  col = mix(col, CREAM*1.15, pulse*.75*smoothstep(1.,.2,abs(x)));
  c *= mix(.45,1.,smoothstep(0.,.11,d));
  return mix(c,col,smoothstep(aa*4.,-aa*4.,d));
}

vec3 art(int i, vec2 p, float aa, float hw){
  if(i==0) return a0(p,aa); if(i==1) return a1(p,aa); if(i==2) return a2(p,aa,hw);
  if(i==3) return a3(p,aa); if(i==4) return a4(p,aa); if(i==5) return a5(p,aa);
  if(i==6) return a6(p,aa,hw); if(i==7) return a7(p,aa); return a8(p,aa);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uDpr;
  vec3 col = uBg;
  vec2 mid = uFrame.xy+uFrame.zw*.5;
  for(int i=0;i<9;i++){
    vec4 st = uPanel[i];
    if(st.y<.002) continue;
    vec2 q = (px-mid)/st.x+mid;
    vec2 a=uPoly[i*4], b=uPoly[i*4+1], c=uPoly[i*4+2], e=uPoly[i*4+3];
    if(a.x<-9000.) continue;
    float d = -1e5;
    vec2 v;
    v=b-a; d=max(d,dot(q-a,normalize(vec2(v.y,-v.x))));
    v=c-b; d=max(d,dot(q-b,normalize(vec2(v.y,-v.x))));
    v=e-c; d=max(d,dot(q-c,normalize(vec2(v.y,-v.x))));
    v=a-e; d=max(d,dot(q-e,normalize(vec2(v.y,-v.x))));
    d = (d+4.)*st.x;
    if(d>1.) continue;
    vec2 ctr=(a+b+c+e)*.25; float H=max((e.y+c.y-a.y-b.y)*.5,1.), hw=(b.x+c.x-a.x-e.x)*.25/H;
    vec2 p=(q-ctr)/H - uPointer*.022*(1.+.35*float(i%3));
    vec3 k = art(i,p*.94,.9/(H*st.x*uDpr),hw);
    k *= mix(.80,1.,smoothstep(0.,-14.,d));
    k *= st.z;
    col = mix(col,k,smoothstep(.6,-.6,d)*st.y);
  }
  col += (hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.05*smoothstep(.0,.25,max(col.r,col.b));
  outColor = vec4(col,1.);
}`;
