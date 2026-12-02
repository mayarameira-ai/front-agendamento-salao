function Lista({
  carregando,
  erro,
  itens,
  mensagemCarregando = 'Carregando...',
  mensagemVazia,
  onTentarNovamente,
  children,
}) {
  if (carregando) {
    return (
      <p className="lista-mensagem" role="status" aria-live="polite">
        {mensagemCarregando}
      </p>
    )
  }

  if (erro) {
    return (
      <div className="lista-erro" role="alert">
        <p>{erro}</p>
        <button onClick={onTentarNovamente} type="button">
          Tentar novamente
        </button>
      </div>
    )
  }

  if (itens.length === 0) {
    return (
      <p className="lista-mensagem" role="status">
        {mensagemVazia}
      </p>
    )
  }

  return children
}

export default Lista
