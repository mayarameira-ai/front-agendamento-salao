function Formulario({
  ariaLabel,
  campos,
  desabilitado = false,
  enviando = false,
  erro = '',
  mensagemSucesso = '',
  modoEdicao = false,
  onChange,
  onCancelarEdicao,
  onSubmit,
  textoBotao,
  valores,
}) {
  return (
    <form
      aria-label={ariaLabel}
      className="formulario"
      onSubmit={onSubmit}
    >
      <fieldset disabled={desabilitado || enviando}>
        <legend className="visualmente-oculto">{ariaLabel}</legend>
        {campos.map((campo) => (
          <div className="formulario__campo" key={campo.nome}>
            <label htmlFor={`campo-${campo.nome}`}>{campo.rotulo}</label>
            <input
              id={`campo-${campo.nome}`}
              max={campo.max}
              min={campo.min}
              name={campo.nome}
              onChange={(event) => onChange(campo.nome, event.target.value)}
              required={campo.obrigatorio}
              step={campo.step}
              type={campo.tipo}
              value={valores[campo.nome] ?? ''}
            />
          </div>
        ))}
      </fieldset>

      {erro && (
        <p className="formulario__erro" role="alert">
          {erro}
        </p>
      )}

      {mensagemSucesso && (
        <p className="formulario__sucesso" role="status">
          {mensagemSucesso}
        </p>
      )}

      <div className="formulario__acoes">
        <button
          className="formulario__botao"
          disabled={desabilitado || enviando}
          type="submit"
        >
          {enviando ? 'Salvando...' : textoBotao}
        </button>
        {modoEdicao && (
          <button
            className="formulario__botao formulario__botao--secundario"
            disabled={desabilitado || enviando}
            onClick={onCancelarEdicao}
            type="button"
          >
            Cancelar edição
          </button>
        )}
      </div>
    </form>
  )
}

export default Formulario
