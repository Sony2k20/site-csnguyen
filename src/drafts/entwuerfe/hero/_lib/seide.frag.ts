// Fließende Farbe, sichtbar nur in den Buchstaben. Jeder Buchstabe ist ein eigenes
// Fenster, das beim Auftritt von vorn auf seinen Platz fällt.
export const seideFrag = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr, uTime;
uniform vec2 uPointer, uSize;
uniform sampler2D uMask;
uniform vec4 uBox[14];
uniform vec4 uLetter[14];
uniform vec3 uBg;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
// Weich verwirbelte Koordinaten, ergeben Falten wie in Seide.
vec2 swirl(vec2 p){
  float t=uTime*.11;
  p+=uPointer*.10;
  for(int i=1;i<5;i++){
    float k=float(i);
    p.x+=.62/k*sin(k*1.55*p.y+t*(.8+.15*k)+k*1.7);
    p.y+=.54/k*cos(k*1.35*p.x-t*(.7+.12*k)+k*2.3);
  }
  return p;
}
float height(vec2 p){ vec2 w=swirl(p); return .5+.5*sin(w.x*2.1+w.y*1.25); }

vec3 ink(vec2 p){
  vec2 w=swirl(p);
  float v=.5+.5*sin(w.x*2.1+w.y*1.25);
  float u=.5+.5*sin(w.x*1.05-w.y*1.9+1.1);
  vec2 e=vec2(.004,0.);
  vec3 n=normalize(vec3(v-height(p+e.xy), v-height(p+e.yx), .010));
  vec3 ice=vec3(.955,.970,.985), cobalt=vec3(.090,.260,.940), sky=vec3(.430,.680,.990), fire=vec3(1.,.390,.120);
  vec3 c=mix(cobalt,sky,smoothstep(.10,.52,v));
  c=mix(c,ice,smoothstep(.45,.86,v));
  c=mix(c,fire,smoothstep(.80,.97,u)*smoothstep(.95,.45,v));
  float diff=clamp(dot(n,normalize(vec3(-.5,-.65,.6))),0.,1.);
  float spec=pow(clamp(dot(n,normalize(vec3(-.25,-.45,.86))),0.,1.),26.);
  return c*(.74+.40*diff)+spec*.20;
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec2 mid=uSize*.5;
  vec3 col=uBg;
  float any=0., light=0.;
  vec2 src=px;
  for(int i=0;i<14;i++){
    vec4 l=uLetter[i], b=uBox[i];
    if(l.y<.002||b.z<1.) continue;
    vec2 q=(px-mid)/l.x+mid;
    if(q.x<b.x||q.y<b.y||q.x>b.x+b.z||q.y>b.y+b.w) continue;
    float a=textureGrad(uMask,q/uSize,vec2(1./(uSize.x*l.x*uDpr),0.),vec2(0.,1./(uSize.y*l.x*uDpr))).a*l.y;
    if(a>any){ any=a; light=l.z; src=q; }
  }
  if(any>.002) col=mix(col,ink(src/uSize.y*2.05+vec2(.4,2.1))*light,any);
  col+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.022;
  outColor=vec4(col,1.);
}`;
