// Gemeinsames für die Entwürfe im Aufbau von Entwurf 2 (NameStage.astro).
import * as THREE from 'three';
import { tone } from './cool';
import { studio } from './three-kit';
import { contentWidth, fitText, pointer, reducedMotion } from './stage';

export const PORTRAIT = '(max-width: 720px), (max-aspect-ratio: 9/10)';
export const isPortrait = (): boolean => matchMedia(PORTRAIT).matches;
export const canHover = !reducedMotion && matchMedia('(hover: hover)').matches;

export const nameEl = (): HTMLElement => document.querySelector<HTMLElement>('.f__name')!;

/** Name über die ganze Breite setzen. */
export function fitName(): void {
  fitText(nameEl(), contentWidth(), Infinity, 1.0025);
}

/** Bildschirmzeile, an der die untere Zeile des Namens endet. */
export function nameLine(): number {
  const name = nameEl();
  return name.offsetTop + name.offsetHeight - 0.2 * parseFloat(name.style.fontSize);
}

/** Sichtbare Höhe in Welteinheiten bei z = 0. */
export function viewHeight(camera: THREE.PerspectiveCamera): number {
  return 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
}

/** Welt-y bei z = 0 für eine Bildschirmzeile in px. */
export function worldY(px: number, canvas: HTMLCanvasElement, camera: THREE.PerspectiveCamera): number {
  return camera.position.y + (0.5 - px / canvas.clientHeight) * viewHeight(camera);
}

/** Kühles Studiolicht: türkiser Streifen von links, weißes Licht von oben rechts. */
export function coolStudio(renderer: THREE.WebGLRenderer): THREE.Texture {
  return studio(
    renderer,
    [
      { color: '#eaffff', power: 4.2, size: [5, 7], position: [7, 5, 4] },
      { color: tone.turquoise, power: 3.4, size: [2, 10], position: [-8, 1, 2] },
      { color: '#9fc4ff', power: 1.6, size: [7, 2], position: [0, 8, -2] },
    ],
    '#050b14',
  );
}

/**
 * Zielpunkt der Maus auf der Ebene z = depth, in Weltkoordinaten. Ohne Maus
 * (Touch) wandert der Punkt langsam von selbst über das Objekt.
 */
export function aim(camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement, time: number, depth = 0, wander = 1.6): THREE.Vector3 {
  const ray = new THREE.Raycaster();
  let ndc: THREE.Vector2;
  if (canHover && (pointer.tx !== 0 || pointer.ty !== 0)) {
    const rect = canvas.getBoundingClientRect();
    const x = ((pointer.x + 1) / 2) * innerWidth;
    const y = ((pointer.y + 1) / 2) * innerHeight;
    ndc = new THREE.Vector2(((x - rect.left) / rect.width) * 2 - 1, -(((y - rect.top) / rect.height) * 2 - 1));
  } else {
    const t = reducedMotion ? 0.6 : time * 0.35;
    const point = new THREE.Vector3(Math.sin(t) * wander, Math.sin(t * 0.73 + 1) * wander * 0.55, depth).project(camera);
    ndc = new THREE.Vector2(point.x, point.y);
  }
  ray.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3();
  ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -depth), hit);
  return hit;
}
