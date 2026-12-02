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
})
