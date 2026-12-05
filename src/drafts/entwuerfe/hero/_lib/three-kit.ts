// Gemeinsames für die 3D-Entwürfe: Renderer und Studiolicht aus Leuchtflächen.
import * as THREE from 'three';

export function createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    return renderer;
  } catch {
    return null;
  }
}

export interface Softbox {
  color: string;
  power: number;
  size: [number, number];
  position: [number, number, number];
}

/** Baut aus Leuchtflächen eine Umgebung, die sich im Material spiegelt. */
export function studio(renderer: THREE.WebGLRenderer, boxes: Softbox[], ambient: string): THREE.Texture {
  const room = new THREE.Scene();
  room.background = new THREE.Color(ambient);
  for (const b of boxes) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(...b.size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(b.color).multiplyScalar(b.power), side: THREE.DoubleSide }),
    );
    mesh.position.set(...b.position);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.015).texture;
  pmrem.dispose();
  return texture;
}

export function fit(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement): void {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
}

/** Fester Zufall, damit der Auftritt jedes Mal gleich abläuft. */
export function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
