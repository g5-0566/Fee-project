export function canRender3D(env = globalThis) {
  try {
    if (!env.matchMedia || !env.document) return false;
    if (env.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    // Skip the heavy 3D scene when the visitor asked to save data or is on a very slow connection.
    const connection = env.navigator?.connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return false;
    const canvas = env.document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
