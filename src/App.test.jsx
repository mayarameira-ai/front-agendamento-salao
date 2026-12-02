import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from './api.js'
import App from './App.jsx'

vi.mock('./api.js', () => ({
  apiDelete: vi.fn(),
  apiGet: vi.fn(),
  apiPatch: vi.fn(),
  apiPost: vi.fn(),
  apiPut: vi.fn(),
}))

describe('carga inicial do App', () => {
  beforeEach(() => {
    apiGet.mockReset()
    apiPatch.mockReset()
    apiDelete.mockReset()
    apiPost.mockReset()
    apiPut.mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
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

  it('cadastra serviço via POST e atualiza a lista sem novo GET', async () => {
    apiGet.mockResolvedValue([])
    apiPost.mockResolvedValue({
      id: 8,
      nome: 'Corte retornado pela API',
      duracaoMinutos: 60,
      preco: 80,
    })

    render(<App />)

    await screen.findByText('Nenhum serviço cadastrado ainda.')
    fireEvent.change(screen.getByLabelText('Nome do serviço'), {
      target: { value: 'Corte' },
    })
    fireEvent.change(screen.getByLabelText('Duração (minutos)'), {
      target: { value: '60' },
    })
    fireEvent.change(screen.getByLabelText('Preço (R$)'), {
      target: { value: '80' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar serviço' }))

    expect(await screen.findByText('Corte retornado pela API')).toBeInTheDocument()
    expect(apiPost).toHaveBeenCalledWith('/servicos', {
      nome: 'Corte',
      duracaoMinutos: 60,
      preco: 80,
    })
    expect(apiGet).toHaveBeenCalledTimes(4)
    expect(screen.getByLabelText('Nome do serviço')).toHaveValue('')
    expect(
      screen.getByText('Serviço cadastrado com sucesso.'),
    ).toBeInTheDocument()
  })

  it('exibe o erro do POST sem alterar a lista', async () => {
    apiGet.mockResolvedValue([])
    apiPost.mockRejectedValue(new Error('Falha ao cadastrar serviço'))

    render(<App />)

    await screen.findByText('Nenhum serviço cadastrado ainda.')
    fireEvent.change(screen.getByLabelText('Nome do serviço'), {
      target: { value: 'Corte' },
    })
    fireEvent.change(screen.getByLabelText('Duração (minutos)'), {
      target: { value: '60' },
    })
    fireEvent.change(screen.getByLabelText('Preço (R$)'), {
      target: { value: '80' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar serviço' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Falha ao cadastrar serviço',
    )
    expect(screen.getByText('Nenhum serviço cadastrado ainda.')).toBeInTheDocument()
    expect(apiGet).toHaveBeenCalledTimes(4)
  })

  it('edita serviço via PUT e atualiza a lista com o objeto retornado', async () => {
    const servicoOriginal = {
      id: 4,
      nome: 'Corte original',
      duracaoMinutos: 30,
      preco: 50,
    }
    const servicoAtualizado = {
      ...servicoOriginal,
      id: 99,
      nome: 'Corte atualizado',
      duracaoMinutos: 60,
      preco: 75,
    }

    apiGet.mockImplementation((caminho) =>
      Promise.resolve(caminho === '/servicos' ? [servicoOriginal] : []),
    )
    apiPut.mockResolvedValue(servicoAtualizado)

    render(<App />)

    await screen.findByText('Corte original')
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    expect(screen.getByLabelText('Nome do serviço')).toHaveValue(
      'Corte original',
    )

    fireEvent.change(screen.getByLabelText('Nome do serviço'), {
      target: { value: 'Corte atualizado' },
    })
    fireEvent.change(screen.getByLabelText('Duração (minutos)'), {
      target: { value: '60' },
    })
    fireEvent.change(screen.getByLabelText('Preço (R$)'), {
      target: { value: '75' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Corte atualizado')).toBeInTheDocument()
    expect(apiPut).toHaveBeenCalledWith('/servicos/4', {
      nome: 'Corte atualizado',
      duracaoMinutos: 60,
      preco: 75,
    })
    expect(apiGet).toHaveBeenCalledTimes(4)
    expect(screen.getByLabelText('Nome do serviço')).toHaveValue('')
  })

  it('cancela edição e volta ao formulário de cadastro', async () => {
    apiGet.mockImplementation((caminho) =>
      Promise.resolve(
        caminho === '/servicos'
          ? [{ id: 4, nome: 'Corte', duracaoMinutos: 30, preco: 50 }]
          : [],
      ),
    )

    render(<App />)

    await screen.findByText('Corte')
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar edição' }))

    expect(screen.getByLabelText('Nome do serviço')).toHaveValue('')
    expect(
      screen.getByRole('button', { name: 'Cadastrar serviço' }),
    ).toBeInTheDocument()
    expect(apiPut).not.toHaveBeenCalled()
  })

  it('confirma exclusão, envia DELETE e remove o serviço sem novo GET', async () => {
    const servico = {
      id: 5,
      nome: 'Corte',
      duracaoMinutos: 60,
      preco: 80,
    }
    apiGet.mockImplementation((caminho) =>
      Promise.resolve(caminho === '/servicos' ? [servico] : []),
    )
    apiDelete.mockResolvedValue(null)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<App />)

    await screen.findByText('Corte')
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText('Nenhum serviço cadastrado ainda.'))
      .toBeInTheDocument()
    expect(window.confirm).toHaveBeenCalledWith(
      'Deseja excluir o serviço "Corte"?',
    )
    expect(apiDelete).toHaveBeenCalledWith('/servicos/5')
    expect(apiGet).toHaveBeenCalledTimes(4)
    expect(screen.getByText('Serviço excluído com sucesso.')).toBeInTheDocument()
  })

  it('não exclui o serviço quando a confirmação é cancelada', async () => {
    apiGet.mockImplementation((caminho) =>
      Promise.resolve(
        caminho === '/servicos'
          ? [{ id: 5, nome: 'Corte', duracaoMinutos: 60, preco: 80 }]
          : [],
      ),
    )
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    render(<App />)

    await screen.findByText('Corte')
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(apiDelete).not.toHaveBeenCalled()
    expect(screen.getByText('Corte')).toBeInTheDocument()
  })

  it('exibe o erro da API e mantém o serviço quando DELETE falha', async () => {
    apiGet.mockImplementation((caminho) =>
      Promise.resolve(
        caminho === '/servicos'
          ? [{ id: 5, nome: 'Corte', duracaoMinutos: 60, preco: 80 }]
          : [],
      ),
    )
    apiDelete.mockRejectedValue(new Error('Serviço não encontrado'))
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<App />)

    await screen.findByText('Corte')
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Serviço não encontrado',
    )
    expect(screen.getByText('Corte')).toBeInTheDocument()
    expect(apiGet).toHaveBeenCalledTimes(4)
  })
})
