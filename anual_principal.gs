// ======================================================
// GERA O PLANEJAMENTO ANUAL COMPLETO DE UMA MARCA
// ======================================================

function anualGerarPlanejamentoCompleto(chaveMarca) {

  const marca = PLANEJAMENTOS_ANUAIS[chaveMarca];

  if (!marca || !marca.ativa) {
    throw new Error(
      'Marca não cadastrada ou inativa: ' + chaveMarca
    );
  }

  const ano = ANUAL_CONFIG.ano;

  const pasta = DriveApp.getFolderById(
    ANUAL_CONFIG.pastaDestinoId
  );

  const nomeArquivo =
    marca.nome + ' Planejamento_' + ano;

  // Evita gerar apresentações duplicadas.
  if (ANUAL_CONFIG.evitarDuplicados) {

    const existentes = pasta.getFilesByName(nomeArquivo);

    if (existentes.hasNext()) {
      Logger.log('JÁ EXISTE: ' + nomeArquivo);
      return existentes.next().getId();
    }

  }

  Logger.log('================================');
  Logger.log('GERANDO: ' + marca.nome);
  Logger.log('ANO: ' + ano);
  Logger.log('================================');

  // Trabalha sempre sobre uma cópia.
  const arquivo = DriveApp
    .getFileById(marca.modeloId)
    .makeCopy(
      nomeArquivo + ' - GERANDO',
      pasta
    );

  try {

    const apresentacao = SlidesApp.openById(
      arquivo.getId()
    );

    const slides = apresentacao.getSlides();

    if (slides.length < 13) {
      throw new Error(
        'Modelo com quantidade insuficiente de slides.'
      );
    }

    // Slide 1 = capa.
    // Slides 2 a 13 = janeiro a dezembro.
    for (let mes = 0; mes < 12; mes++) {

      Logger.log(
        'PROCESSANDO: ' +
        SISTEMA.meses[mes].toUpperCase()
      );

      const slide = slides[mes + 1];

      anualPreencherCalendario(
        slide,
        ano,
        mes
      );

      Logger.log(
        'OK: ' +
        SISTEMA.meses[mes].toUpperCase()
      );

    }

    apresentacao.saveAndClose();

    // Só recebe o nome definitivo após concluir.
    arquivo.setName(nomeArquivo);

    Logger.log('================================');
    Logger.log('PLANEJAMENTO CONCLUÍDO');
    Logger.log('================================');

    Logger.log(
      'https://docs.google.com/presentation/d/' +
      arquivo.getId() +
      '/edit'
    );

    return arquivo.getId();

  } catch (erro) {

    Logger.log(
      'ERRO: ' + erro.message
    );

    // Remove a cópia incompleta.
    arquivo.setTrashed(true);

    throw erro;

  }

}

// ======================================================
// GERA OS 12 MESES DA SIT MACAÉ
// ======================================================

function gerarAnualSIT() {

  return anualGerarPlanejamentoCompleto('sit');

}

// ======================================================
// GERA OS 12 MESES DA 1001 METROPOLITANO
// ======================================================

function gerarAnualMetropolitano() {

  return anualGerarPlanejamentoCompleto(
    'metropolitano'
  );

}