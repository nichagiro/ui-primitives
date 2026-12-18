declare const process: { env: { NODE_ENV?: string } }

/**
 * Determina si la librería corre en entorno de desarrollo.
 * Usa `process.env.NODE_ENV` (sin optional chaining y preservado en el build de librería)
 * para que el bundler del consumidor (Vite, Webpack, Next.js, etc.) lo resuelva según su entorno.
 */
export function isDevelopmentEnv(): boolean {
  try {
    return process.env.NODE_ENV === 'development'
  } catch {
    return false
  }
}

/**
 * Retorna `window.location.origin` cuando está disponible en el navegador.
 */
export function getAppOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    return window.location.origin
  }
  return ''
}
