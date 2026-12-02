import { paraIsoComOffset } from './formatar.js'

function estaVazio(valor) {
  return valor === undefined || valor === null || String(valor).trim() === ''
}

function numeroValido(valor) {
  return !estaVazio(valor) && Number.isFinite(Number(valor))
}

export function validarServico(servico) {
  const erros = {}

  if (estaVazio(servico.nome)) {
    erros.nome = 'Informe o nome do serviço.'
  }

  if (estaVazio(servico.duracaoMinutos)) {
    erros.duracaoMinutos = 'Informe a duração do serviço em minutos.'
  } else if (
    !numeroValido(servico.duracaoMinutos) ||
    !Number.isInteger(Number(servico.duracaoMinutos)) ||
    Number(servico.duracaoMinutos) <= 0
  ) {
    erros.duracaoMinutos = 'Informe uma duração em minutos maior que zero.'
  }

  if (estaVazio(servico.preco)) {
    erros.preco = 'Informe o preço do serviço.'
  } else if (!numeroValido(servico.preco) || Number(servico.preco) < 0) {
    erros.preco = 'Informe um preço válido, igual ou maior que zero.'
  }

  return erros
}

export function validarCliente(cliente) {
  const erros = {}

  if (estaVazio(cliente.nome)) {
    erros.nome = 'Informe o nome do cliente.'
  }

  if (estaVazio(cliente.telefone)) {
    erros.telefone = 'Informe o telefone do cliente.'
  }

  if (estaVazio(cliente.email)) {
    erros.email = 'Informe o e-mail do cliente.'
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(cliente.email).trim())
  ) {
    erros.email = 'Informe um e-mail válido.'
  }

  return erros
}

export function validarProfissional(profissional) {
  const erros = {}

  if (estaVazio(profissional.nome)) {
    erros.nome = 'Informe o nome do profissional.'
  }

  if (estaVazio(profissional.especialidade)) {
    erros.especialidade = 'Informe a especialidade do profissional.'
  }

  return erros
}

export function validarAgendamento(agendamento, agora = new Date()) {
  const erros = {}
  const camposDeId = [
    ['clienteId', 'Selecione um cliente existente.'],
    ['profissionalId', 'Selecione um profissional existente.'],
    ['servicoId', 'Selecione um serviço existente.'],
  ]

  for (const [campo, mensagem] of camposDeId) {
    if (
      estaVazio(agendamento[campo]) ||
      !Number.isFinite(Number(agendamento[campo])) ||
      Number(agendamento[campo]) <= 0
    ) {
      erros[campo] = mensagem
    }
  }

  if (estaVazio(agendamento.inicio)) {
    erros.inicio = 'Informe a data e o horário do agendamento.'
    return erros
  }

  let inicio

  try {
    const inicioIso = /(?:Z|[+-]\d{2}:\d{2})$/i.test(agendamento.inicio)
      ? agendamento.inicio
      : paraIsoComOffset(agendamento.inicio)
    inicio = new Date(inicioIso)
  } catch {
    erros.inicio = 'Informe uma data e horário válidos.'
    return erros
  }

  if (Number.isNaN(inicio.getTime())) {
    erros.inicio = 'Informe uma data e horário válidos.'
    return erros
  }

  const agoraEmMs =
    agora instanceof Date ? agora.getTime() : new Date(agora).getTime()

  if (Number.isNaN(agoraEmMs) || inicio.getTime() <= agoraEmMs) {
    erros.inicio = 'O agendamento deve ser em uma data e horário futuros.'
  }

  return erros
}
