import { describe, expect, it } from 'vitest'
import {
  formatarDataHora,
  formatarDuracao,
  formatarPreco,
  paraIsoComOffset,
} from './formatar.js'

describe('formatadores', () => {
  it('formata preço, duração e data/hora', () => {
    expect(formatarPreco(80)).toMatch(/80,00/)
    expect(formatarDuracao(135)).toBe('2h 15min')
    expect(formatarDataHora('2026-09-30T18:00:00Z')).toContain('30/09/2026')
  })

  it('converte data local para ISO com offset do salão', () => {
    expect(paraIsoComOffset('2026-09-30T14:00')).toBe(
      '2026-09-30T14:00:00-04:00',
    )
  })

  it.each([
    () => formatarPreco('abc'),
    () => formatarDuracao(-5),
    () => paraIsoComOffset(''),
  ])('rejeita entrada inválida', (formatar) => {
    expect(formatar).toThrow()
  })
})
