// ======================================================
// 07_FILAANUAL.GS
// Geração anual em lotes com retomada automática
// ======================================================

const FILA_CONFIG = {
  tamanhoLote: 3,
  intervaloMinutos: 1,
  chaveEstado: 'GERADOR_PLANEJAMENTOS_ESTADO'
};


// ======================================================
// INICIAR GERAÇÃO ANUAL
// ======================================================

function iniciarGeracaoAnual() {

  const propriedades = PropertiesService.getScriptProperties();

  const estadoExistente = propriedades.getProperty(
    FILA_CONFIG.chaveEstado
  );

  if (estadoExistente) {

    const estado = JSON.parse(estadoExistente);

    if (estado.status === 'executando') {

      Logger.log(
        'Já existe uma geração anual em andamento.'
      );

      return;
    }

  }

  const tarefas = [];

  for (let mes = 0; mes < 12; mes++) {

    Object.entries(MARCAS).forEach(([chave, marca]) => {

      if (!marca.ativa) return;

      tarefas.push({
        marca: chave,
        mes: mes
      });

    });

  }

  const estado = {
    ano: SISTEMA.ano,
    status: 'executando',
    indice: 0,
    total: tarefas.length,
    criadas: 0,
    existentes: 0,
    erros: [],
    tarefas: tarefas,
    inicio: new Date().toISOString(),
    fim: null
  };

  propriedades.setProperty(
    FILA_CONFIG.chaveEstado,
    JSON.stringify(estado)
  );

  removerGatilhosFila();

  Logger.log(
    'Geração anual iniciada: ' +
    estado.total +
    ' apresentações.'
  );

  continuarGeracaoAnual();

}


// ======================================================
// PROCESSAR PRÓXIMO LOTE
// ======================================================

function continuarGeracaoAnual() {

  const bloqueio = LockService.getScriptLock();

  if (!bloqueio.tryLock(10000)) {

    Logger.log(
      'Outra execução está em andamento.'
    );

    return;

  }

  try {

    const propriedades =
      PropertiesService.getScriptProperties();

    const bruto = propriedades.getProperty(
      FILA_CONFIG.chaveEstado
    );

    if (!bruto) {

      Logger.log('Nenhuma geração anual registrada.');

      removerGatilhosFila();

      return;

    }

    const estado = JSON.parse(bruto);

    if (estado.status !== 'executando') {

      Logger.log(
        'Geração não está em execução.'
      );

      removerGatilhosFila();

      return;

    }

    const limite = Math.min(
      estado.indice + FILA_CONFIG.tamanhoLote,
      estado.total
    );

    for (
      let i = estado.indice;
      i < limite;
      i++
    ) {

      const tarefa = estado.tarefas[i];

      const marca = MARCAS[tarefa.marca];

      const nomeArquivo =
        marca.nome +
        ' Planejamento_' +
        SISTEMA.meses[tarefa.mes] +
        estado.ano;

      Logger.log(
        'Processando ' +
        (i + 1) +
        '/' +
        estado.total +
        ': ' +
        nomeArquivo
      );

      try {

        const pasta = obterPastaMensal(
          tarefa.mes,
          estado.ano
        );

        if (
          apresentacaoExiste(
            pasta,
            nomeArquivo
          )
        ) {

          estado.existentes++;

          Logger.log(
            'IGNORADO: arquivo já existente.'
          );

        } else {

          const resultado = criarPlanejamentoDaMarca(
            tarefa.marca,
            estado.ano,
            tarefa.mes
          );

          if (resultado) {

            estado.criadas++;

            Logger.log(
              'CRIADO: ' + nomeArquivo
            );

          } else {

            estado.erros.push({
              marca: tarefa.marca,
              mes: tarefa.mes,
              mensagem: 'A criação não retornou um ID.'
            });

          }

        }

      } catch (erro) {

        Logger.log(
          'ERRO: ' +
          nomeArquivo +
          ' | ' +
          erro.message
        );

        estado.erros.push({
          marca: tarefa.marca,
          mes: tarefa.mes,
          mensagem: erro.message
        });

      }

      estado.indice = i + 1;

      // Salva o progresso após cada apresentação.
      propriedades.setProperty(
        FILA_CONFIG.chaveEstado,
        JSON.stringify(estado)
      );

    }

    // ==================================================
    // VERIFICA SE TERMINOU
    // ==================================================

    if (estado.indice >= estado.total) {

      estado.status = 'concluido';
      estado.fim = new Date().toISOString();

      propriedades.setProperty(
        FILA_CONFIG.chaveEstado,
        JSON.stringify(estado)
      );

      removerGatilhosFila();

      Logger.log(
        '================================'
      );

      Logger.log(
        'GERAÇÃO ANUAL FINALIZADA!'
      );

      Logger.log(
        'Criadas: ' + estado.criadas
      );

      Logger.log(
        'Já existentes: ' + estado.existentes
      );

      Logger.log(
        'Erros: ' + estado.erros.length
      );

      Logger.log(
        '================================'
      );

      return;

    }

    // Agenda a próxima execução.
    removerGatilhosFila();

    ScriptApp.newTrigger(
      'continuarGeracaoAnual'
    )
      .timeBased()
      .after(
        FILA_CONFIG.intervaloMinutos * 60 * 1000
      )
      .create();

    Logger.log(
      'Próximo lote agendado.'
    );

  } finally {

    bloqueio.releaseLock();

  }

}


// ======================================================
// CONSULTAR PROGRESSO
// ======================================================

function consultarProgressoAnual() {

  const bruto = PropertiesService
    .getScriptProperties()
    .getProperty(
      FILA_CONFIG.chaveEstado
    );

  if (!bruto) {

    Logger.log(
      'Nenhuma geração anual encontrada.'
    );

    return;

  }

  const estado = JSON.parse(bruto);

  const percentual = (
    estado.indice / estado.total * 100
  ).toFixed(1);

  Logger.log('==============================');
  Logger.log('PROGRESSO DA GERAÇÃO');
  Logger.log('==============================');

  Logger.log('Ano: ' + estado.ano);
  Logger.log('Status: ' + estado.status);

  Logger.log(
    'Progresso: ' +
    estado.indice +
    '/' +
    estado.total +
    ' (' + percentual + '%)'
  );

  Logger.log(
    'Criadas: ' + estado.criadas
  );

  Logger.log(
    'Existentes: ' + estado.existentes
  );

  Logger.log(
    'Erros: ' + estado.erros.length
  );

  if (estado.erros.length > 0) {

    Logger.log('--- ERROS REGISTRADOS ---');

    estado.erros.forEach(erro => {

      Logger.log(
        erro.marca +
        ' | ' +
        SISTEMA.meses[erro.mes] +
        ' | ' +
        erro.mensagem
      );

    });

  }

}


// ======================================================
// CANCELAR GERAÇÃO
// ======================================================

function cancelarGeracaoAnual() {

  const propriedades =
    PropertiesService.getScriptProperties();

  const bruto = propriedades.getProperty(
    FILA_CONFIG.chaveEstado
  );

  if (!bruto) {

    Logger.log(
      'Nenhuma geração para cancelar.'
    );

    return;

  }

  const estado = JSON.parse(bruto);

  estado.status = 'cancelado';

  propriedades.setProperty(
    FILA_CONFIG.chaveEstado,
    JSON.stringify(estado)
  );

  removerGatilhosFila();

  Logger.log(
    'Geração anual cancelada.'
  );

  Logger.log(
    'Os arquivos já criados foram preservados.'
  );

}


// ======================================================
// REMOVER GATILHOS DA FILA
// ======================================================

function removerGatilhosFila() {

  const gatilhos = ScriptApp.getProjectTriggers();

  gatilhos.forEach(gatilho => {

    if (
      gatilho.getHandlerFunction() ===
      'continuarGeracaoAnual'
    ) {

      ScriptApp.deleteTrigger(gatilho);

    }

  });

}