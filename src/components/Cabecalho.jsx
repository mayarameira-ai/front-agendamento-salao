export const abasRecursos = [
  {
    id: 'servicos',
    rotulo: 'Serviços',
    titulo: 'Serviços',
    singular: 'serviço',
    descricao: 'Cadastre e consulte os serviços oferecidos pelo salão.',
  },
  {
    id: 'profissionais',
    rotulo: 'Profissionais',
    titulo: 'Profissionais',
    singular: 'profissional',
    descricao: 'Organize a equipe e as especialidades do salão.',
  },
  {
    id: 'clientes',
    rotulo: 'Clientes',
    titulo: 'Clientes',
    singular: 'cliente',
    descricao: 'Mantenha os dados de contato dos clientes.',
  },
  {
    id: 'agendamentos',
    rotulo: 'Agendamentos',
    titulo: 'Agendamentos',
    singular: 'agendamento',
    descricao: 'Consulte e gerencie os horários marcados.',
  },
]

function Cabecalho({ abaAtiva, onSelecionarAba }) {
  return (
    <header className="cabecalho">
      <div className="cabecalho__conteudo">
        <div className="marca">
          <span className="marca__simbolo" aria-hidden="true">
            AS
          </span>
          <div>
            <h1 className="marca__titulo">Agenda do Salão</h1>
            <p className="marca__subtitulo">Gestão simples e organizada</p>
          </div>
        </div>

        <nav className="navegacao" aria-label="Seções da agenda">
          {abasRecursos.map((aba) => (
            <button
              aria-pressed={abaAtiva === aba.id}
              className="navegacao__aba"
              key={aba.id}
              onClick={() => onSelecionarAba(aba.id)}
              type="button"
            >
              {aba.rotulo}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default Cabecalho
