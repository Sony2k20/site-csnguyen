// Kleiner Helfer für einen bildschirmfüllenden Fragment-Shader (WebGL 2).
const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

export interface Shader {
  gl: WebGL2RenderingContext;
  /** Gerätepixel pro CSS-Pixel */
  dpr: number;
  set: (name: string, value: number | number[], size?: 1 | 2 | 3 | 4) => void;
  /**
   * premultiply für Bilder mit Alpha, damit die Mip-Stufen keine dunklen Ränder bekommen.
   * Ein weiterer Aufruf mit demselben Namen ersetzt das Bild, etwa für eine Zeichenfläche.
   */
  texture: (name: string, source: TexImageSource, premultiply?: boolean) => void;
  draw: () => void;
  fit: () => void;
}

/** alpha: Die Fläche bleibt durchsichtig, wo der Shader kein Bild zeichnet. */
export function createShader(canvas: HTMLCanvasElement, frag: string, maxDpr = 1.75, alpha = false): Shader | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'Shaderfehler');
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\nout vec4 outColor;\n${frag}`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Linkfehler');
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());

  const locations = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name)!;
  };
  let unit = 0;
  const textures = new Map<string, { slot: number; texture: WebGLTexture }>();

  const shader: Shader = {
    gl,
    dpr: 1,
    set(name, value, size) {
      const v = typeof value === 'number' ? [value] : value;
      const n = size ?? (Math.min(v.length, 4) as 1 | 2 | 3 | 4);
      if (n === 1) gl.uniform1fv(at(name), v);
      else if (n === 2) gl.uniform2fv(at(name), v);
      else if (n === 3) gl.uniform3fv(at(name), v);
      else gl.uniform4fv(at(name), v);
    },
    texture(name, source, premultiply = false) {
      let entry = textures.get(name);
      if (!entry) {
        entry = { slot: unit++, texture: gl.createTexture()! };
        textures.set(name, entry);
      }
      const { slot, texture } = entry;
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(at(name), slot);
    },
    fit() {
      shader.dpr = Math.min(devicePixelRatio || 1, maxDpr);
      const w = Math.round(canvas.clientWidth * shader.dpr);
      const h = Math.round(canvas.clientHeight * shader.dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      shader.set('uRes', [w, h]);
    },
    draw() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
  shader.fit();
  return shader;
}

/** #rrggbb → linear benutzbare 0–1-Werte (bleibt in sRGB, die Shader mischen direkt). */
export const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
