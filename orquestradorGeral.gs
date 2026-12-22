// ======================================================
// 13_ORQUESTRADOR_GERAL.GS
// Geração unificada dos planejamentos
// 9 marcas mensais + 2 marcas anuais
// ======================================================

const GERAL_CONFIG = {
  tamanhoLote: 3,
  intervaloMinutos: 1,
  chaveEstado: 'GERADOR_GERAL_ESTADO'
};


// ======================================================
// PREPARA A FILA COMPLETA
// ======================================================

function iniciarGeracaoGeral() {

  const propriedades = PropertiesService
    .getScriptProperties();

  const estadoAnterior = propriedades.getProperty(
    GERAL_CONFIG.chaveEstado
  );

  if (estadoAnterior) {

    const estado = JSON.parse(estadoAnterior);

    if (estado.status === 'executando') {
      throw new Error(
        'Já existe uma geração geral em andamento.'
      );
    }

  }

  const tarefas = [];

  const ano = SISTEMA.ano;

  // Planejamentos mensais.
  for (let mes = 0; mes < 12; mes++) {

    Object.entries(MARCAS).forEach(([chave, marca]) => {

      if (!marca.ativa) return;

      tarefas.push({
        tipo: 'mensal',
        chave: chave,
        mes: mes
      });

    });

  }

  // Planejamentos anuais.
  Object.entries(PLANEJAMENTOS_ANUAIS)
    .forEach(([chave, marca]) => {

      if (!marca.ativa) return;

      tarefas.push({
        tipo: 'anual',
        chave: chave,
        mes: null
      });

    });

  const estado = {
    ano: ano,
    status: 'executando',
    indice: 0,
    total: tarefas.length,
    criados: 0,
    existentes: 0,
    erros: [],
    tarefas: tarefas
  };

  propriedades.setProperty(
    GERAL_CONFIG.chaveEstado,
    JSON.stringify(estado)
  );

  geralRemoverGatilhos();

  Logger.log(
    'FILA INICIADA: ' + tarefas.length + ' trabalhos.'
  );

  continuarGeracaoGeral();

}


// ======================================================
// PROCESSA UM LOTE
// ======================================================

function continuarGeracaoGeral() {

  const lock = LockService.getScriptLock();

  if (!lock.tryLock(10000)) {
    Logger.log('Outra execução está em andamento.');
    return;
  }

  try {

    const propriedades = PropertiesService
      .getScriptProperties();

    const texto = propriedades.getProperty(
      GERAL_CONFIG.chaveEstado
    );

    if (!texto) {
      throw new Error('Nenhuma fila geral encontrada.');
    }

    const estado = JSON.parse(texto);

    if (estado.status !== 'executando') {
      Logger.log('Fila não está em execução.');
      return;
    }

    let processadas = 0;

    while (
      estado.indice < estado.total &&
      processadas < GERAL_CONFIG.tamanhoLote
    ) {

      const tarefa = estado.tarefas[estado.indice];

      try {

        if (tarefa.tipo === 'mensal') {

          const marca = MARCAS[tarefa.chave];

          const pasta = obterPastaMensal(
            tarefa.mes,
            estado.ano
          );

          const nomeArquivo =
            marca.nome +
            ' Planejamento_' +
            SISTEMA.meses[tarefa.mes] +
            estado.ano;

          if (
            apresentacaoExiste(pasta, nomeArquivo)
          ) {

            estado.existentes++;

          } else {

            criarPlanejamentoDaMarca(
              tarefa.chave,
              estado.ano,
              tarefa.mes
            );

            estado.criados++;

          }

        } else {

          const marca =
            PLANEJAMENTOS_ANUAIS[tarefa.chave];

          const pasta = DriveApp.getFolderById(
            ANUAL_CONFIG.pastaDestinoId
          );

          const nomeArquivo =
            marca.nome +
            ' Planejamento_' +
            estado.ano;

          if (
            pasta.getFilesByName(nomeArquivo).hasNext()
          ) {

            estado.existentes++;

          } else {

            anualGerarPlanejamentoCompleto(
              tarefa.chave
            );

            estado.criados++;

          }

        }

        Logger.log(
          'OK: ' +
          tarefa.tipo +
          ' | ' +
          tarefa.chave
        );

      } catch (erro) {

        estado.erros.push({
          tipo: tarefa.tipo,
          chave: tarefa.chave,
          mes: tarefa.mes,
          mensagem: erro.message
        });

        Logger.log(
          'ERRO: ' +
          tarefa.chave +
          ' | ' +
          erro.message
        );

      }

      estado.indice++;

      processadas++;

      propriedades.setProperty(
        GERAL_CONFIG.chaveEstado,
        JSON.stringify(estado)
      );

    }

    geralRemoverGatilhos();

    if (estado.indice < estado.total) {

      ScriptApp
        .newTrigger('continuarGeracaoGeral')
        .timeBased()
        .after(
          GERAL_CONFIG.intervaloMinutos *
          60 *
          1000
        )
        .create();

      Logger.log(
        'Lote concluído. Próxima execução agendada.'
      );

    } else {

      estado.status = 'concluido';

      propriedades.setProperty(
        GERAL_CONFIG.chaveEstado,
        JSON.stringify(estado)
      );

      Logger.log(
        'GERAÇÃO FINALIZADA!'
      );

    }

  } finally {

    lock.releaseLock();

  }

}


// ======================================================
// CONSULTA O PROGRESSO
// ======================================================

function consultarGeracaoGeral() {

  const texto = PropertiesService
    .getScriptProperties()
    .getProperty(GERAL_CONFIG.chaveEstado);

  if (!texto) {
    Logger.log('Nenhuma geração registrada.');
    return;
  }

  const estado = JSON.parse(texto);

  Logger.log('================================');
  Logger.log('PROGRESSO DA GERAÇÃO GERAL');
  Logger.log('================================');

  Logger.log('Ano: ' + estado.ano);
  Logger.log('Status: ' + estado.status);

  Logger.log(
    'Processadas: ' +
    estado.indice +
    '/' +
    estado.total
  );

  Logger.log(
    'Criadas: ' + estado.criados
  );

  Logger.log(
    'Já existentes: ' + estado.existentes
  );

  Logger.log(
    'Erros: ' + estado.erros.length
  );

  estado.erros.forEach(erro => {

    Logger.log(
      'FALHA: ' +
      erro.tipo +
      ' | ' +
      erro.chave +
      ' | ' +
      erro.mes +
      ' | ' +
      erro.mensagem
    );

  });

}


// ======================================================
// CANCELA A FILA
// ======================================================

function cancelarGeracaoGeral() {

  const propriedades = PropertiesService
    .getScriptProperties();

  const texto = propriedades.getProperty(
    GERAL_CONFIG.chaveEstado
  );

  if (!texto) return;

  const estado = JSON.parse(texto);

  estado.status = 'cancelado';

  propriedades.setProperty(
    GERAL_CONFIG.chaveEstado,
    JSON.stringify(estado)
  );

  geralRemoverGatilhos();

  Logger.log(
    'Fila cancelada. Arquivos existentes preservados.'
  );

}


// ======================================================
// REMOVE GATILHOS DA FILA GERAL
// ======================================================

function geralRemoverGatilhos() {

  ScriptApp.getProjectTriggers().forEach(gatilho => {

    if (
      gatilho.getHandlerFunction() ===
      'continuarGeracaoGeral'
    ) {

      ScriptApp.deleteTrigger(gatilho);

    }

  });

}