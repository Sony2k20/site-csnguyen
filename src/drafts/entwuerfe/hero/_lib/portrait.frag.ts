// Freigestelltes Porträt mit Tiefe: leichte Kopfdrehung, Licht von der Maus, Schwarzweiß oder Farbe.
export const portraitFrag = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr, uTime;
uniform sampler2D uPhoto, uDepth;
uniform vec4 uRect;      // Foto in CSS-px: x, y, Breite, Höhe
uniform vec2 uTilt;      // Kopfdrehung
uniform vec4 uLight;     // Licht: x, y in CSS-px, Radius, Stärke
uniform vec3 uLightColor;
uniform vec4 uLens;      // Farblinse: x, y, Radius in CSS-px, Stärke
uniform float uColor;    // 0 Schwarzweiß, 1 Farbe
uniform float uReveal;   // Licht geht von oben an
uniform float uBlur;     // Unschärfe beim Auftritt (Mip-Stufe)
uniform vec3 uShadow;    // Ton der Schatten im Schwarzweiß
uniform sampler2D uTrail; // Farbspur der Linse, im Bild gezeichnet
uniform float uTrailOn;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 uv = (px - uRect.xy) / uRect.zw;
  if (uv.x < -.04 || uv.x > 1.04 || uv.y < -.04 || uv.y > 1.04) { outColor = vec4(0.); return; }

  // Zweimal nachschlagen: Nahe Teile (Nase) wandern weiter als ferne (Ohren).
  float d = texture(uDepth, uv).r;
  vec2 q = uv + uTilt * (d - .5);
  d = texture(uDepth, q).r;
  q = uv + uTilt * (d - .5);

  vec4 c = texture(uPhoto, q, uBlur);
  float inside = step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);
  // Schultern laufen zu den Seiten und nach unten ins Dunkel aus, damit der Bildrand nicht zu sehen ist.
  float body = smoothstep(.9, .55, length((uv - vec2(.5, .4)) * vec2(1.5, 1.)));
  float a = c.a * inside * body * smoothstep(1., .84, uv.y);
  vec3 rgb = c.a > .002 ? c.rgb / c.a : vec3(0.);
  // Halbdurchsichtige Ränder (Haare) etwas abdunkeln, sonst bleibt ein heller Saum vom alten Grund.
  rgb *= mix(.5, 1., smoothstep(.25, .95, c.a));

  float lum = dot(rgb, vec3(.299, .587, .114));
  // Schwarzweiß: Schwarz wird Nachtblau, Weiß bleibt Weiß.
  vec3 mono = mix(uShadow, vec3(.97, .99, 1.), smoothstep(0., 1., pow(lum, 1.05)));
  vec3 color = rgb + uShadow * (1. - lum) * .3;

  float lens = uLens.w * smoothstep(uLens.z, uLens.z * .45, distance(px, uLens.xy));
  // Spur der Linse: schon weich gezeichnet, sie verläuft wie die Linse selbst.
  float paint = uTrailOn > .5 ? textureLod(uTrail, uv, 0.).r : 0.;
  vec3 col = mix(mono, color, clamp(max(max(uColor, lens), paint), 0., 1.));

  // Normale aus der Tiefe, darauf ein weiches Licht, das der Maus folgt.
  vec2 e = 1. / vec2(textureSize(uDepth, 0));
  float dx = texture(uDepth, q + vec2(e.x, 0.)).r - texture(uDepth, q - vec2(e.x, 0.)).r;
  float dy = texture(uDepth, q + vec2(0., e.y)).r - texture(uDepth, q - vec2(0., e.y)).r;
  vec3 n = normalize(vec3(-dx * 9., dy * 9., 1.));
  vec2 to = (uLight.xy - px) / uRect.z;
  vec3 L = normalize(vec3(to.x, -to.y, .45));
  float fall = exp(-dot(px - uLight.xy, px - uLight.xy) / (uLight.z * uLight.z));
  float diffuse = max(dot(n, L), 0.);
  float rim = pow(1. - n.z, 1.6) * max(dot(normalize(n.xy + 1e-4), normalize(vec2(to.x, -to.y))), 0.);
  col += uLightColor * uLight.w * fall * (diffuse * (.25 + .55 * lum) + rim * .9);

  // Licht geht von oben an, das Gesicht taucht aus dem Dunkel auf.
  float on = smoothstep(0., 1., uReveal * 1.6 - uv.y * .6);
  col *= on;

  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .045 * a;
  outColor = vec4(clamp(col, 0., 1.) * a, a);
}`;
