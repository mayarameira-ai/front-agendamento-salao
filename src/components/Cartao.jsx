function Cartao({ titulo, campos }) {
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
    </article>
  )
}

export default Cartao
