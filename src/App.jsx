import { useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost, apiPut } from './api.js'
import './App.css'
import Cartao from './components/Cartao.jsx'
import Cabecalho, { abasRecursos } from './components/Cabecalho.jsx'
import Formulario from './components/Formulario.jsx'
import Lista from './components/Lista.jsx'
import { formatarDuracao, formatarPreco } from './utils/formatar.js'

const camposServico = [
  {
    nome: 'nome',
    rotulo: 'Nome do serviço',
    tipo: 'text',
    obrigatorio: true,
  },
  {
    nome: 'duracaoMinutos',
    rotulo: 'Duração (minutos)',
    tipo: 'number',
    obrigatorio: true,
    min: '1',
    step: '1',
  },
  {
    nome: 'preco',
    rotulo: 'Preço (R$)',
    tipo: 'number',
    obrigatorio: true,
    min: '0',
    step: '0.01',
  },
]

const servicoVazio = {
  nome: '',
  duracaoMinutos: '',
  preco: '',
}

function extrairLista(resposta, recurso) {
  const itens = Array.isArray(resposta) ? resposta : resposta?.data

  if (!Array.isArray(itens)) {
    throw new Error(`A API retornou uma lista inválida de ${recurso}.`)
  }

  return itens
}

function App() {
  const [abaAtiva, setAbaAtiva] = useState('servicos')
  const [servicos, setServicos] = useState([])
  const [profissionais, setProfissionais] = useState([])
  const [clientes, setClientes] = useState([])
  const [agendamentos, setAgendamentos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [novoServico, setNovoServico] = useState(servicoVazio)
  const [idEditando, setIdEditando] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [erroCadastro, setErroCadastro] = useState('')
  const [sucessoCadastro, setSucessoCadastro] = useState('')
  const [erroAcao, setErroAcao] = useState('')
  const [sucessoAcao, setSucessoAcao] = useState('')
  const [excluindoId, setExcluindoId] = useState(null)
  const recursoAtivo = abasRecursos.find((aba) => aba.id === abaAtiva)

  useEffect(() => {
    const controller = new AbortController()

    async function carregarRecursos() {
      setCarregando(true)
      setErro('')

      try {
        const [
          respostaServicos,
          respostaProfissionais,
          respostaClientes,
          respostaAgendamentos,
        ] = await Promise.all([
          apiGet('/servicos', { signal: controller.signal }),
          apiGet('/profissionais', { signal: controller.signal }),
          apiGet('/clientes', { signal: controller.signal }),
          apiGet('/agendamentos', { signal: controller.signal }),
        ])

        const listaServicos = extrairLista(respostaServicos, 'serviços')
        const listaProfissionais = extrairLista(
          respostaProfissionais,
          'profissionais',
        )
        const listaClientes = extrairLista(respostaClientes, 'clientes')
        const listaAgendamentos = extrairLista(
          respostaAgendamentos,
          'agendamentos',
        )

        if (!controller.signal.aborted) {
          setServicos(listaServicos)
          setProfissionais(listaProfissionais)
          setClientes(listaClientes)
          setAgendamentos(listaAgendamentos)
        }
      } catch (erroCarregamento) {
        if (
          erroCarregamento?.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : 'Ocorreu um erro inesperado ao carregar os dados.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false)
        }
      }
    }

    carregarRecursos()

    return () => controller.abort()
  }, [tentativa])

  function iniciarEdicaoServico(servico) {
    setIdEditando(servico.id)
    setNovoServico({
      nome: servico.nome ?? '',
      duracaoMinutos: String(servico.duracaoMinutos ?? ''),
      preco: String(servico.preco ?? ''),
    })
    setErroCadastro('')
    setSucessoCadastro('')
    setErroAcao('')
    setSucessoAcao('')
  }

  function cancelarEdicaoServico() {
    setIdEditando(null)
    setNovoServico({ ...servicoVazio })
    setErroCadastro('')
    setSucessoCadastro('')
  }

  async function salvarServico(event) {
    event.preventDefault()
    setErroCadastro('')
    setSucessoCadastro('')
    setErroAcao('')
    setSucessoAcao('')
    setEnviando(true)

    try {
      const dadosServico = {
        nome: novoServico.nome.trim(),
        duracaoMinutos: Number(novoServico.duracaoMinutos),
        preco: Number(novoServico.preco),
      }

      if (idEditando === null) {
        const criado = await apiPost('/servicos', dadosServico)
        setServicos((itensAtuais) => [...itensAtuais, criado])
        setSucessoCadastro('Serviço cadastrado com sucesso.')
      } else {
        const atualizado = await apiPut(
          `/servicos/${idEditando}`,
          dadosServico,
        )
        setServicos((itensAtuais) =>
          itensAtuais.map((servico) =>
            servico.id === atualizado.id ? atualizado : servico,
          ),
        )
        setSucessoCadastro('Serviço atualizado com sucesso.')
      }

      setNovoServico({ ...servicoVazio })
      setIdEditando(null)
    } catch (erroAoSalvar) {
      setErroCadastro(
        erroAoSalvar instanceof Error
          ? erroAoSalvar.message
          : 'Não foi possível salvar o serviço.',
      )
    } finally {
      setEnviando(false)
    }
  }

  async function excluirServico(servico) {
    if (!window.confirm(`Deseja excluir o serviço "${servico.nome}"?`)) {
      return
    }

    setErroAcao('')
    setSucessoAcao('')
    setExcluindoId(servico.id)

    try {
      await apiDelete(`/servicos/${servico.id}`)
      setServicos((itensAtuais) =>
        itensAtuais.filter((item) => item.id !== servico.id),
      )
      setSucessoAcao('Serviço excluído com sucesso.')
    } catch (erroExclusao) {
      setErroAcao(
        erroExclusao instanceof Error
          ? erroExclusao.message
          : 'Não foi possível excluir o serviço.',
      )
    } finally {
      setExcluindoId(null)
    }
  }

  return (
    <>
      <Cabecalho abaAtiva={abaAtiva} onSelecionarAba={setAbaAtiva} />
      <main className="conteudo">
        <section className="introducao" aria-labelledby="titulo-recurso">
          <p className="introducao__rotulo">Painel de gestão</p>
          <h2 className="introducao__titulo" id="titulo-recurso">
            {recursoAtivo.titulo}
          </h2>
          <p className="introducao__descricao">{recursoAtivo.descricao}</p>
        </section>

        <div className="grade-paineis">
          <section className="painel" aria-labelledby="titulo-formulario">
            <header className="painel__cabecalho">
              <p className="painel__rotulo">Cadastro</p>
              <h3 className="painel__titulo" id="titulo-formulario">
                {idEditando === null ? 'Novo registro' : 'Editar serviço'}
              </h3>
            </header>
            {abaAtiva === 'servicos' ? (
              <Formulario
                ariaLabel={
                  idEditando === null
                    ? 'Cadastro de serviço'
                    : 'Edição de serviço'
                }
                campos={camposServico}
                desabilitado={carregando}
                enviando={enviando}
                erro={erroCadastro}
                mensagemSucesso={sucessoCadastro}
                onChange={(campo, valor) => {
                  setNovoServico((valoresAtuais) => ({
                    ...valoresAtuais,
                    [campo]: valor,
                  }))
                  setErroCadastro('')
                  setSucessoCadastro('')
                }}
                onCancelarEdicao={cancelarEdicaoServico}
                onSubmit={salvarServico}
                modoEdicao={idEditando !== null}
                textoBotao={
                  idEditando === null
                    ? 'Cadastrar serviço'
                    : 'Salvar alterações'
                }
                valores={novoServico}
              />
            ) : (
              <div className="painel__estado" role="status">
                <p>O formulário de {recursoAtivo.singular} será exibido aqui.</p>
              </div>
            )}
          </section>

          <section className="painel" aria-labelledby="titulo-lista">
            <header className="painel__cabecalho">
              <p className="painel__rotulo">Registros</p>
              <h3 className="painel__titulo" id="titulo-lista">
                {recursoAtivo.titulo} cadastrados
              </h3>
            </header>
            {abaAtiva === 'servicos' ? (
              <>
                {erroAcao && (
                  <p className="acao-mensagem acao-erro" role="alert">
                    {erroAcao}
                  </p>
                )}
                {sucessoAcao && (
                  <p className="acao-mensagem acao-sucesso" role="status">
                    {sucessoAcao}
                  </p>
                )}
                <Lista
                  carregando={carregando}
                  erro={erro}
                  itens={servicos}
                  mensagemVazia="Nenhum serviço cadastrado ainda."
                  onTentarNovamente={() => setTentativa((valor) => valor + 1)}
                >
                  <div className="lista-cartoes">
                    {servicos.map((servico) => (
                      <Cartao
                        campos={[
                          {
                            rotulo: 'Duração',
                            valor: formatarDuracao(servico.duracaoMinutos),
                          },
                          {
                            rotulo: 'Preço',
                            valor: formatarPreco(servico.preco),
                          },
                        ]}
                        desabilitado={
                          enviando || excluindoId !== null
                        }
                        excluindo={excluindoId === servico.id}
                        key={servico.id}
                        onEditar={() => iniciarEdicaoServico(servico)}
                        onExcluir={() => excluirServico(servico)}
                        titulo={servico.nome}
                      />
                    ))}
                  </div>
                </Lista>
              </>
            ) : (
              <div className="painel__estado" role="status">
                <p>
                  A lista de {recursoAtivo.titulo.toLowerCase()} será exibida
                  aqui.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  )
}

export default App
