import { afterEach, describe, expect, it, vi } from 'vitest'
import { getAppOrigin, isDevelopmentEnv } from '../lib/env'

describe('isDevelopmentEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns true when NODE_ENV is development', () => {
    vi.stubEnv('NODE_ENV', 'development')
    expect(isDevelopmentEnv()).toBe(true)
  })

  it('returns false when NODE_ENV is production or test', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(isDevelopmentEnv()).toBe(false)

    vi.stubEnv('NODE_ENV', 'test')
    expect(isDevelopmentEnv()).toBe(false)
  })
})

describe('getAppOrigin', () => {
  it('returns window.location.origin in browser environment', () => {
    expect(getAppOrigin()).toBe(window.location.origin)
  })
})
