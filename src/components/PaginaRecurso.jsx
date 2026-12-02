import { useState } from 'react'
import { apiDelete, apiPatch, apiPost, apiPut } from '../api.js'
import { filtrarAgendamentos, filtrarPorTermo } from '../utils/busca.js'
import Busca from './Busca.jsx'
import Cartao from './Cartao.jsx'
import Formulario from './Formulario.jsx'
import Lista from './Lista.jsx'

function PaginaRecurso({
  recurso,
  itens,
  setItens,
  carregando,
  erro,
  onTentarNovamente,
  contexto = {},
}) {
  const [valores, setValores] = useState(() => recurso.valoresIniciais())
  const [idEditando, setIdEditando] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [erroFormulario, setErroFormulario] = useState('')
  const [errosPorCampo, setErrosPorCampo] = useState({})
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroAcao, setErroAcao] = useState('')
  const [sucessoAcao, setSucessoAcao] = useState('')
  const [excluindoId, setExcluindoId] = useState(null)
  const [cancelandoId, setCancelandoId] = useState(null)
  const [termoBusca, setTermoBusca] = useState('')

  function iniciarEdicao(item) {
    setIdEditando(item.id)
    setValores(recurso.paraFormulario(item))
    setErroFormulario('')
    setErrosPorCampo({})
    setMensagemSucesso('')
    setErroAcao('')
    setSucessoAcao('')
  }

  function cancelarEdicao() {
    setIdEditando(null)
    setValores(recurso.valoresIniciais())
    setErroFormulario('')
    setErrosPorCampo({})
    setMensagemSucesso('')
  }

  async function salvar(event) {
    event.preventDefault()
    setErroFormulario('')
    setErrosPorCampo({})
    setMensagemSucesso('')
    setErroAcao('')
    setSucessoAcao('')
    const erros = recurso.validar(valores)

    if (Object.keys(erros).length > 0) {
      setErrosPorCampo(erros)
      return
    }

    setEnviando(true)

    try {
      const itemEditado =
        idEditando === null
          ? null
          : itens.find((item) => item.id === idEditando)
      const dados = recurso.payload(valores, { contexto, itemEditado })

      if (idEditando === null) {
        const criado = await apiPost(recurso.rota, dados)
        setItens((itensAtuais) => [...itensAtuais, criado])
        setMensagemSucesso(recurso.mensagemCadastro)
      } else {
        const atualizado = await apiPut(
          `${recurso.rota}/${idEditando}`,
          dados,
        )
        setItens((itensAtuais) =>
          itensAtuais.map((item) =>
            item.id === idEditando
              ? { ...atualizado, id: idEditando }
              : item,
          ),
        )
        setMensagemSucesso(recurso.mensagemAtualizacao)
      }

      setValores(recurso.valoresIniciais())
      setIdEditando(null)
    } catch (erroAoSalvar) {
      setErroFormulario(
        erroAoSalvar instanceof Error
          ? erroAoSalvar.message
          : `Não foi possível salvar ${recurso.singular}.`,
      )
    } finally {
      setEnviando(false)
    }
  }

  async function excluir(item) {
    if (!window.confirm(recurso.confirmarExclusao(item))) {
      return
    }

    async function cancelar(item) {
      setErroAcao('')
      setSucessoAcao('')
      setCancelandoId(item.id)

      try {
        const atualizado = await apiPatch(
          `${recurso.rota}/${item.id}/cancelar`,
          {},
        )
        setItens((itensAtuais) =>
          itensAtuais.map((itemAtual) =>
            itemAtual.id === item.id ? atualizado : itemAtual,
          ),
        )
        setSucessoAcao('Agendamento cancelado com sucesso.')
      } catch (erroCancelamento) {
        setErroAcao(
          erroCancelamento instanceof Error
            ? erroCancelamento.message
            : 'Não foi possível cancelar o agendamento.',
        )
      } finally {
        setCancelandoId(null)
      }
    }

    setErroAcao('')
    setSucessoAcao('')
    setExcluindoId(item.id)

    try {
      await apiDelete(`${recurso.rota}/${item.id}`)
      setItens((itensAtuais) =>
        itensAtuais.filter((itemAtual) => itemAtual.id !== item.id),
      )
      setSucessoAcao(recurso.mensagemExclusao)
    } catch (erroExclusao) {
      setErroAcao(
        erroExclusao instanceof Error
          ? erroExclusao.message
          : `Não foi possível excluir ${recurso.singular}.`,
      )
    } finally {
      setExcluindoId(null)
    }
  }

  const campos = recurso.campos.map((campo) => ({
    ...campo,
    opcoes:
      typeof campo.opcoes === 'function'
        ? campo.opcoes(contexto)
        : campo.opcoes,
  }))
  const itensFiltrados =
    recurso.id === 'agendamentos'
      ? filtrarAgendamentos(itens, termoBusca, contexto)
      : filtrarPorTermo(itens, termoBusca, recurso.camposBusca)

  return (
    <div className="grade-paineis">
      <section className="painel" aria-labelledby="titulo-formulario">
        <header className="painel__cabecalho">
          <p className="painel__rotulo">Cadastro</p>
          <h3 className="painel__titulo" id="titulo-formulario">
            {idEditando === null ? 'Novo registro' : `Editar ${recurso.singular}`}
          </h3>
        </header>
        {recurso.id === 'agendamentos' &&
          ['clientes', 'profissionais', 'servicos'].some(
            (nome) => (contexto[nome] ?? []).length === 0,
          ) && (
            <p className="painel__estado" role="status">
              Cadastre clientes, profissionais e serviços antes de criar um
              agendamento.
            </p>
          )}
        <Formulario
          ariaLabel={
            idEditando === null
              ? `Cadastro de ${recurso.singular}`
              : `Edição de ${recurso.singular}`
          }
          campos={campos}
          desabilitado={carregando}
          enviando={enviando}
          erro={erroFormulario}
          errosPorCampo={errosPorCampo}
          mensagemSucesso={mensagemSucesso}
          modoEdicao={idEditando !== null}
          onChange={(campo, valor) => {
            setValores((valoresAtuais) => ({
              ...valoresAtuais,
              [campo]: valor,
            }))
            setErrosPorCampo((errosAtuais) => {
              const demaisErros = { ...errosAtuais }
              delete demaisErros[campo]
              return demaisErros
            })
            setErroFormulario('')
            setMensagemSucesso('')
          }}
          onCancelarEdicao={cancelarEdicao}
          onSubmit={salvar}
          textoBotao={
            idEditando === null
              ? `Cadastrar ${recurso.singular}`
              : 'Salvar alterações'
          }
          valores={valores}
        />
      </section>

      <section className="painel" aria-labelledby="titulo-lista">
        <header className="painel__cabecalho">
          <p className="painel__rotulo">Registros</p>
          <h3 className="painel__titulo" id="titulo-lista">
            {recurso.titulo} cadastrados
          </h3>
        </header>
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
        <Busca valor={termoBusca} onChange={setTermoBusca} />
        {!carregando &&
          !erro &&
          itens.length > 0 &&
          itensFiltrados.length === 0 && (
            <p className="lista-mensagem" role="status">
              Nenhum resultado para «{termoBusca.trim()}»
            </p>
          )}
        <Lista
          carregando={carregando}
          erro={erro}
          itens={itens}
          mensagemCarregando={recurso.mensagemCarregando}
          mensagemVazia={recurso.mensagemVazia}
          onTentarNovamente={onTentarNovamente}
        >
          <div className="lista-cartoes">
            {itensFiltrados.map((item) => {
              const cartao = recurso.paraCartao(item, contexto)
              const acoesExtras =
                recurso.id === 'agendamentos' && item.status === 'agendado'
                  ? [
                      {
                        rotulo: 'Cancelar',
                        onClick: () => cancelar(item),
                        carregando: cancelandoId === item.id,
                      },
                    ]
                  : cartao.acoesExtras

              return (
                <Cartao
                  acoesExtras={acoesExtras}
                  campos={cartao.campos}
                  desabilitado={
                    enviando ||
                    excluindoId !== null ||
                    cancelandoId !== null
                  }
                  excluindo={excluindoId === item.id}
                  key={item.id}
                  onEditar={() => iniciarEdicao(item)}
                  onExcluir={() => excluir(item)}
                  selo={cartao.selo}
                  titulo={cartao.titulo}
                />
              )
            })}
          </div>
        </Lista>
      </section>
    </div>
  )
}

export default PaginaRecurso
