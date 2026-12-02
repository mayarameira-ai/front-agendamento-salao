import { describe, expect, it } from 'vitest'
import {
  filtrarAgendamentos,
  filtrarPorTermo,
} from './busca.js'

describe('busca local', () => {
  const clientes = [
    { id: 1, nome: 'João da Silva', telefone: '67999', email: 'joao@example.com' },
    { id: 2, nome: 'Maria Souza', telefone: '67888', email: 'maria@example.com' },
  ]

  it('ignora acentos e maiúsculas e busca em vários campos', () => {
    expect(filtrarPorTermo(clientes, 'JOAO', ['nome'])).toEqual([clientes[0]])
    expect(filtrarPorTermo(clientes, '67888', ['nome', 'telefone'])).toEqual([
      clientes[1],
    ])
  })

  it('retorna os itens originais para termo vazio ou só espaços', () => {
    expect(filtrarPorTermo(clientes, '', ['nome'])).toBe(clientes)
    expect(filtrarPorTermo(clientes, '   ', ['nome'])).toBe(clientes)
  })

  it('busca agendamentos pelos nomes relacionados e não pelos ids', () => {
    const agendamentos = [
      { id: 1, clienteId: 1, profissionalId: 7, servicoId: 9 },
      { id: 2, clienteId: 2, profissionalId: 8, servicoId: 10 },
    ]
    const contexto = {
      clientes,
      profissionais: [
        { id: 7, nome: 'Ana Cabeleireira' },
        { id: 8, nome: 'Bia Manicure' },
      ],
      servicos: [
        { id: 9, nome: 'Corte feminino' },
        { id: 10, nome: 'Esmaltação' },
      ],
    }

    expect(filtrarAgendamentos(agendamentos, 'cabeleireira', contexto)).toEqual([
      agendamentos[0],
    ])
    expect(filtrarAgendamentos(agendamentos, 'ESMALTAÇÃO', contexto)).toEqual([
      agendamentos[1],
    ])
    expect(filtrarAgendamentos(agendamentos, '7', contexto)).toEqual([])
  })
})
