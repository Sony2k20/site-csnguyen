// Fünf ruhige Felder in Blau und Türkis: Kugel, Bögen, Hügel, Scheiben, Horizont.
// Matter und mit weniger Kontrast als die neun Felder aus Entwurf 1.
export const mosaikRuhigFrag = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr, uTime;
uniform vec2 uPointer;
uniform vec4 uFrame;
uniform vec2 uPoly[20];
uniform vec4 uPanel[5];
uniform vec3 uBg;

const vec3 ICE   = vec3(.880,.955,.965);
const vec3 AQUA  = vec3(.470,.830,.800);
const vec3 TURQ  = vec3(.200,.600,.610);
const vec3 STEEL = vec3(.235,.400,.560);
const vec3 BLUE  = vec3(.120,.270,.520);
const vec3 DEEP  = vec3(.065,.145,.265);
const vec3 INK   = vec3(.022,.050,.090);
const float PI = 3.14159265;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec3 ramp3(vec3 a, vec3 b, vec3 c, float t){ return t<.5 ? mix(a,b,smoothstep(0.,1.,t*2.)) : mix(b,c,smoothstep(0.,1.,t*2.-1.)); }

vec3 ball(vec2 p, float r, vec3 dark, vec3 mid, vec3 light, float aa, vec3 under){
  float d = length(p)-r;
  vec3 n = vec3(p/r, sqrt(max(0.,1.-dot(p,p)/(r*r))));
  float l = dot(n, normalize(vec3(-.55,-.62,.56)));
  vec3 c = ramp3(dark, mid, light, clamp(l*.55+.38,0.,1.));
  return mix(under, c, smoothstep(aa,-aa,d));
}

// Kugel vor einer Wand, mit weichem Schatten
vec3 b0(vec2 p, float aa){
  vec3 c = mix(STEEL, BLUE, smoothstep(-.5,.24,p.y));
  c = mix(c, mix(DEEP, BLUE*.8, smoothstep(.24,.5,p.y)), smoothstep(-aa,aa,p.y-.24));
  vec2 s = (p-vec2(.18,.33))*mat2(1.,0.,0.,3.4);
  c = mix(c, INK, .55*smoothstep(.46,.05,length(s*vec2(.72,1.))));
  return ball(p-vec2(-.06,.03+.01*sin(uTime*.6)), .29, DEEP, TURQ, ICE, aa, c);
}
// Weiche Bögen aus der Ecke, wandern langsam nach außen
vec3 b1(vec2 p, float aa, float hw){
  vec2 q = p-vec2(-hw,.5);
  float r = length(q)-uTime*.01, w=.26, id=floor(r/w), t=fract(r/w);
  float k = mod(id,3.);
  vec3 b = k<1. ? AQUA*.82 : k<2. ? STEEL : mix(STEEL,ICE,.55);
  float l = sin(PI*t);
  return mix(b*.62, b, pow(l,.9))*mix(.8,1.,smoothstep(1.4,.2,length(q)));
}
// Hügel unter einem blassen Mond
vec3 b2(vec2 p, float aa){
  vec3 c = mix(ICE, AQUA*.95, smoothstep(-.5,.0,p.y));
  c = mix(c, vec3(.97,.99,1.), smoothstep(aa,-aa,length(p-vec2(.22,-.25))-.1));
  for(int i=0;i<4;i++){
    float f=float(i);
    float y = -.08+f*.14 + (.045+.008*f)*sin(p.x*(2.5+f*.6)+f*2.1+uTime*(.08+.02*f));
    float d = p.y-y;
    vec3 a = mix(TURQ, BLUE, f/3.), b = mix(STEEL, DEEP, f/3.);
    c = mix(c, mix(a*1.06,b,smoothstep(0.,.22,d)), smoothstep(-aa,aa,d));
  }
  return c;
}
// Versetzte Scheiben
vec3 b3(vec2 p, float aa){
  vec3 c = mix(BLUE, DEEP, smoothstep(-.5,.5,p.y));
  for(int i=0;i<6;i++){
    float f=float(i)/5.;
    vec2 ctr = vec2(-.38+.76*f, .14*sin(f*4.6+uTime*.18));
    vec2 q = p-ctr; float d=length(q)-.27;
    c *= mix(1.,.7,smoothstep(.09,-.02,length(q-vec2(.035,.03))-.27)*.7);
    vec3 col = mix(mix(DEEP,TURQ,f), mix(STEEL,ICE,f), smoothstep(.27,-.27,q.x*.6+q.y));
    c = mix(c,col,smoothstep(aa,-aa,d));
  }
  return c;
}
// Horizont: großer Mond über ruhigem Wasser
vec3 b4(vec2 p, float aa){
  vec3 c = mix(STEEL, DEEP, smoothstep(-.5,.1,p.y));
  float moon = length(p-vec2(0.,.06))-.3;
  c = mix(c, mix(ICE, AQUA, smoothstep(-.2,.3,p.y)), smoothstep(aa,-aa,moon)*step(p.y,.08));
  if(p.y>.08){
    float k = (p.y-.08)/.42;
    float band = .5+.5*sin(k*22.-uTime*.5+sin(p.x*3.)*.6);
    vec3 sea = mix(BLUE, DEEP, k);
    float glow = smoothstep(.36,0.,abs(p.x))*(1.-k);
    c = mix(sea, AQUA, glow*.45*band);
  }
  return c;
}

vec3 art(int i, vec2 p, float aa, float hw){
  if(i==0) return b0(p,aa); if(i==1) return b1(p,aa,hw); if(i==2) return b2(p,aa);
  if(i==3) return b3(p,aa); return b4(p,aa);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uDpr;
  vec3 col = uBg;
  vec2 mid = uFrame.xy+uFrame.zw*.5;
  for(int i=0;i<5;i++){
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
    vec2 p=(q-ctr)/H - uPointer*.018*(1.+.35*float(i%3));
    vec3 k = art(i,p*.94,.9/(H*st.x*uDpr),hw);
    k *= mix(.84,1.,smoothstep(0.,-14.,d));
    k *= st.z;
    col = mix(col,k,smoothstep(.6,-.6,d)*st.y);
  }
  col += (hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.035*smoothstep(.0,.25,max(col.g,col.b));
  outColor = vec4(col,1.);
}`;
