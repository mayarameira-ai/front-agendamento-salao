function Formulario({
  ariaLabel,
  campos,
  desabilitado = false,
  enviando = false,
  erro = '',
  errosPorCampo = {},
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
      noValidate
      onSubmit={onSubmit}
    >
      <fieldset disabled={desabilitado || enviando}>
        <legend className="visualmente-oculto">{ariaLabel}</legend>
        {campos.map((campo) => (
          <div className="formulario__campo" key={campo.nome}>
            <label htmlFor={`campo-${campo.nome}`}>{campo.rotulo}</label>
            {campo.tipo === 'select' ? (
              <select
                aria-describedby={
                  errosPorCampo[campo.nome]
                    ? `campo-${campo.nome}-erro`
                    : undefined
                }
                aria-invalid={Boolean(errosPorCampo[campo.nome])}
                id={`campo-${campo.nome}`}
                name={campo.nome}
                onChange={(event) => onChange(campo.nome, event.target.value)}
                required={campo.obrigatorio}
                value={valores[campo.nome] ?? ''}
              >
                <option value="">{campo.placeholder ?? 'Selecione...'}</option>
                {(campo.opcoes ?? []).map((opcao) => (
                  <option key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </option>
                ))}
              </select>
            ) : (
              <input
                aria-describedby={
                  errosPorCampo[campo.nome]
                    ? `campo-${campo.nome}-erro`
                    : undefined
                }
                aria-invalid={Boolean(errosPorCampo[campo.nome])}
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
            )}
            {errosPorCampo[campo.nome] && (
              <p
                className="formulario__erro-campo"
                id={`campo-${campo.nome}-erro`}
                role="alert"
              >
                {errosPorCampo[campo.nome]}
              </p>
            )}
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