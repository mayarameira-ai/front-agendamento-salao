import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiDelete, apiPatch, apiPost, apiPut } from '../api.js'
import { recursos } from '../recursos.js'
import PaginaRecurso from './PaginaRecurso.jsx'

vi.mock('../api.js', () => ({
  apiDelete: vi.fn(),
  apiPatch: vi.fn(),
  apiPost: vi.fn(),
  apiPut: vi.fn(),
}))

describe('PaginaRecurso', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('mostra validação do formulário vazio sem chamar a API', () => {
    render(
      <PaginaRecurso
        carregando={false}
        erro=""
        itens={[]}
        recurso={recursos.servicos}
        setItens={vi.fn()}
      />,
    )

    fireEvent.submit(
      screen.getByRole('form', { name: 'Cadastro de serviço' }),
    )

    expect(screen.getByText('Informe o nome do serviço.')).toBeInTheDocument()
    expect(apiPost).not.toHaveBeenCalled()
    expect(apiPut).not.toHaveBeenCalled()
    expect(apiDelete).not.toHaveBeenCalled()
    expect(apiPatch).not.toHaveBeenCalled()
  })

  it('orienta a cadastrar recursos relacionados antes dos agendamentos', () => {
    render(
      <PaginaRecurso
        carregando={false}
        contexto={{ clientes: [], profissionais: [], servicos: [] }}
        erro=""
        itens={[]}
        recurso={recursos.agendamentos}
        setItens={vi.fn()}
      />,
    )

    expect(
      screen.getByText(
        'Cadastre clientes, profissionais e serviços antes de criar um agendamento.',
      ),
    ).toBeInTheDocument()
  })

  it('cancela agendamento e atualiza o cartão com a resposta da API', async () => {
    const agendamento = {
      id: 8,
      clienteId: 1,
      profissionalId: 2,
      servicoId: 3,
      inicio: '2027-01-20T14:00:00-04:00',
      status: 'agendado',
    }
    const cancelado = { ...agendamento, status: 'cancelado' }
    const setItens = vi.fn()
    apiPatch.mockResolvedValue(cancelado)

    render(
      <PaginaRecurso
        carregando={false}
        contexto={{
          clientes: [{ id: 1, nome: 'Ana' }],
          profissionais: [{ id: 2, nome: 'Bia' }],
          servicos: [{ id: 3, nome: 'Corte' }],
        }}
        erro=""
        itens={[agendamento]}
        recurso={recursos.agendamentos}
        setItens={setItens}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(await screen.findByText('Agendamento cancelado com sucesso.'))
      .toBeInTheDocument()
    expect(apiPatch).toHaveBeenCalledWith('/agendamentos/8/cancelar', {})
    expect(setItens.mock.calls[0][0]([agendamento])).toEqual([cancelado])
  })

  it('mostra a mensagem da API quando o cancelamento falha', async () => {
    const agendamento = {
      id: 8,
      clienteId: 1,
      profissionalId: 2,
      servicoId: 3,
      inicio: '2027-01-20T14:00:00-04:00',
      status: 'agendado',
    }
    apiPatch.mockRejectedValue(
      new Error('O agendamento só pode ser cancelado com pelo menos 2 horas'),
    )

    render(
      <PaginaRecurso
        carregando={false}
        contexto={{
          clientes: [{ id: 1, nome: 'Ana' }],
          profissionais: [{ id: 2, nome: 'Bia' }],
          servicos: [{ id: 3, nome: 'Corte' }],
        }}
        erro=""
        itens={[agendamento]}
        recurso={recursos.agendamentos}
        setItens={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O agendamento só pode ser cancelado com pelo menos 2 horas',
    )
    expect(screen.getByText('Agendado')).toBeInTheDocument()
  })
})
