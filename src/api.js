export const baseUrl =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

const apiUrl = baseUrl.replace(/\/+$/, '')

export class ErroApi extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ErroApi'
    this.status = status
  }
}

function mensagemPorStatus(status) {
  if (status === 400) {
    return 'Dados inválidos'
  }

  if (status === 404) {
    return 'Item não encontrado'
  }

  if (status === 409) {
    return 'Profissional já possui um agendamento nesse horário'
  }

  if (status >= 500) {
    return 'Erro no servidor'
  }

  return `Erro ao comunicar com a API (status ${status})`
}

function mensagemDaApi(dados, status) {
  if (dados && typeof dados === 'object') {
    const mensagem = dados.mensagem ?? dados.message ?? dados.type

    if (typeof mensagem === 'string' && mensagem.trim()) {
      return mensagem
    }
  }

  return mensagemPorStatus(status)
}

async function lerResposta(response) {
  if (response.status === 204) {
    return null
  }

  const texto = await response.text()

  if (!texto.trim()) {
    return null
  }

  try {
    return JSON.parse(texto)
  } catch (error) {
    if (error instanceof SyntaxError && !response.ok) {
      return null
    }

    if (error instanceof SyntaxError) {
      throw new ErroApi(response.status, 'A API retornou uma resposta inválida.')
    }

    throw error
  }
}

async function requisitar(caminho, metodo, dados, signal) {
  const enviaJson = ['POST', 'PUT', 'PATCH'].includes(metodo)
  const opcoes = {
    method: metodo,
    ...(enviaJson
      ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dados),
        }
      : {}),
    ...(signal ? { signal } : {}),
  }

  let response

  try {
    response = await fetch(`${apiUrl}${caminho}`, opcoes)
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }

    if (error instanceof TypeError) {
      throw new ErroApi(
        0,
        `Não foi possível conectar à API em ${apiUrl}. Ela está rodando?`,
      )
    }

    throw error
  }

  const resposta = await lerResposta(response)

  if (!response.ok) {
    throw new ErroApi(response.status, mensagemDaApi(resposta, response.status))
  }

  return resposta
}

export function apiGet(caminho, { signal } = {}) {
  return requisitar(caminho, 'GET', undefined, signal)
}

export function apiPost(caminho, dados, { signal } = {}) {
  return requisitar(caminho, 'POST', dados, signal)
}

export function apiPut(caminho, dados, { signal } = {}) {
  return requisitar(caminho, 'PUT', dados, signal)
}

export function apiPatch(caminho, dados, { signal } = {}) {
  return requisitar(caminho, 'PATCH', dados, signal)
}

export function apiDelete(caminho, { signal } = {}) {
  return requisitar(caminho, 'DELETE', undefined, signal)
}
