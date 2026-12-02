import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  apiPut,
  ErroApi,
} from './api.js'

describe('helper da API', () => {
  let fetchMock

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    ['POST', apiPost, 201],
    ['PUT', apiPut, 200],
    ['PATCH', apiPatch, 200],
  ])('envia JSON ao usar %s', async (metodo, requisitar, status) => {
    const dados = { nome: 'Corte' }
    fetchMock.mockResolvedValue({
      ok: true,
      status,
      text: vi.fn().mockResolvedValue(JSON.stringify(dados)),
    })

    await expect(requisitar('/servicos', dados)).resolves.toEqual(dados)

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/servicos',
      expect.objectContaining({
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      }),
    )
  })

  it('envia o signal no GET e retorna o JSON recebido', async () => {
    const signal = new AbortController().signal
    const dados = [{ id: 1 }]
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      text: vi.fn().mockResolvedValue(JSON.stringify(dados)),
    })

    await expect(apiGet('/servicos', { signal })).resolves.toEqual(dados)
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/servicos',
      { method: 'GET', signal },
    )
  })

  it('trata DELETE 204 sem tentar ler um corpo', async () => {
    const text = vi.fn()
    fetchMock.mockResolvedValue({ ok: true, status: 204, text })

    await expect(apiDelete('/servicos/1')).resolves.toBeNull()
    expect(text).not.toHaveBeenCalled()
  })

  it.each([
    [400, { mensagem: 'Serviço inválido' }, 'Serviço inválido'],
    [409, { message: 'Horário ocupado' }, 'Horário ocupado'],
    [400, { type: 'Falha de validação' }, 'Falha de validação'],
  ])(
    'usa a mensagem da API para status %i',
    async (status, corpo, mensagem) => {
      fetchMock.mockResolvedValue({
        ok: false,
        status,
        text: vi.fn().mockResolvedValue(JSON.stringify(corpo)),
      })

      await expect(apiPost('/agendamentos', {})).rejects.toMatchObject({
        name: 'ErroApi',
        status,
        message: mensagem,
      })
    },
  )

  it.each([
    [404, '', 'Item não encontrado'],
    [500, 'resposta não JSON', 'Erro no servidor'],
  ])(
    'usa mensagem padrão quando o status %i não tem erro JSON utilizável',
    async (status, corpo, mensagem) => {
      fetchMock.mockResolvedValue({
        ok: false,
        status,
        text: vi.fn().mockResolvedValue(corpo),
      })

      await expect(apiGet('/servicos')).rejects.toMatchObject({
        name: 'ErroApi',
        status,
        message: mensagem,
      })
    },
  )

  it('converte falha de rede em ErroApi', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(apiGet('/servicos')).rejects.toMatchObject({
      name: 'ErroApi',
      status: 0,
      message:
        'Não foi possível conectar à API em http://localhost:3000. Ela está rodando?',
    })
  })

  it('repassa AbortError sem convertê-lo', async () => {
    const abortError = new Error('Abortado')
    abortError.name = 'AbortError'
    fetchMock.mockRejectedValue(abortError)

    await expect(apiGet('/servicos')).rejects.toBe(abortError)
    expect(abortError).not.toBeInstanceOf(ErroApi)
  })
})
