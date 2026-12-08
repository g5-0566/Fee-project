export function canRender3D(env = globalThis) {
  try {
    if (!env.matchMedia || !env.document) return false;
    if (env.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const canvas = env.document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
