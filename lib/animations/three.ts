import type * as THREE from 'three';

/**
 * Brand colors aligned with app/globals.css for Three.js materials, lights, and scenes.
 */
export const BHC_PALETTE = {
  cream: '#fffdf8',
  warmSand: '#f5efe6',
  teal: '#2f7d7e',
  tealLight: '#3d999b',
  tealSoft: '#e5f2f2',
  ink: '#1a2426',
  mutedInk: '#5c6b6e',
  amber: '#e8a87c',
  sage: '#8ab09b',
} as const;

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function shouldEnable3D(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return !reduced && isWebGLAvailable();
}

function disposeMaterial(material: THREE.Material): void {
  const materialRecord = material as unknown as Record<string, unknown>;
  for (const value of Object.values(materialRecord)) {
    if (
      value &&
      typeof value === 'object' &&
      'isTexture' in value &&
      typeof (value as THREE.Texture).dispose === 'function'
    ) {
      (value as THREE.Texture).dispose();
    }
  }
  material.dispose();
}

/**
 * Releases geometries, materials, and textures attached to a Three.js object subtree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }

    if (!mesh.material) {
      return;
    }

    if (Array.isArray(mesh.material)) {
      for (const material of mesh.material) {
        disposeMaterial(material);
      }
    } else {
      disposeMaterial(mesh.material);
    }
  });
}
