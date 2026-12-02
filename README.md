# Agenda do Salão

Agenda do Salão é uma aplicação React para cadastrar e gerenciar serviços, profissionais, clientes e agendamentos de um salão de beleza.

Trabalho prático de PTAC4 do IFMS. O cliente usa React 18, Vite, JavaScript e CSS puro, e consome a API Express do PTAS3.

## Opção A — API própria

Este front-end usa a [API de Agendamento para Salão de Beleza](https://github.com/Manuelly03/api-agendamento-salao), mantida no repositório do PTAS3.

Com os dois repositórios lado a lado, inicie a API em um terminal:

```bash
cd ../api-agendamento-salao
npm install
npm start
```

A API ficará disponível em `http://localhost:3000`. Ela permite CORS para `http://localhost:5173`, mantém os dados em memória e os perde ao reiniciar o servidor.

### Base URL

O front-end usa `http://localhost:3000` por padrão. Para apontar para outra instância, defina `VITE_API_URL` antes de iniciar ou compilar o Vite, por exemplo, em `.env.local`:

```env
VITE_API_URL=http://localhost:3000
```

A API não usa o prefixo `/api/v1` nem o envelope `{ "data": ..., "meta": ... }`. As listas são retornadas como arrays puros; o front também aceita listas envelopadas em `{ "data": [...] }`. Os erros da API podem conter a chave `mensagem` ou `message`.

## Rotas

| Recurso | GET (lista e item) | POST | PUT | DELETE | PATCH |
|---|---|---|---|---|---|
| Serviços | `/servicos`, `/servicos/:id` | `/servicos` | `/servicos/:id` | `/servicos/:id` | — |
| Profissionais | `/profissionais`, `/profissionais/:id` | `/profissionais` | `/profissionais/:id` | `/profissionais/:id` | — |
| Clientes | `/clientes`, `/clientes/:id` | `/clientes` | `/clientes/:id` | `/clientes/:id` | — |
| Agendamentos | `/agendamentos`, `/agendamentos/:id` | `/agendamentos` | `/agendamentos/:id` | `/agendamentos/:id` | `/agendamentos/:id/cancelar` |

O cancelamento é permitido pela API somente com pelo menos duas horas de antecedência. A API pode responder `400` com uma mensagem quando essa regra não for atendida.

## Campos

Os campos abaixo são os enviados pelo formulário do front-end; os campos marcados como obrigatórios são validados no cliente antes do envio.

| Recurso | Campo | Tipo | Obrigatório |
|---|---|---|---|
| Serviço | `nome` | string | Sim |
| Serviço | `duracaoMinutos` | number | Sim |
| Serviço | `preco` | number | Sim |
| Profissional | `nome` | string | Sim |
| Profissional | `especialidade` | string | Sim |
| Cliente | `nome` | string | Sim |
| Cliente | `telefone` | string | Sim |
| Cliente | `email` | string | Sim |
| Agendamento | `clienteId` | number | Sim |
| Agendamento | `profissionalId` | number | Sim |
| Agendamento | `servicoId` | number | Sim |
| Agendamento | `inicio` | string (data/hora ISO 8601 com offset) | Sim |
| Agendamento | `status` | string | Não — a API define `agendado` na criação |

## Como executar

Na pasta do front-end, instale as dependências, inicie o Vite e abra `http://localhost:5173`:

```bash
npm install
npm run dev
```

Execute os testes automatizados e a compilação de produção com:

```bash
npm test
npm run build
```

## Estrutura de pastas

```text
src/
├── components/   # Cabeçalho, formulários, busca, cartões e páginas de recurso
├── utils/        # Formatação, validação e busca local
├── api.js        # Chamadas HTTP e tratamento de respostas da API
├── recursos.js   # Campos, rotas e transformações por recurso
├── App.jsx       # Abas e estado das quatro listas
└── main.jsx      # Inicialização React
```

## NoSQL vs SQL (RF10)

No MongoDB, cada registro é armazenado como um documento BSON, com campos que podem formar uma estrutura flexível; uma coleção agrupa documentos relacionados e tem um papel semelhante ao de uma tabela em um banco relacional. O identificador padrão de um documento MongoDB é `_id`, normalmente um `ObjectId` representado por 24 caracteres hexadecimais; isso não é o mesmo que o campo `id` numérico usado em exemplos SQL ou no JSONPlaceholder. Honestamente, a API deste projeto não usa MongoDB nem SQL: ela guarda os registros em arrays na memória do processo e gera `id` numérico sequencial; em uma futura persistência em MongoDB, os documentos teriam `_id`.

Para registrar uma resposta HTTP real, foi executado este POST usando os dados de exemplo já documentados pela API:

```bash
curl -i -X POST http://localhost:3000/clientes \
  -H "Content-Type: application/json" \
  -d '{"nome":"Maria Silva","telefone":"67999999999","email":"maria@email.com"}'
```

Resposta observada em 02/12/2026:

```http
HTTP/1.1 201 Created
```

```json
{"id":1,"nome":"Maria Silva","telefone":"67999999999","email":"maria@email.com"}
```

TODO: adicionar screenshots
