// Verdadeiro só no build "vite build --mode demo" (veja .env.demo).
export const DEMO = import.meta.env.VITE_DEMO === 'true'
