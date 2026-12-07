// Tiempo mínimo de carga para que se perciba el procesamiento del pago simulado.
export async function waitAtLeast<T>(work: Promise<T>, ms: number): Promise<T> {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset['reduce'] === 'true';
  const [result] = await Promise.all([work, new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms))]);
  return result;
}
