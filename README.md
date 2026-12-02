# Agenda do Salão

**Tema:** Agenda do Salão — aplicação que gerencia agendamentos de serviços em um salão de beleza e consome os recursos `/servicos`, `/profissionais`, `/clientes` e `/agendamentos` da API Express do PTAS3.

Este front-end está sendo desenvolvido para o trabalho prático de PTAC4 do IFMS. A interface será construída com React e Vite e se comunicará com a API por HTTP.

## API utilizada

O projeto consome a API Express própria: [api-agendamento-salao](https://github.com/Manuelly03/api-agendamento-salao).

- **Base URL:** `http://localhost:3000`
- O front-end permite substituir a Base URL pela variável `VITE_API_URL`.
- **Recursos:** `/servicos`, `/profissionais`, `/clientes` e `/agendamentos`
- A API habilita CORS para o front-end em `http://localhost:5173`.
- A API armazena os dados em memória; eles são apagados quando o servidor reinicia.

### Iniciar a API

Se ainda não tiver uma cópia local da API, clone o repositório. Em seguida, no terminal da pasta `api-agendamento-salao`, execute:

```bash
npm install
npm start
```

O servidor ficará disponível em `http://localhost:3000`.

> Inicie a API com `npm start`. Evite `npm run dev`: o script `predev` tenta iniciar Docker/MongoDB, que não é necessário para esta API.

## Iniciar o front-end

Com a API em execução, abra outro terminal na pasta deste projeto e rode:

```bash
npm install
npm run dev
```

Abra `http://localhost:5173` no navegador.
