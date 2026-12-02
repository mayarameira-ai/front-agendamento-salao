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

export function filtrarAgendamentosPorCliente(agendamentos, clienteId) {
  if (clienteId === undefined || clienteId === null || clienteId === '') {
    return agendamentos
  }

  return agendamentos.filter(
    (agendamento) => String(agendamento.clienteId) === String(clienteId),
  )
}
