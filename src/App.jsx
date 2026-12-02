import { useState } from 'react'
import './App.css'
import Cabecalho, { abasRecursos } from './components/Cabecalho.jsx'

function App() {
  const [abaAtiva, setAbaAtiva] = useState('servicos')
  const recursoAtivo = abasRecursos.find((aba) => aba.id === abaAtiva)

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
                Novo registro
              </h3>
            </header>
            <div className="painel__estado" role="status">
              <p>
                O formulário de {recursoAtivo.singular} será exibido aqui.
              </p>
            </div>
          </section>

          <section className="painel" aria-labelledby="titulo-lista">
            <header className="painel__cabecalho">
              <p className="painel__rotulo">Registros</p>
              <h3 className="painel__titulo" id="titulo-lista">
                {recursoAtivo.titulo} cadastrados
              </h3>
            </header>
            <div className="painel__estado" role="status">
              <p>
                A lista de {recursoAtivo.titulo.toLowerCase()} será exibida
                aqui.
              </p>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}

export default App
