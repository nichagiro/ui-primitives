import { describe, it, expect, vi, afterEach } from 'vitest'
import { ApiRequestError, fetcher, unwrapApiResponse, type ApiResponse } from '../api'

describe('fetcher', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('builds query params omitting empty, null and undefined values', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([{ ok: true }]), { status: 200 }),
    )

    const data = await fetcher<{ ok: boolean }[]>('https://api.example.com/docs', {
      params: {
        medicalRecordId: '37579141',
        admissionId: 0,
        empty: '',
        none: null,
        missing: undefined,
      },
    })

    expect(data).toEqual([{ ok: true }])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [calledUrl, calledInit] = fetchMock.mock.calls[0]
    expect(calledUrl).toBe('https://api.example.com/docs?medicalRecordId=37579141&admissionId=0')
    expect(calledInit?.method).toBe('GET')
  })

  it('sends POST JSON body and Content-Type header', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), { status: 200 }),
    )

    const result = await fetcher<{ id: number }, { name: string }>('https://api.example.com/items', {
      method: 'POST',
      body: { name: 'SOAT' },
    })

    expect(result).toEqual({ id: 1 })
    const [, init] = fetchMock.mock.calls[0]
    const headers = init?.headers as Headers
    expect(headers.get('Content-Type')).toBe('application/json')
    expect(init?.body).toBe(JSON.stringify({ name: 'SOAT' }))
  })

  it('preserves FormData body without forcing Content-Type', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ uploaded: true }), { status: 200 }),
    )

    const formData = new FormData()
    formData.append('description', 'Orden médica')

    await fetcher('https://api.example.com/upload', {
      method: 'POST',
      body: formData,
    })

    const [, init] = fetchMock.mock.calls[0]
    const headers = init?.headers as Headers
    expect(headers.has('Content-Type')).toBe(false)
    expect(init?.body).toBe(formData)
  })

  it('throws ApiRequestError with ApiError details on non-OK HTTP responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'DOC-404', description: 'Historia clínica no encontrada', type: 1 },
        }),
        { status: 404 },
      ),
    )

    await expect(fetcher('https://api.example.com/docs')).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Historia clínica no encontrada',
      status: 404,
      code: 'DOC-404',
    })
  })

  it('automatically unwraps ApiResponse payloads by default', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: [{ numero: 37579141 }],
          error: null,
        }),
        { status: 200 },
      ),
    )

    const result = await fetcher<{ numero: number }[]>('https://api.example.com/patients')
    expect(result).toEqual([{ numero: 37579141 }])
  })

  it('throws ApiRequestError when HTTP 200 returns ApiResponse with success=false', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'PAT-400', description: 'Parámetro inválido', type: 2 },
        }),
        { status: 200 },
      ),
    )

    await expect(fetcher('https://api.example.com/patients')).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Parámetro inválido',
      status: 200,
      code: 'PAT-400',
    })
  })

  it('preserves raw ApiResponse envelope when unwrap=false', async () => {
    const envelope: ApiResponse<{ total: number }> = {
      success: true,
      data: { total: 5 },
      error: null,
    }
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(envelope), { status: 200 }),
    )

    const result = await fetcher<ApiResponse<{ total: number }>>('https://api.example.com/summary', {
      unwrap: false,
    })
    expect(result).toEqual(envelope)
  })

  it('prepends http://coimbandev05 on localhost and window.location.origin in production for relative URLs', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify([{ ok: true }]), { status: 200 }),
    )

    await fetcher('/api/v1/items', { params: { page: 1 } })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://coimbandev05/api/v1/items?page=1',
      expect.objectContaining({ method: 'GET' }),
    )

    vi.stubGlobal('location', new URL('https://siam.imbanaco.com.co'))
    await fetcher('/api/v1/items', { params: { page: 2 } })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://siam.imbanaco.com.co/api/v1/items?page=2',
      expect.objectContaining({ method: 'GET' }),
    )
  })
})

describe('unwrapApiResponse', () => {
  it('returns data when success is true', () => {
    const response: ApiResponse<{ totalCount: number }> = {
      success: true,
      data: { totalCount: 3 },
      error: null,
    }
    expect(unwrapApiResponse(response)).toEqual({ totalCount: 3 })
  })

  it('throws ApiRequestError when success is false', () => {
    const response: ApiResponse<null> = {
      success: false,
      data: null,
      error: { code: 'ERR_01', description: 'Permisos insuficientes', type: 2 },
    }
    expect(() => unwrapApiResponse(response)).toThrow(ApiRequestError)
    expect(() => unwrapApiResponse(response)).toThrow('Permisos insuficientes')
  })
})
