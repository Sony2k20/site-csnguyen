// Gedrehtes Kupfer: konzentrische Ringe mit feinen Drehrillen. Das Licht spiegelt sich
// darin als Keil. Jeder Ring ist anfangs verdreht, am Ende liegen alle Keile in einer Linie.
export const ringeFrag = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr, uTime, uLight, uBeam;
uniform vec2 uCenter, uPointer;
uniform float uRadius;
uniform vec4 uRing[10];
uniform vec3 uBg;
const float PI=3.14159265;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }

vec3 copper(float l){
  vec3 a=vec3(.030,.016,.012), b=vec3(.250,.092,.048), c=vec3(.800,.390,.190), d=vec3(1.,.800,.560), e=vec3(1.,.965,.890);
  return l<.25?mix(a,b,l*4.):l<.55?mix(b,c,(l-.25)/.3):l<.85?mix(c,d,(l-.55)/.3):mix(d,e,min((l-.85)/.3,1.));
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec3 col=uBg;
  float glow=length((px-uCenter)/uRadius*vec2(.8,1.));
  col+=vec3(.20,.075,.035)*.62*exp(-glow*glow*1.1)*uLight;
  // Kanten der Ringe als Anteil des Radius, unregelmäßig breit
  float e[11]=float[11](.145,.215,.330,.385,.520,.565,.640,.765,.805,.925,1.);
  for(int i=0;i<10;i++){
    vec4 s=uRing[i];
    if(s.y<.002) continue;
    vec2 p=(px-uCenter)/s.x;
    float r=length(p)/uRadius;
    float g=.0032;
    float ra=e[i]+g, rb=e[i+1]-g;
    float aa=.9/(uRadius*s.x*uDpr);
    float a=smoothstep(ra-aa,ra+aa,r)*smoothstep(rb+aa,rb-aa,r);
    if(a<.002) continue;
    float th=atan(p.x,-p.y);
    float groove=n1(r*uRadius*1.15+float(i)*31.)*.6+n1(r*uRadius*.31+float(i)*7.)*.4;
    float tilt=(i%3==1?.9:i%3==2?-.6:.15);
    float phi=th-s.z-uBeam-uPointer.x*(.30+.035*float(i));
    float lobe=pow(abs(cos(phi)),mix(16.,42.,groove));
    float wide=pow(abs(cos(phi+.10*tilt)),4.5);
    float side=pow(abs(cos(phi-1.15+.12*tilt)),24.);
    float l=.060+.050*groove+.30*wide*(.65+.5*groove)+.78*lobe*(.72+.45*groove)+.17*side;
    // Gedrehte Fase an beiden Kanten
    float w=.0075;
    float inner=smoothstep(ra+w,ra,r), outer=smoothstep(rb-w,rb,r);
    float bev=pow(abs(cos(phi*.5+.4)),3.);
    l=mix(l,.10+.95*bev,outer*.85);
    l=mix(l,.04+.35*(1.-bev),inner*.85);
    l*=mix(.62,1.,smoothstep(ra,ra+.05,r))*(i%2==0?1.:.80);
    vec3 c=copper(clamp(l,0.,1.15))*s.w*uLight;
    col=mix(col,c,a*s.y);
  }
  col+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.026;
  outColor=vec4(col,1.);
}`;
