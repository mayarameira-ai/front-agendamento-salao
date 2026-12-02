import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Formulario from './Formulario.jsx'

describe('Formulario', () => {
  it('renderiza campos e mostra erros associados', () => {
    render(
      <Formulario
        ariaLabel="Cadastro de cliente"
        campos={[
          { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
          {
            nome: 'tipo',
            rotulo: 'Tipo',
            tipo: 'select',
            obrigatorio: true,
            opcoes: [{ valor: 'cliente', rotulo: 'Cliente' }],
          },
        ]}
        errosPorCampo={{ nome: 'Informe o nome.' }}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        textoBotao="Cadastrar"
        valores={{ nome: '', tipo: '' }}
      />,
    )

    expect(screen.getByLabelText('Nome')).toBeRequired()
    expect(screen.getByLabelText('Tipo')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Informe o nome.')
    expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'true')
  })

  it('notifica mudanças nos campos', () => {
    const onChange = vi.fn()
    render(
      <Formulario
        ariaLabel="Cadastro de cliente"
        campos={[{ nome: 'nome', rotulo: 'Nome', tipo: 'text' }]}
        onChange={onChange}
        onSubmit={vi.fn()}
        textoBotao="Cadastrar"
        valores={{ nome: '' }}
      />,
    )

    fireEvent.change(screen.getByLabelText('Nome'), {
      target: { value: 'Ana' },
    })
    expect(onChange).toHaveBeenCalledWith('nome', 'Ana')
  })
})
