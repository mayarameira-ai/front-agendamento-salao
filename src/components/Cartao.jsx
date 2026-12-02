function Cartao({
  titulo,
  campos,
  onEditar,
  onExcluir,
  desabilitado = false,
  excluindo = false,
  selo,
  acoesExtras = [],
}) {
  return (
    <article className="cartao">
      <h4 className="cartao__titulo">{titulo}</h4>
      {selo && <span className="cartao__selo">{selo}</span>}
      <dl className="cartao__campos">
        {campos.map((campo) => (
          <div className="cartao__campo" key={campo.rotulo}>
            <dt>{campo.rotulo}</dt>
            <dd>{campo.valor}</dd>
          </div>
        ))}
      </dl>
      {(onEditar || onExcluir || acoesExtras.length > 0) && (
        <div className="cartao__acoes">
          {onEditar && (
            <button
              className="cartao__botao"
              disabled={desabilitado}
              onClick={onEditar}
              type="button"
            >
              Editar
            </button>
          )}
          {onExcluir && (
            <button
              className="cartao__botao"
              disabled={desabilitado}
              onClick={onExcluir}
              type="button"
            >
              {excluindo ? 'Excluindo...' : 'Excluir'}
            </button>
          )}
          {acoesExtras.map((acao) => (
            <button
              className="cartao__botao"
              disabled={desabilitado || acao.desabilitado}
              key={acao.rotulo}
              onClick={acao.onClick}
              type="button"
            >
              {acao.carregando ? `${acao.rotulo}...` : acao.rotulo}
            </button>
          ))}
        </div>
      )}
    </article>
  )
}

export default Cartao
