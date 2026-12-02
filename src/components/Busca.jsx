function Busca({ valor, onChange }) {
  return (
    <div className="busca">
      <label htmlFor="busca-registros">Buscar registros</label>
      <input
        id="busca-registros"
        onChange={(event) => onChange(event.target.value)}
        type="search"
        value={valor}
      />
    </div>
  )
}

export default Busca
