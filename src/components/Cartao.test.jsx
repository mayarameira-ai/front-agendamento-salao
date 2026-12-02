import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Cartao from './Cartao.jsx'

describe('Cartao', () => {
  it('renderiza título, campos e selo', () => {
    render(
      <Cartao
        campos={[{ rotulo: 'Telefone', valor: '67999999999' }]}
        selo="Agendado"
        titulo="Corte"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Corte' })).toBeInTheDocument()
    expect(screen.getByText('Telefone')).toBeInTheDocument()
    expect(screen.getByText('67999999999')).toBeInTheDocument()
    expect(screen.getByText('Agendado')).toBeInTheDocument()
  })

  it('dispara callbacks de edição e exclusão', () => {
    const onEditar = vi.fn()
    const onExcluir = vi.fn()
    render(
      <Cartao
        campos={[]}
        onEditar={onEditar}
        onExcluir={onExcluir}
        titulo="Corte"
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(onEditar).toHaveBeenCalledOnce()
    expect(onExcluir).toHaveBeenCalledOnce()
  })
})
