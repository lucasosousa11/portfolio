/* Configuração das demonstrações. Tudo aqui é fictício. */
(function (raiz) {
  const dinheiro = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const dia = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('pt-BR'); };

  const D = {};

  D.reembolso = {
    campos: [
      { id: 'vinculo', rotulo: 'Vínculo', opcoes: ['CLT', 'PJ'] },
      { id: 'km', rotulo: 'Rodou com carro próprio?', opcoes: ['Não', 'Sim, 120 km'] },
      { id: 'gestor', rotulo: 'Quem está pedindo', opcoes: ['Colaborador', 'Gestor com autoaprovação'] }
    ],
    enviar: 'Enviar pedido',
    pessoa: 'Ana Ribeiro',
    etapas: { pedido: 'Pedido', gestor: 'Validação do gestor', docs: 'Documentos pendentes', financeiro: 'Validação do financeiro', recusado: 'Recusado', pagamento: 'Aguardando pagamento', pago: 'Pago' },
    inicio: s => s.gestor === 'Colaborador'
      ? { caminho: ['gestor'], log: ['Identificou o gestor de Ana e atribuiu o pedido a ele', 'Somou os itens' + (s.km !== 'Não' ? ' e o valor dos quilômetros' : ''), 'Avisou Ana por e-mail que o pedido foi recebido'] }
      : { caminho: ['gestor', 'financeiro'], log: ['Reconheceu a autoaprovação e pulou a validação do gestor', 'Gerou a nota de débito para ' + s.vinculo, 'Avisou o financeiro'] },
    passos: {
      gestor: { quem: 'Gestor', texto: 'Confere os itens e os comprovantes enviados por Ana.', acoes: [
        { rotulo: 'Aprovar', para: 'financeiro', log: s => ['Gerou a nota de débito para ' + s.vinculo, 'Arquivou o documento na pasta do mês', 'Passou o pedido ao financeiro'] },
        { rotulo: 'Pedir documento', para: 'docs', log: () => ['Mudou o status para documentos pendentes', 'Abriu uma tarefa para Ana com o que falta'] },
        { rotulo: 'Recusar', para: 'recusado', log: () => ['Enviou a Ana um e-mail com o motivo'] }] },
      docs: { quem: 'Ana', texto: 'Recebeu a tarefa e precisa anexar o comprovante que faltou.', acoes: [
        { rotulo: 'Anexar comprovante', para: 'gestor', log: () => ['Atualizou o status', 'Devolveu o pedido ao gestor para nova validação'] }] },
      financeiro: { quem: 'Financeiro', texto: 'Confere se o pedido está em conformidade e marca a data do pagamento.', acoes: [
        { rotulo: 'Programar pagamento', para: 'pagamento', log: () => ['Atualizou a nota de débito com o valor final', 'Avisou Ana que o pagamento foi programado'] },
        { rotulo: 'Recusar', para: 'recusado', log: () => ['Enviou a Ana um e-mail com o motivo'] }] },
      pagamento: { quem: 'Financeiro', texto: 'O pagamento está programado. Falta confirmar.', acoes: [
        { rotulo: 'Confirmar pagamento', para: 'pago', log: () => ['Encerrou o pedido', 'Enviou a Ana o e-mail de pagamento realizado'] }] },
      pago: { fim: 'Ana recebeu, e o histórico ficou guardado no pedido.' },
      recusado: { fim: 'O pedido foi encerrado, e Ana sabe o motivo.' }
    },
    doc: s => {
      const km = s.km === 'Não' ? 0 : 120 * 1.1, itens = 86.4 + 142;
      const l = [['Credor', 'Ana Ribeiro (' + s.vinculo + ')'], ['Refeição em visita', dinheiro(86.4)], ['Estacionamento e pedágio', dinheiro(142)]];
      if (km) l.push(['120 km a R$ 1,10', dinheiro(km)]);
      l.push(['Total', dinheiro(itens + km)]);
      return { titulo: 'Nota de débito', depois: ['financeiro', 'pagamento', 'pago'], linhas: l };
    }
  };

  D.treinamentos = {
    campos: [
      { id: 'origem', rotulo: 'Como o pedido chega', opcoes: ['Reserva online', 'Pedido sem horário'] },
      { id: 'cadastro', rotulo: 'O cliente está no ERP?', opcoes: ['Sim', 'Não'] },
      { id: 'aviso', rotulo: 'Simular uma falha no aviso à equipe?', opcoes: ['Não', 'Sim'] }
    ],
    enviar: 'Pedir treinamento',
    pessoa: 'Loja Horizonte',
    partida: s => s.origem === 'Reserva online' ? 'reserva' : 'pedido',
    etapas: { reserva: 'Reserva online', pedido: 'Pedido sem horário', contato: 'Até três contatos', naoagendado: 'Não agendado', agendado: 'Agendado', confirmacao: 'Confirmação na véspera', reagendar: 'Reagendar', registro: 'Registro do treinamento', concluido: 'Concluído' },
    inicio: s => {
      const log = [s.cadastro === 'Sim' ? 'Encontrou a loja no ERP e completou o cadastro' : 'Não achou a loja no ERP e usou o nome e o telefone da reserva', 'Criou a solicitação'];
      log.push(s.aviso === 'Não' ? 'Avisou a equipe sobre o novo pedido' : 'O aviso à equipe falhou, mas o pedido não se perdeu');
      return { caminho: [s.origem === 'Reserva online' ? 'agendado' : 'contato'], log };
    },
    passos: {
      contato: { quem: 'Equipe de treinamento', texto: 'Liga para a loja para combinar uma data. Há até três tentativas.', acoes: [
        { rotulo: 'Combinar data', para: 'agendado', log: () => ['Moveu a solicitação para a agenda', 'Enviou o e-mail de treinamento agendado'] },
        { rotulo: 'Encerrar após três tentativas', para: 'naoagendado', log: () => ['Avisou o solicitante por e-mail'] }] },
      agendado: { quem: 'Treinador', texto: 'O treinamento está na agenda de Bruno, dia ' + dia(5) + ', às 14h.', acoes: [
        { rotulo: 'Avançar para a véspera', para: 'confirmacao', log: () => ['Calculou a data de confirmação', 'Registrou o agendamento na base de indicadores'] }] },
      confirmacao: { quem: 'Equipe de treinamento', texto: 'Confirma a presença com a loja um dia antes.', acoes: [
        { rotulo: 'Loja confirmou', para: 'registro', log: () => ['Registrou a confirmação na base de indicadores'] },
        { rotulo: 'Loja pediu outra data', para: 'reagendar', log: () => ['Pediu o motivo do reagendamento', 'Registrou a mudança na base de indicadores'] }] },
      reagendar: { quem: 'Equipe de treinamento', texto: 'Combina uma nova data com a loja.', acoes: [
        { rotulo: 'Marcar nova data', para: 'confirmacao', log: () => ['Atualizou a data', 'Recalculou o dia da confirmação'] }] },
      registro: { quem: 'Treinador', texto: 'Informa quem participou e anexa as fotos.', acoes: [
        { rotulo: 'Enviar lista com 8 pessoas', para: 'concluido', log: () => ['Criou os 8 participantes de uma vez, a partir da planilha', 'Vinculou todos à solicitação', 'Atualizou os indicadores'] }] },
      concluido: { fim: 'Oito pessoas treinadas, já somadas aos indicadores do mês.' },
      naoagendado: { fim: 'O pedido foi encerrado, com as três tentativas registradas.' }
    },
    doc: s => ({ titulo: 'Solicitação criada', depois: null, linhas: [['Cliente', 'Loja Horizonte'], ['Origem dos dados', s.cadastro === 'Sim' ? 'Cadastro do ERP' : 'Informados no pedido'], ['Tipo', 'Produto e atendimento'], ['Treinador', s.origem === 'Reserva online' ? 'Bruno Teles' : 'A definir no contato']] })
  };

  D.onboarding = {
    campos: [
      { id: 'area', rotulo: 'Área', opcoes: ['Administrativa', 'Comercial'] },
      { id: 'unidade', rotulo: 'Unidade', opcoes: ['Unidade A', 'Unidade B'] },
      { id: 'saldo', rotulo: 'Precisa de saldo para almoço?', opcoes: ['Não', 'Sim'] }
    ],
    enviar: 'Cadastrar novo colaborador',
    pessoa: 'Theo Valentim',
    etapas: { ficha: 'Ficha', acessos: 'Acessos', cadastros: 'Cadastros comerciais', dispositivos: 'Equipamentos', kit: 'Kit de boas-vindas', contrato: 'Contrato', integracao: 'Integração', d30: '30 dias', d60: '60 dias', d90: '90 dias', concluido: 'Efetivado', encerrado: 'Desligamento' },
    inicio: s => {
      const log = ['Abriu a tarefa da equipe de tecnologia', 'Avisou o RH para providenciar os benefícios'];
      if (s.area === 'Comercial') log.push('Avisou o supervisor sobre o dia de rota');
      if (s.saldo === 'Sim') log.push('Pediu ao financeiro o saldo para almoço');
      return { caminho: ['acessos'], log };
    },
    passos: {
      acessos: { quem: 'Tecnologia', texto: 'Cria o e-mail e os acessos de Theo.', acoes: [
        { rotulo: 'Concluir acessos', para: s => s.area === 'Comercial' ? 'cadastros' : 'dispositivos', log: () => ['Pediu a assinatura de e-mail', 'Enviou a Theo o link para definir a senha'] }] },
      cadastros: { quem: 'CRM', texto: 'Cadastra Theo nos sistemas de venda.', acoes: [{ rotulo: 'Concluir cadastros', para: 'dispositivos', log: () => ['Devolveu a ficha para a tecnologia'] }] },
      dispositivos: { quem: 'Tecnologia', texto: 'Configura o equipamento conforme a lista da área.', acoes: [{ rotulo: 'Entregar equipamento', para: 'kit', log: () => ['Registrou para quem o equipamento foi entregue'] }] },
      kit: { quem: 'Administrativo', texto: 'Separa o kit de boas-vindas.', acoes: [{ rotulo: 'Entregar kit', para: 'contrato', log: () => ['Passou a ficha ao departamento pessoal'] }] },
      contrato: { quem: 'Departamento pessoal', texto: 'Valida os documentos e o contrato.', acoes: [{ rotulo: 'Validar contrato', para: 'integracao', log: s => ['Incluiu Theo na base de colaboradores', 'Abriu a integração da ' + s.unidade] }] },
      integracao: { quem: 'RH', texto: 'Acompanha os treinamentos iniciais e as avaliações de conhecimento.', acoes: [{ rotulo: 'Concluir integração', para: 'd30', log: () => ['Calculou a data da avaliação de 30 dias'] }] },
      d30: { quem: 'Gestor', texto: 'Faz a primeira avaliação, em ' + dia(30) + '.', acoes: [{ rotulo: 'Registrar avaliação', para: 'd60', log: () => ['Calculou a data da avaliação de 60 dias'] }] },
      d60: { quem: 'Gestor', texto: 'Faz a segunda avaliação, em ' + dia(60) + '.', acoes: [{ rotulo: 'Registrar avaliação', para: 'd90', log: () => ['Calculou a data da avaliação de 90 dias'] }] },
      d90: { quem: 'Gestor', texto: 'Decide se Theo fica, em ' + dia(90) + '.', acoes: [
        { rotulo: 'Aprovar', para: 'concluido', log: () => ['Encerrou o onboarding'] },
        { rotulo: 'Não aprovar', para: 'encerrado', log: () => ['Abriu a tarefa de bloqueio dos acessos'] }] },
      concluido: { fim: 'Theo foi efetivado, com todas as etapas registradas em uma ficha só.' },
      encerrado: { fim: 'O desligamento começou, com o bloqueio dos acessos já pedido.' }
    },
    doc: s => ({ titulo: 'Agenda de avaliações', depois: null, linhas: [['Colaborador', 'Theo Valentim'], ['Área', s.area + ', ' + s.unidade], ['30 dias', dia(30)], ['60 dias', dia(60)], ['90 dias', dia(90)]] })
  };

  D.reversa = {
    campos: [
      { id: 'tipo', rotulo: 'Tipo de devolução', opcoes: ['Total', 'Parcial'] },
      { id: 'avaria', rotulo: 'Algum item chegou com avaria?', opcoes: ['Não', 'Sim'] }
    ],
    enviar: 'Pedir devolução',
    pessoa: 'Mercado Primavera',
    etapas: { pedido: 'Pedido de devolução', supervisor: 'Aprovação do supervisor', aprovado: 'Aprovado', coleta: 'Coleta solicitada', conferencia: 'Conferência', baixa: 'Baixa da nota', credito: 'Crédito gerado', reprovado: 'Reprovado' },
    inicio: () => ({ caminho: ['supervisor'], log: ['Buscou os dados da nota fiscal do pedido', 'Enviou a tarefa de aprovação ao supervisor', 'Avisou os envolvidos por e-mail'] }),
    passos: {
      supervisor: { quem: 'Supervisor', texto: 'Confere os dados da nota e decide se aceita a devolução.', acoes: [
        { rotulo: 'Aprovar devolução', para: 'aprovado', log: () => ['Moveu o pedido para aprovados', 'Avisou a logística por e-mail'] },
        { rotulo: 'Reprovar', para: 'reprovado', log: () => ['Moveu o pedido para reprovados'] }] },
      aprovado: { quem: 'Logística', texto: 'Solicita a coleta dos produtos no cliente.', acoes: [
        { rotulo: 'Solicitar coleta', para: 'coleta', log: () => ['Atualizou o status da coleta', 'Avisou os envolvidos por e-mail'] }] },
      coleta: { quem: 'Logística', texto: 'Acompanha a coleta até os produtos voltarem.', acoes: [
        { rotulo: 'Registrar chegada', para: 'conferencia', log: () => ['Avisou a equipe de conferência por e-mail'] }] },
      conferencia: { quem: 'Conferência', texto: 'Confere os itens que voltaram, anota as avarias e define o que será feito.', acoes: [
        { rotulo: 'Concluir conferência', para: 'baixa', log: s => [s.avaria === 'Sim' ? 'Guardou a descrição dos itens com avaria' : 'Guardou a conferência sem avarias', 'Avisou o responsável pela baixa da nota'] }] },
      baixa: { quem: 'Fiscal', texto: 'Dá baixa na nota fiscal no sistema.', acoes: [
        { rotulo: 'Confirmar baixa', para: 'credito', log: () => ['Avisou que o crédito já pode ser gerado'] }] },
      credito: { fim: 'A devolução terminou com o crédito do cliente, e cada fase avisou quem precisava agir.' },
      reprovado: { fim: 'A devolução não foi aceita, e a observação do supervisor ficou registrada.' }
    },
    doc: s => ({ titulo: 'Devolução', depois: null, linhas: [['Cliente', 'Mercado Primavera'], ['Pedido', '1042'], ['Valor do pedido', dinheiro(1280)], ['Valor devolvido', dinheiro(s.tipo === 'Total' ? 1280 : 460)], ['Avaria', s.avaria]] })
  };

  D.desligamento = {
    campos: [
      { id: 'origem', rotulo: 'Quem pediu', opcoes: ['Colaborador', 'Gestor'] },
      { id: 'area', rotulo: 'Área', opcoes: ['Administrativa', 'Comercial'] }
    ],
    enviar: 'Abrir solicitação',
    pessoa: 'Igor Sampaio',
    etapas: { pedido: 'Solicitação', rh: 'Análise do RH', segunda: 'Segunda aprovação', preparo: 'Preparação do gestor', financeiro: 'Financeiro', ti: 'Tecnologia', crm: 'Sistemas de venda', comercial: 'Checagem comercial', veiculos: 'Veículos', entrevista: 'Entrevista de saída', dp: 'Departamento pessoal', concluido: 'Concluído', reprovado: 'Solicitação reprovada' },
    inicio: s => ({ caminho: ['rh'], log: [...(s.origem === 'Colaborador' ? ['Avisou o gestor por e-mail'] : []), 'Avisou o RH e o departamento pessoal por e-mail', 'Avisou a equipe de desenvolvimento humano'] }),
    passos: {
      rh: { quem: 'RH', texto: 'Valida a solicitação e autoriza ou não a continuação.', acoes: [
        { rotulo: 'Autorizar', para: 'preparo', log: () => ['Enviou ao gestor a tarefa de comunicar o colaborador'] },
        { rotulo: 'Pedir segunda aprovação', para: 'segunda', log: () => ['Enviou a tarefa para o segundo gestor'] },
        { rotulo: 'Não autorizar', para: 'reprovado', log: () => ['Guardou a decisão no histórico'] }] },
      segunda: { quem: 'Segundo gestor', texto: 'Recebeu a tarefa para confirmar o desligamento.', acoes: [
        { rotulo: 'Confirmar', para: 'preparo', log: () => ['Enviou ao gestor a tarefa de comunicar o colaborador'] },
        { rotulo: 'Não confirmar', para: 'reprovado', log: () => ['Guardou a decisão no histórico'] }] },
      preparo: { quem: 'Gestor', texto: 'Conversa com Igor e registra a data da comunicação.', acoes: [
        { rotulo: 'Registrar comunicação', para: 'financeiro', log: () => ['Percebeu a data preenchida e avançou sem ninguém mover'] }] },
      financeiro: { quem: 'Financeiro', texto: 'Verifica pendências e descontos.', acoes: [{ rotulo: 'Concluir verificação', para: 'ti', log: () => ['Guardou as pendências no histórico'] }] },
      ti: { quem: 'Tecnologia', texto: 'Bloqueia os acessos e registra a devolução do equipamento.', acoes: [
        { rotulo: 'Bloquear acessos', para: s => s.area === 'Comercial' ? 'crm' : 'veiculos', log: () => ['Guardou quais acessos foram bloqueados'] }] },
      crm: { quem: 'Equipe de CRM', texto: 'Bloqueia os sistemas usados só pela área comercial.', acoes: [{ rotulo: 'Bloquear sistemas', para: 'comercial', log: () => ['Guardou quais sistemas foram bloqueados'] }] },
      comercial: { quem: 'Comercial', texto: 'Confere o que Igor deixa em andamento.', acoes: [{ rotulo: 'Concluir checagem', para: 'veiculos', log: () => ['Guardou a checagem no histórico'] }] },
      veiculos: { quem: 'Responsável por veículos', texto: 'Verifica se havia um carro com Igor.', acoes: [
        { rotulo: 'Não havia veículo', para: 'entrevista', log: () => ['Guardou a resposta no histórico'] },
        { rotulo: 'Registrar devolução', para: 'entrevista', log: () => ['Guardou a devolução do veículo'] }] },
      entrevista: { quem: 'Desenvolvimento humano', texto: 'Convida Igor para uma entrevista de saída.', acoes: [
        { rotulo: 'Registrar entrevista', para: 'dp', log: () => ['Guardou a data da entrevista'] },
        { rotulo: 'Igor não quis fazer', para: 'dp', log: () => ['Guardou a recusa da entrevista'] }] },
      dp: { quem: 'Departamento pessoal', texto: 'Confere verbas e documentos e finaliza.', acoes: [{ rotulo: 'Finalizar', para: 'concluido', log: () => ['Encerrou a solicitação com o histórico completo'] }] },
      concluido: { fim: 'Cada área fez a sua parte, e nenhum acesso ou equipamento ficou para trás.' },
      reprovado: { fim: 'O desligamento não seguiu, e o motivo ficou registrado.' }
    },
    doc: s => ({ titulo: 'Solicitação de desligamento', depois: null, linhas: [['Colaborador', 'Igor Sampaio'], ['Área', s.area], ['Pedido por', s.origem], ['Último dia', dia(15)]] })
  };

  D.compras = {
    campos: [
      { id: 'time', rotulo: 'Quem está pedindo', opcoes: ['Time interno', 'Time comercial'] },
      { id: 'para', rotulo: 'O pagamento é para', opcoes: ['Empresa', 'Pessoa física'] }
    ],
    enviar: 'Enviar nota fiscal',
    pessoa: 'Pagamento de fornecedor',
    etapas: { envio: 'Envio da nota', analise: 'Análise da nota', gestor: 'Aprovação do gestor', fiscal: 'Escrituração fiscal', financeiro: 'Pagamento', pago: 'Pago', reprovado: 'Reprovado' },
    inicio: () => ({ caminho: ['analise'], log: ['Leu e validou os campos da nota', 'Definiu o responsável pela análise'] }),
    passos: {
      analise: { quem: 'Marketing', texto: 'Confere a nota, a descrição e a data de pagamento.', acoes: [
        { rotulo: 'Enviar para aprovação', para: 'gestor', log: () => ['Passou o pedido ao gestor'] }] },
      gestor: { quem: 'Gestor', texto: 'Decide se o pagamento pode seguir.', acoes: [
        { rotulo: 'Aprovar', para: 'fiscal', log: () => ['Criou o pedido no ERP', 'Guardou o número do pedido', 'Passou a nota à escrituração fiscal'] },
        { rotulo: 'Reprovar', para: 'reprovado', log: () => ['Moveu o pedido para reprovados'] }] },
      fiscal: { quem: 'Fiscal', texto: 'Escritura a nota usando o pedido que já está no ERP.', acoes: [{ rotulo: 'Concluir escrituração', para: 'financeiro', log: () => ['Passou a nota ao financeiro'] }] },
      financeiro: { quem: 'Financeiro', texto: 'Faz o pagamento na data combinada.', acoes: [{ rotulo: 'Confirmar pagamento', para: 'pago', log: () => ['Encerrou o pedido com o histórico completo'] }] },
      pago: { fim: 'O fornecedor recebeu, e ninguém precisou digitar o pedido no ERP.' },
      reprovado: { fim: 'O pagamento não seguiu, e nenhum pedido foi criado no ERP.' }
    },
    doc: s => ({ titulo: 'Nota do fornecedor', depois: null, linhas: [['Fornecedor', s.para === 'Empresa' ? 'Estúdio Aurora' : 'Nina Falcão'], ['Pedido por', s.time], ['Serviço', 'Material para evento'], ['Valor', dinheiro(2480)]] })
  };

  raiz.DEMOS = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
