import { renderHook, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { useRequest } from '../hooks'

describe('useRequest', () => {
  it('initializes with default state and initialData', () => {
    const { result } = renderHook(() =>
      useRequest(async (n: number) => n * 2, { initialData: 10 }),
    )

    expect(result.current.data).toBe(10)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('handles loading -> success state and invokes onSuccess', async () => {
    const onSuccess = vi.fn()
    const executor = vi.fn(async (id: string) => ({ id, name: 'SOAT' }))

    const { result } = renderHook(() => useRequest(executor, { onSuccess }))

    let returned: { id: string; name: string } | undefined
    await act(async () => {
      returned = await result.current.execute('1')
    })

    expect(returned).toEqual({ id: '1', name: 'SOAT' })
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.data).toEqual({ id: '1', name: 'SOAT' })
    expect(onSuccess).toHaveBeenCalledWith({ id: '1', name: 'SOAT' })
  })

  it('captures errors and invokes onError', async () => {
    const onError = vi.fn()
    const { result } = renderHook(() =>
      useRequest(async () => {
        throw new Error('Fallo de red')
      }, { onError }),
    )

    await act(async () => {
      await result.current.execute(undefined)
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.error?.message).toBe('Fallo de red')
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('aborts the previous in-flight request when execute is called again', async () => {
    const signals: AbortSignal[] = []
    let resolveSecond!: (value: string) => void

    const { result } = renderHook(() =>
      useRequest((val: string, signal: AbortSignal) => {
        signals.push(signal)
        if (val === 'first') {
          return new Promise<string>(() => {})
        }
        return new Promise<string>((resolve) => {
          resolveSecond = resolve
        })
      }),
    )

    act(() => {
      void result.current.execute('first')
      void result.current.execute('second')
    })

    expect(signals[0].aborted).toBe(true)
    expect(signals[1].aborted).toBe(false)

    await act(async () => {
      resolveSecond('final')
    })

    await waitFor(() => {
      expect(result.current.data).toBe('final')
      expect(result.current.loading).toBe(false)
    })
  })

  it('resets state and allows manual setData', async () => {
    const { result } = renderHook(() =>
      useRequest(async (val: string) => val, { initialData: 'init' }),
    )

    await act(async () => {
      await result.current.execute('loaded')
    })
    expect(result.current.data).toBe('loaded')

    act(() => {
      result.current.setData('updated')
    })
    expect(result.current.data).toBe('updated')

    act(() => {
      result.current.reset()
    })
    expect(result.current.data).toBe('init')
    expect(result.current.error).toBeNull()
    expect(result.current.loading).toBe(false)
  })
})
