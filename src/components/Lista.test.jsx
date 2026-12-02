import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Lista from './Lista.jsx'

describe('Lista', () => {
  it('exibe o estado de carregamento', () => {
    render(<Lista carregando erro="" itens={[]} mensagemVazia="Vazia" />)

    expect(screen.getByRole('status')).toHaveTextContent('Carregando serviços')
  })

  it('exibe o erro e permite tentar novamente', () => {
    const onTentarNovamente = vi.fn()

    render(
      <Lista
        carregando={false}
        erro="Falha ao carregar"
        itens={[]}
        mensagemVazia="Vazia"
        onTentarNovamente={onTentarNovamente}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Falha ao carregar')
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(onTentarNovamente).toHaveBeenCalledOnce()
  })

  it('exibe uma mensagem quando a lista está vazia', () => {
    render(
      <Lista
        carregando={false}
        erro=""
        itens={[]}
        mensagemVazia="Nenhum serviço cadastrado ainda."
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhum serviço cadastrado ainda.',
    )
  })
})
