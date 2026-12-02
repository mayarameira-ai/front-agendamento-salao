import { describe, expect, it } from 'vitest'
import {
  validarAgendamento,
  validarCliente,
  validarProfissional,
  validarServico,
} from './validacao.js'

describe('validarServico', () => {
  it('identifica campos vazios e valores inválidos', () => {
    expect(validarServico({})).toMatchObject({
      nome: expect.any(String),
      duracaoMinutos: expect.any(String),
      preco: expect.any(String),
    })
    expect(
      validarServico({ nome: 'Corte', duracaoMinutos: '1.5', preco: '-1' }),
    ).toMatchObject({
      duracaoMinutos: expect.any(String),
      preco: expect.any(String),
    })
  })

  it('aceita serviço válido', () => {
    expect(
      validarServico({ nome: 'Corte', duracaoMinutos: '60', preco: '80' }),
    ).toEqual({})
  })
})

describe('validarCliente', () => {
  it('identifica campos vazios e e-mail inválido', () => {
    expect(validarCliente({})).toMatchObject({
      nome: expect.any(String),
      telefone: expect.any(String),
      email: expect.any(String),
    })
    expect(
      validarCliente({ nome: 'Ana', telefone: '123', email: 'inválido' }),
    ).toHaveProperty('email')
  })

  it('aceita cliente válido', () => {
    expect(
      validarCliente({
        nome: 'Ana',
        telefone: '67999999999',
        email: 'ana@example.com',
      }),
    ).toEqual({})
  })
})

describe('validarProfissional', () => {
  it('identifica campos vazios', () => {
    expect(validarProfissional({})).toMatchObject({
      nome: expect.any(String),
      especialidade: expect.any(String),
    })
  })

  it('aceita profissional válido', () => {
    expect(
      validarProfissional({ nome: 'Ana', especialidade: 'Cabeleireira' }),
    ).toEqual({})
  })
})

describe('validarAgendamento', () => {
  const agora = new Date('2026-09-30T12:00:00-04:00')

  it('identifica campos vazios', () => {
    expect(validarAgendamento({}, agora)).toMatchObject({
      clienteId: expect.any(String),
      profissionalId: expect.any(String),
      servicoId: expect.any(String),
      inicio: expect.any(String),
    })
  })

  it('identifica ids e data inválidos ou no passado', () => {
    expect(
      validarAgendamento(
        {
          clienteId: '0',
          profissionalId: 'x',
          servicoId: '2',
          inicio: '2026-09-30T11:00',
        },
        agora,
      ),
    ).toMatchObject({
      clienteId: expect.any(String),
      profissionalId: expect.any(String),
      inicio: expect.any(String),
    })
    expect(
      validarAgendamento(
        {
          clienteId: '1',
          profissionalId: '1',
          servicoId: '1',
          inicio: 'data inválida',
        },
        agora,
      ),
    ).toHaveProperty('inicio')
  })

  it('aceita agendamento futuro válido', () => {
    expect(
      validarAgendamento(
        {
          clienteId: '1',
          profissionalId: '2',
          servicoId: '3',
          inicio: '2026-10-01T14:00',
        },
        agora,
      ),
    ).toEqual({})
  })
})
