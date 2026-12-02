import {
  formatarDataHora,
  formatarDuracao,
  formatarPreco,
  isoParaInputLocal,
  paraIsoComOffset,
} from './utils/formatar.js'
import {
  validarAgendamento,
  validarCliente,
  validarProfissional,
  validarServico,
} from './utils/validacao.js'

const opcoesDeId = (itens, rotulo) =>
  itens.map((item) => ({
    valor: String(item.id),
    rotulo: item[rotulo],
  }))

export const recursos = {
  servicos: {
    id: 'servicos',
    rota: '/servicos',
    titulo: 'Serviços',
    singular: 'serviço',
    campos: [
      {
        nome: 'nome',
        rotulo: 'Nome do serviço',
        tipo: 'text',
        obrigatorio: true,
      },
      {
        nome: 'duracaoMinutos',
        rotulo: 'Duração (minutos)',
        tipo: 'number',
        obrigatorio: true,
        min: '1',
        step: '1',
      },
      {
        nome: 'preco',
        rotulo: 'Preço (R$)',
        tipo: 'number',
        obrigatorio: true,
        min: '0',
        step: '0.01',
      },
    ],
    camposBusca: ['nome'],
    validar: validarServico,
    valoresIniciais: () => ({ nome: '', duracaoMinutos: '', preco: '' }),
    paraFormulario: (item) => ({
      nome: item.nome ?? '',
      duracaoMinutos: String(item.duracaoMinutos ?? ''),
      preco: String(item.preco ?? ''),
    }),
    payload: (valores) => ({
      nome: valores.nome.trim(),
      duracaoMinutos: Number(valores.duracaoMinutos),
      preco: Number(valores.preco),
    }),
    paraCartao: (servico) => ({
      titulo: servico.nome,
      campos: [
        {
          rotulo: 'Duração',
          valor: formatarDuracao(servico.duracaoMinutos),
        },
        { rotulo: 'Preço', valor: formatarPreco(servico.preco) },
      ],
    }),
    mensagemCadastro: 'Serviço cadastrado com sucesso.',
    mensagemAtualizacao: 'Serviço atualizado com sucesso.',
    mensagemExclusao: 'Serviço excluído com sucesso.',
    confirmarExclusao: (servico) =>
      `Deseja excluir o serviço "${servico.nome}"?`,
    mensagemVazia: 'Nenhum serviço cadastrado ainda.',
    mensagemCarregando: 'Carregando serviços...',
  },
  clientes: {
    id: 'clientes',
    rota: '/clientes',
    titulo: 'Clientes',
    singular: 'cliente',
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
      {
        nome: 'telefone',
        rotulo: 'Telefone',
        tipo: 'tel',
        obrigatorio: true,
      },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true },
    ],
    camposBusca: ['nome', 'telefone', 'email'],
    validar: validarCliente,
    valoresIniciais: () => ({ nome: '', telefone: '', email: '' }),
    paraFormulario: (cliente) => ({
      nome: cliente.nome ?? '',
      telefone: cliente.telefone ?? '',
      email: cliente.email ?? '',
    }),
    payload: (valores) => ({
      nome: valores.nome.trim(),
      telefone: valores.telefone.trim(),
      email: valores.email.trim(),
    }),
    paraCartao: (cliente) => ({
      titulo: cliente.nome,
      campos: [
        { rotulo: 'Telefone', valor: cliente.telefone },
        { rotulo: 'E-mail', valor: cliente.email },
      ],
    }),
    mensagemCadastro: 'Cliente cadastrado com sucesso.',
    mensagemAtualizacao: 'Cliente atualizado com sucesso.',
    mensagemExclusao: 'Cliente excluído com sucesso.',
    confirmarExclusao: (cliente) =>
      `Deseja excluir o cliente "${cliente.nome}"?`,
    mensagemVazia: 'Nenhum cliente cadastrado ainda.',
    mensagemCarregando: 'Carregando clientes...',
  },
  profissionais: {
    id: 'profissionais',
    rota: '/profissionais',
    titulo: 'Profissionais',
    singular: 'profissional',
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true },
      {
        nome: 'especialidade',
        rotulo: 'Especialidade',
        tipo: 'text',
        obrigatorio: true,
      },
    ],
    camposBusca: ['nome', 'especialidade'],
    validar: validarProfissional,
    valoresIniciais: () => ({ nome: '', especialidade: '' }),
    paraFormulario: (profissional) => ({
      nome: profissional.nome ?? '',
      especialidade: profissional.especialidade ?? '',
    }),
    payload: (valores) => ({
      nome: valores.nome.trim(),
      especialidade: valores.especialidade.trim(),
    }),
    paraCartao: (profissional) => ({
      titulo: profissional.nome,
      campos: [
        { rotulo: 'Especialidade', valor: profissional.especialidade },
      ],
    }),
    mensagemCadastro: 'Profissional cadastrado com sucesso.',
    mensagemAtualizacao: 'Profissional atualizado com sucesso.',
    mensagemExclusao: 'Profissional excluído com sucesso.',
    confirmarExclusao: (profissional) =>
      `Deseja excluir o profissional "${profissional.nome}"?`,
    mensagemVazia: 'Nenhum profissional cadastrado ainda.',
    mensagemCarregando: 'Carregando profissionais...',
  },
  agendamentos: {
    id: 'agendamentos',
    rota: '/agendamentos',
    titulo: 'Agendamentos',
    singular: 'agendamento',
    campos: [
      {
        nome: 'clienteId',
        rotulo: 'Cliente',
        tipo: 'select',
        obrigatorio: true,
        opcoes: ({ clientes = [] }) => opcoesDeId(clientes, 'nome'),
      },
      {
        nome: 'profissionalId',
        rotulo: 'Profissional',
        tipo: 'select',
        obrigatorio: true,
        opcoes: ({ profissionais = [] }) =>
          opcoesDeId(profissionais, 'nome'),
      },
      {
        nome: 'servicoId',
        rotulo: 'Serviço',
        tipo: 'select',
        obrigatorio: true,
        opcoes: ({ servicos = [] }) => opcoesDeId(servicos, 'nome'),
      },
      {
        nome: 'inicio',
        rotulo: 'Data e horário',
        tipo: 'datetime-local',
        obrigatorio: true,
      },
    ],
    camposBusca: ['clienteId', 'profissionalId', 'servicoId'],
    validar: validarAgendamento,
    valoresIniciais: () => ({
      clienteId: '',
      profissionalId: '',
      servicoId: '',
      inicio: '',
    }),
    paraFormulario: (agendamento) => ({
      clienteId: String(agendamento.clienteId ?? ''),
      profissionalId: String(agendamento.profissionalId ?? ''),
      servicoId: String(agendamento.servicoId ?? ''),
      inicio: isoParaInputLocal(agendamento.inicio),
    }),
    payload: (valores, { itemEditado } = {}) => ({
      clienteId: Number(valores.clienteId),
      profissionalId: Number(valores.profissionalId),
      servicoId: Number(valores.servicoId),
      inicio: paraIsoComOffset(valores.inicio),
      status: itemEditado?.status ?? 'agendado',
    }),
    paraCartao: (agendamento, contexto = {}) => {
      const cliente = contexto.clientes?.find(
        (item) => String(item.id) === String(agendamento.clienteId),
      )
      const profissional = contexto.profissionais?.find(
        (item) => String(item.id) === String(agendamento.profissionalId),
      )
      const servico = contexto.servicos?.find(
        (item) => String(item.id) === String(agendamento.servicoId),
      )

      return {
        titulo: formatarDataHora(agendamento.inicio),
        selo: agendamento.status === 'cancelado' ? 'Cancelado' : 'Agendado',
        campos: [
          {
            rotulo: 'Cliente',
            valor: cliente?.nome ?? `Cliente removido (#${agendamento.clienteId})`,
          },
          {
            rotulo: 'Profissional',
            valor:
              profissional?.nome ??
              `Profissional removido (#${agendamento.profissionalId})`,
          },
          {
            rotulo: 'Serviço',
            valor: servico?.nome ?? `Serviço removido (#${agendamento.servicoId})`,
          },
        ],
      }
    },
    mensagemCadastro: 'Agendamento cadastrado com sucesso.',
    mensagemAtualizacao: 'Agendamento atualizado com sucesso.',
    mensagemExclusao: 'Agendamento excluído com sucesso.',
    confirmarExclusao: (agendamento) =>
      `Deseja excluir o agendamento "${agendamento.id}"?`,
    mensagemVazia: 'Nenhum agendamento cadastrado ainda.',
    mensagemCarregando: 'Carregando agendamentos...',
  },
}
