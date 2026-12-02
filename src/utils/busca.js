function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function filtrarPorTermo(itens, termo, campos) {
  const termoNormalizado = normalizar(termo).trim()

  if (!termoNormalizado) {
    return itens
  }

  return itens.filter((item) => {
    const camposDoItem = Array.isArray(campos)
      ? campos
      : campos
        ? [campos]
        : Object.keys(item).filter((campo) => typeof item[campo] === 'string')

    return camposDoItem.some((campo) =>
      normalizar(item[campo]).includes(termoNormalizado),
    )
  })
}

export function filtrarAgendamentos(agendamentos, termo, contexto = {}) {
  const termoNormalizado = normalizar(termo).trim()

  if (!termoNormalizado) {
    return agendamentos
  }

  return agendamentos.filter((agendamento) => {
    const cliente = contexto.clientes?.find(
      (item) => String(item.id) === String(agendamento.clienteId),
    )
    const profissional = contexto.profissionais?.find(
      (item) => String(item.id) === String(agendamento.profissionalId),
    )
    const servico = contexto.servicos?.find(
      (item) => String(item.id) === String(agendamento.servicoId),
    )

    return [cliente?.nome, profissional?.nome, servico?.nome].some((nome) =>
      normalizar(nome).includes(termoNormalizado),
    )
  })
}

export function filtrarAgendamentosPorCliente(agendamentos, clienteId) {
  if (clienteId === undefined || clienteId === null || clienteId === '') {
    return agendamentos
  }

  return agendamentos.filter(
    (agendamento) => String(agendamento.clienteId) === String(clienteId),
  )
}
