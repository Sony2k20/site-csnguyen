// Freigestelltes Porträt in Schwarzweiß: Unter der Linse und in ihrer Spur zeigt es seine Farben,
// ein weiches Licht folgt der Maus, beim Auftritt geht es von oben an.
export const portraitFrag = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr, uTime;
uniform sampler2D uPhoto, uDepth, uTrail;
uniform vec4 uRect;      // Foto in CSS-px: x, y, Breite, Höhe
uniform vec4 uLight;     // Licht: x, y in CSS-px, Radius, Stärke
uniform vec3 uLightColor;
uniform vec4 uLens;      // Farblinse: x, y, Radius in CSS-px, Stärke
uniform float uReveal;   // Licht geht von oben an
uniform float uBlur;     // Unschärfe beim Auftritt (Mip-Stufe)
uniform vec3 uShadow;    // Ton der Schatten im Schwarzweiß

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 uv = (px - uRect.xy) / uRect.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { outColor = vec4(0.); return; }

  vec4 c = texture(uPhoto, uv, uBlur);
  // Schultern laufen zu den Seiten und nach unten ins Dunkel aus, damit der Bildrand nicht zu sehen ist.
  float body = smoothstep(.9, .55, length((uv - vec2(.5, .4)) * vec2(1.5, 1.)));
  float a = c.a * body * smoothstep(1., .84, uv.y);
  vec3 rgb = c.a > .002 ? c.rgb / c.a : vec3(0.);
  // Halbdurchsichtige Ränder etwas abdunkeln, sonst bleibt ein heller Saum vom alten Grund.
  rgb *= mix(.5, 1., smoothstep(.25, .95, c.a));

  float lum = dot(rgb, vec3(.299, .587, .114));
  // Schwarzweiß: Schwarz wird der Ton des Grunds, Weiß bleibt Weiß.
  vec3 mono = mix(uShadow, vec3(.97, .99, 1.), smoothstep(0., 1., pow(lum, 1.05)));
  vec3 color = rgb + uShadow * (1. - lum) * .3;

  float lens = uLens.w * smoothstep(uLens.z, uLens.z * .45, distance(px, uLens.xy));
  // Spur der Linse: schon weich gezeichnet, sie verläuft wie die Linse selbst.
  float paint = textureLod(uTrail, uv, 0.).r;
  vec3 col = mix(mono, color, clamp(max(lens, paint), 0., 1.));

  // Normale aus der Tiefe, darauf ein weiches Licht, das der Maus folgt.
  vec2 e = 1. / vec2(textureSize(uDepth, 0));
  float dx = texture(uDepth, uv + vec2(e.x, 0.)).r - texture(uDepth, uv - vec2(e.x, 0.)).r;
  float dy = texture(uDepth, uv + vec2(0., e.y)).r - texture(uDepth, uv - vec2(0., e.y)).r;
  vec3 n = normalize(vec3(-dx * 9., dy * 9., 1.));
  vec2 to = (uLight.xy - px) / uRect.z;
  vec3 L = normalize(vec3(to.x, -to.y, .45));
  float fall = exp(-dot(px - uLight.xy, px - uLight.xy) / (uLight.z * uLight.z));
  float diffuse = max(dot(n, L), 0.);
  float rim = pow(1. - n.z, 1.6) * max(dot(normalize(n.xy + 1e-4), normalize(vec2(to.x, -to.y))), 0.);
  col += uLightColor * uLight.w * fall * (diffuse * (.25 + .55 * lum) + rim * .9);

  // Licht geht von oben an, das Gesicht taucht aus dem Dunkel auf.
  col *= smoothstep(0., 1., uReveal * 1.6 - uv.y * .6);

  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .045 * a;
  outColor = vec4(clamp(col, 0., 1.) * a, a);
}`;
