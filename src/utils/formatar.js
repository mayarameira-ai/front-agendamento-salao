const fusoSalao = 'America/Campo_Grande'

function paraNumero(valor, nome) {
  if (
    (typeof valor !== 'number' && typeof valor !== 'string') ||
    (typeof valor === 'string' && valor.trim() === '')
  ) {
    throw new TypeError(`${nome} deve ser um número válido.`)
  }

  const numero = Number(valor)

  if (!Number.isFinite(numero)) {
    throw new TypeError(`${nome} deve ser um número válido.`)
  }

  return numero
}

function paraData(valor, nome) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new TypeError(`${nome} deve ser uma data válida.`)
  }

  const data = new Date(valor)

  if (Number.isNaN(data.getTime())) {
    throw new TypeError(`${nome} deve ser uma data válida.`)
  }

  return data
}

export function formatarPreco(valor) {
  const preco = paraNumero(valor, 'O preço')

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(preco)
}

export function formatarDuracao(valor) {
  const minutos = paraNumero(valor, 'A duração')

  if (!Number.isInteger(minutos) || minutos < 0) {
    throw new TypeError('A duração deve ser um número inteiro não negativo.')
  }

  const horas = Math.floor(minutos / 60)
  const minutosRestantes = minutos % 60

  if (horas === 0) {
    return `${minutosRestantes}min`
  }

  if (minutosRestantes === 0) {
    return `${horas}h`
  }

  return `${horas}h ${minutosRestantes}min`
}

export function formatarDataHora(valor) {
  const data = paraData(valor, 'A data e hora')

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: fusoSalao,
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(data)
}

export function paraIsoComOffset(valor) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new Error('Informe uma data e horário.')
  }

  const partes = valor.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/,
  )

  if (!partes) {
    throw new Error('Informe uma data e horário válidos.')
  }

  const [, anoTexto, mesTexto, diaTexto, horaTexto, minutoTexto] = partes
  const segundoTexto = partes[6] ?? '00'
  const fracaoTexto = partes[7] ?? ''
  const ano = Number(anoTexto)
  const mes = Number(mesTexto)
  const dia = Number(diaTexto)
  const hora = Number(horaTexto)
  const minuto = Number(minutoTexto)
  const segundo = Number(segundoTexto)
  const milissegundo = Number(fracaoTexto.padEnd(3, '0') || 0)
  const data = new Date(0)

  data.setUTCFullYear(ano, mes - 1, dia)
  data.setUTCHours(hora, minuto, segundo, milissegundo)

  if (
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() !== mes - 1 ||
    data.getUTCDate() !== dia ||
    data.getUTCHours() !== hora ||
    data.getUTCMinutes() !== minuto ||
    data.getUTCSeconds() !== segundo
  ) {
    throw new Error('Informe uma data e horário válidos.')
  }

  const horaIso = `${horaTexto}:${minutoTexto}:${segundoTexto}${
    fracaoTexto ? `.${fracaoTexto}` : ''
  }`

  return `${anoTexto}-${mesTexto}-${diaTexto}T${horaIso}-04:00`
}

export function isoParaInputLocal(valor) {
  const data = paraData(valor, 'A data e hora')
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: fusoSalao,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(data)
  const campos = Object.fromEntries(
    partes
      .filter(({ type }) => type !== 'literal')
      .map(({ type, value: parte }) => [type, parte]),
  )

  return `${campos.year}-${campos.month}-${campos.day}T${campos.hour}:${campos.minute}`
}
