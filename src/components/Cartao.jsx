function Cartao({
  titulo,
  campos,
  onEditar,
  onExcluir,
  desabilitado = false,
  excluindo = false,
}) {
  return (
    <article className="cartao">
      <h4 className="cartao__titulo">{titulo}</h4>
      <dl className="cartao__campos">
        {campos.map((campo) => (
          <div className="cartao__campo" key={campo.rotulo}>
            <dt>{campo.rotulo}</dt>
            <dd>{campo.valor}</dd>
          </div>
        ))}
      </dl>
      {(onEditar || onExcluir) && (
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
        </div>
      )}
    </article>
  )
}

export default Cartao
