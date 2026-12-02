import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiGet } from './api.js'
import App from './App.jsx'

vi.mock('./api.js', () => ({
  apiGet: vi.fn(),
}))

describe('carga inicial do App', () => {
  beforeEach(() => {
    apiGet.mockReset()
  })

  it('carrega os quatro recursos em paralelo com o mesmo signal', async () => {
    apiGet.mockImplementation((caminho) => {
      if (caminho === '/servicos') {
        return Promise.resolve({
          data: [{ id: 1, nome: 'Corte', duracaoMinutos: 60, preco: 80 }],
        })
      }

      return Promise.resolve([])
    })

    const { unmount } = render(<App />)

    expect(await screen.findByText('Corte')).toBeInTheDocument()
    expect(screen.getByText('1h')).toBeInTheDocument()
    expect(screen.getByText(/80,00/)).toBeInTheDocument()
    expect(apiGet).toHaveBeenCalledTimes(4)
    expect(apiGet.mock.calls.map(([caminho]) => caminho).sort()).toEqual([
      '/agendamentos',
      '/clientes',
      '/profissionais',
      '/servicos',
    ])

    const sinais = apiGet.mock.calls.map(([, opcoes]) => opcoes.signal)
    expect(sinais[0]).toBeDefined()
    expect(sinais.every((signal) => signal === sinais[0])).toBe(true)

    unmount()
    expect(sinais[0].aborted).toBe(true)
  })

  it('permite tentar novamente quando a carga inicial falha', async () => {
    apiGet.mockResolvedValue([])
    apiGet.mockRejectedValueOnce(new Error('API indisponível'))

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'API indisponível',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(
      await screen.findByText('Nenhum serviço cadastrado ainda.'),
    ).toBeInTheDocument()
    expect(apiGet).toHaveBeenCalledTimes(8)
  })
})
