import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Busca from './Busca.jsx'

describe('Busca', () => {
  it('chama onChange com o termo digitado', () => {
    const onChange = vi.fn()
    render(<Busca onChange={onChange} valor="" />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar registros' }), {
      target: { value: 'corte' },
    })
    expect(onChange).toHaveBeenCalledWith('corte')
  })
})
