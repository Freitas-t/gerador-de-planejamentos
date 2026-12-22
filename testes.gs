// ======================================================
// TESTE DO MÓDULO DE CALENDÁRIO
// ======================================================

function testarModuloCalendario() {

  const ano = SISTEMA.ano;
  const mes = 0; // Janeiro

  const semanas = calcularSemanasDoMes(ano, mes);

  Logger.log('==============================');
  Logger.log('TESTE DO CALENDÁRIO');
  Logger.log('==============================');

  Logger.log(
    'Mês: ' + SISTEMA.meses[mes] +
    '/' + ano
  );

  Logger.log(
    'Quantidade de semanas: ' + semanas.length
  );

  semanas.forEach(semana => {

    const inicio = formatarDataCalendario(
      semana.dias[0]
    );

    const fim = formatarDataCalendario(
      semana.dias[6]
    );

    Logger.log(
      'Semana ' +
      semana.numero +
      ': ' +
      inicio +
      ' até ' +
      fim
    );

  });

}


// ======================================================
// TESTE DO MÓDULO DE APRESENTAÇÕES
// Não altera os modelos.
// ======================================================

function testarModuloApresentacoes() {

  Logger.log('==============================');
  Logger.log('VALIDANDO MODELOS');
  Logger.log('==============================');

  let aprovadas = 0;
  let erros = 0;

  Object.entries(MARCAS).forEach(([chave, marca]) => {

    if (!marca.ativa) return;

    try {

      const apresentacao = SlidesApp.openById(
        marca.modeloId
      );

      const slide = localizarSlideSemanal(
        apresentacao
      );

      const caixasComDatas = slide.getShapes().filter(shape => {

        const texto = shape.getText().asString();

        return (
          /\b\d{2}\/\d{2}\/\d{2}\b/.test(texto) &&
          DIAS_SEMANA.some(dia => texto.includes(dia))
        );

      });

      if (caixasComDatas.length !== 7) {
        throw new Error(
          'Esperadas 7 caixas de datas, encontradas ' +
          caixasComDatas.length
        );
      }

      Logger.log(
        'OK: ' +
        marca.nome +
        ' | 7 dias encontrados'
      );

      aprovadas++;

    } catch (erro) {

      Logger.log(
        'ERRO: ' +
        marca.nome +
        ' | ' +
        erro.message
      );

      erros++;

    }

  });

  Logger.log('==============================');

  Logger.log('Marcas aprovadas: ' + aprovadas);
  Logger.log('Marcas com erro: ' + erros);

}


// ======================================================
// TESTE DE INTEGRAÇÃO
// Calendário + Apresentações + Navegação
// ======================================================

function testarIntegracaoModulos() {

  const marca = MARCAS.nome_da_marca;

  const ano = SISTEMA.ano;
  const mes = 0;

  const pasta = DriveApp.getFolderById(
    SISTEMA.pastaRaizId
  );

  Logger.log('ETAPA 1: Criando cópia de teste');

  const arquivo = DriveApp
    .getFileById(marca.modeloId)
    .makeCopy(
      '[TESTE MODULAR] wemobi janeiro2027',
      pasta
    );

  try {

    const apresentacao = SlidesApp.openById(
      arquivo.getId()
    );

    Logger.log('ETAPA 2: Gerando calendário');

    gerarSlidesSemanais(
      apresentacao,
      ano,
      mes,
      marca
    );

    Logger.log('ETAPA 3: Atualizando feedbacks');

    atualizarFeedbacksPendentes(
      apresentacao,
      mes
    );

    apresentacao.saveAndClose();

    Logger.log('============================');
    Logger.log('TESTE CONCLUÍDO!');
    Logger.log('============================');

    Logger.log(
      'Apresentação: https://docs.google.com/presentation/d/' +
      arquivo.getId() +
      '/edit'
    );

  } catch (erro) {

    Logger.log(
      'ERRO: ' + erro.message
    );

    arquivo.setTrashed(true);

    throw erro;

  }

}

function testarFilaAnual() {

  const propriedades =
    PropertiesService.getScriptProperties();

  const estadoAnterior = propriedades.getProperty(
    FILA_CONFIG.chaveEstado
  );

  if (estadoAnterior) {

    const anterior = JSON.parse(estadoAnterior);

    if (anterior.status === 'executando') {
      throw new Error(
        'Existe uma geração em andamento. Teste cancelado.'
      );
    }

  }

  const tarefasTeste = [
    {
      marca: 'nome_da_marca',
      mes: 0
    },
    {
      marca: 'nome_da_marca',
      mes: 0
    },
    {
      marca: 'nome_da_marca',
      mes: 0
    }
  ];

  const estado = {
    ano: SISTEMA.ano,
    status: 'executando',
    indice: 0,
    total: tarefasTeste.length,
    criadas: 0,
    existentes: 0,
    erros: [],
    tarefas: tarefasTeste,
    inicio: new Date().toISOString(),
    fim: null
  };

  propriedades.setProperty(
    FILA_CONFIG.chaveEstado,
    JSON.stringify(estado)
  );

  continuarGeracaoAnual();

}

// ======================================================
// TESTE FINAL DAS MARCAS RESTANTES
// ======================================================

function testarMarcasRestantes() {

  const marcasTeste = [
    'marca1',
    'marca2',
    'marca3',
    'marca4',
    'marca5',
    'marca6'
  ];

  const ano = SISTEMA.ano;
  const mes = 0;

  let criadas = 0;
  let existentes = 0;
  let erros = 0;

  Logger.log('================================');
  Logger.log('VALIDAÇÃO FINAL DAS MARCAS');
  Logger.log('================================');

  marcasTeste.forEach(chave => {

    const marca = MARCAS[chave];

    try {

      const pasta = obterPastaMensal(mes, ano);

      const nomeArquivo =
        marca.nome +
        ' Planejamento_' +
        SISTEMA.meses[mes] +
        ano;

      if (apresentacaoExiste(pasta, nomeArquivo)) {

        existentes++;

        Logger.log(
          'EXISTENTE: ' + marca.nome
        );

        return;
      }

      const id = criarPlanejamentoDaMarca(
        chave,
        ano,
        mes
      );

      if (!id) {
        throw new Error(
          'A geração não retornou um ID.'
        );
      }

      criadas++;

      Logger.log(
        'OK: ' + marca.nome
      );

    } catch (erro) {

      erros++;

      Logger.log(
        'ERRO: ' +
        marca.nome +
        ' | ' +
        erro.message
      );

    }

  });

  Logger.log('================================');
  Logger.log('RESULTADO');
  Logger.log('================================');

  Logger.log('Criadas: ' + criadas);
  Logger.log('Existentes: ' + existentes);
  Logger.log('Erros: ' + erros);

}

// ======================================================
// TESTA TODOS OS MESES DO ANO
// ======================================================

function testarCalendarioAnual() {

  const ano = ANUAL_CONFIG.ano;

  Logger.log('================================');
  Logger.log('TESTE DO CALENDÁRIO ANUAL');
  Logger.log('Ano: ' + ano);
  Logger.log('================================');

  for (let mes = 0; mes < 12; mes++) {

    const calendario = anualGerarGrade(
      ano,
      mes
    );

    Logger.log(
      SISTEMA.meses[mes].toUpperCase() +
      ' | ' +
      calendario.linhas +
      ' linhas | ' +
      calendario.quantidadeDias +
      ' dias'
    );

    calendario.grade.forEach(semana => {

      const linhaFormatada = semana.map(celula =>
        celula.data || '--'
      );

      Logger.log(
        linhaFormatada.join(' | ')
      );

    });

    Logger.log('------------------------------');

  }

}

// ======================================================
// TESTE DE JANEIRO - SIT MACAÉ
// ======================================================

function testarAnualSITJaneiro() {

  const marca = PLANEJAMENTOS_ANUAIS.sit;

  const pasta = DriveApp.getFolderById(
    ANUAL_CONFIG.pastaDestinoId
  );

  const arquivo = DriveApp
    .getFileById(marca.modeloId)
    .makeCopy(
      '[TESTE ANUAL] marca 2027',
      pasta
    );

  try {

    const apresentacao = SlidesApp.openById(
      arquivo.getId()
    );

    // Janeiro é o slide 2.
    const slideJaneiro = apresentacao.getSlides()[1];

    anualPreencherCalendario(
      slideJaneiro,
      ANUAL_CONFIG.ano,
      0
    );

    apresentacao.saveAndClose();

    Logger.log('TESTE CONCLUÍDO');

    Logger.log(
      'https://docs.google.com/presentation/d/' +
      arquivo.getId() +
      '/edit'
    );

  } catch (erro) {

    Logger.log('ERRO: ' + erro.message);

    arquivo.setTrashed(true);

    throw erro;

  }

}

// ======================================================
// TESTE DE FEVEREIRO E MAIO — MARCA
// ======================================================

function testarAnualSITFevereiroMaio() {

  const marca = PLANEJAMENTOS_ANUAIS.sit;

  const pasta = DriveApp.getFolderById(
    ANUAL_CONFIG.pastaDestinoId
  );

  const arquivo = DriveApp
    .getFileById(marca.modeloId)
    .makeCopy(
      '[TESTE ANUAL] marca FEV-MAI 2027',
      pasta
    );

  try {

    const apresentacao = SlidesApp.openById(
      arquivo.getId()
    );

    const slides = apresentacao.getSlides();

    // Fevereiro = índice 2; maio = índice 5.
    const mesesTeste = [1, 4];

    mesesTeste.forEach(mes => {

      Logger.log(
        'GERANDO: ' +
        SISTEMA.meses[mes].toUpperCase()
      );

      anualPreencherCalendario(
        slides[mes + 1],
        ANUAL_CONFIG.ano,
        mes
      );

      Logger.log(
        'OK: ' +
        SISTEMA.meses[mes].toUpperCase()
      );

    });

    apresentacao.saveAndClose();

    Logger.log('TESTE CONCLUÍDO');

    Logger.log(
      'https://docs.google.com/presentation/d/' +
      arquivo.getId() +
      '/edit'
    );

  } catch (erro) {

    Logger.log(
      'ERRO: ' + erro.message
    );

    arquivo.setTrashed(true);

    throw erro;

  }

}

// ======================================================
// TESTE DE JUNHO — MARCA
// ======================================================

function testarAnualSITJunho() {

  const marca = PLANEJAMENTOS_ANUAIS.sit;

  const pasta = DriveApp.getFolderById(
    ANUAL_CONFIG.pastaDestinoId
  );

  const arquivo = DriveApp
    .getFileById(marca.modeloId)
    .makeCopy(
      '[TESTE ANUAL] SIT JUNHO 2027',
      pasta
    );

  try {

    const apresentacao = SlidesApp.openById(
      arquivo.getId()
    );

    // Junho = slide 7, índice 6.
    const slide = apresentacao.getSlides()[6];

    anualPreencherCalendario(
      slide,
      ANUAL_CONFIG.ano,
      5
    );

    apresentacao.saveAndClose();

    Logger.log('JUNHO GERADO COM SUCESSO');

    Logger.log(
      'https://docs.google.com/presentation/d/' +
      arquivo.getId() +
      '/edit'
    );

  } catch (erro) {

    arquivo.setTrashed(true);

    Logger.log(
      'ERRO: ' + erro.message
    );

    throw erro;

  }

}

// ======================================================
// TESTE CONTROLADO DA FILA GERAL
// ======================================================

function testarOrquestradorGeral() {

  const propriedades = PropertiesService
    .getScriptProperties();

  const anterior = propriedades.getProperty(
    GERAL_CONFIG.chaveEstado
  );

  if (anterior) {

    const estado = JSON.parse(anterior);

    if (estado.status === 'executando') {
      throw new Error(
        'Já existe uma fila geral em andamento.'
      );
    }

  }

  const estadoTeste = {
    ano: SISTEMA.ano,
    status: 'executando',
    indice: 0,
    total: 3,
    criados: 0,
    existentes: 0,
    erros: [],
    tarefas: [
      {
        tipo: 'mensal',
        chave: 'marca',
        mes: 0
      },
      {
        tipo: 'anual',
        chave: 'marca2',
        mes: null
      },
      {
        tipo: 'anual',
        chave: 'marca3',
        mes: null
      }
    ]
  };

  propriedades.setProperty(
    GERAL_CONFIG.chaveEstado,
    JSON.stringify(estadoTeste)
  );

  geralRemoverGatilhos();

  continuarGeracaoGeral();

}