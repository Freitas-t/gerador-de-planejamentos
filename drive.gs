// ==========================================
// GERENCIAMENTO DO GOOGLE DRIVE
// ==========================================


// LOCALIZA OU CRIA A PASTA DO MÊS

function obterPastaMensal(mes, ano) {

  const pastaRaiz = DriveApp.getFolderById(
    SISTEMA.pastaRaizId
  );

  const nomePasta =
    SISTEMA.meses[mes] + '_' + ano;

  const pastas = pastaRaiz.getFoldersByName(
    nomePasta
  );

  if (pastas.hasNext()) {

    Logger.log(
      'Pasta existente: ' + nomePasta
    );

    return pastas.next();

  }

  const novaPasta = pastaRaiz.createFolder(
    nomePasta
  );

  Logger.log(
    'Pasta criada: ' + nomePasta
  );

  return novaPasta;

}


// VERIFICA SE UMA APRESENTAÇÃO JÁ EXISTE

function apresentacaoExiste(pasta, nomeArquivo) {

  const arquivos = pasta.getFilesByName(
    nomeArquivo
  );

  return arquivos.hasNext();

}

// ======================================================
// GERA UMA APRESENTAÇÃO DENTRO DA PASTA DO MÊS
// ======================================================

function criarPlanejamentoDaMarca(chaveMarca, ano, mes) {

  const marca = MARCAS[chaveMarca];

  if (!marca) {
    throw new Error('Marca não cadastrada: ' + chaveMarca);
  }

  if (!marca.ativa) {
    Logger.log('Marca inativa: ' + marca.nome);
    return null;
  }

  const pasta = obterPastaMensal(mes, ano);

  const nomeArquivo =
    marca.nome +
    ' Planejamento_' +
    SISTEMA.meses[mes] +
    ano;

  // Evita duplicidade.
  if (apresentacaoExiste(pasta, nomeArquivo)) {

    Logger.log('IGNORADO: ' + nomeArquivo + ' já existe.');

    return null;
  }

  Logger.log('CRIANDO: ' + nomeArquivo);

  const arquivo = DriveApp
    .getFileById(marca.modeloId)
    .makeCopy(nomeArquivo + ' - GERANDO', pasta);

  try {

    const apresentacao = SlidesApp.openById(
      arquivo.getId()
    );

    // Módulo 03 + Módulo 04.
    gerarSlidesSemanais(
      apresentacao,
      ano,
      mes,
      marca
    );

    atualizarFeedbacksPendentes(
      apresentacao,
      mes
    );

    apresentacao.saveAndClose();

    // Só define o nome definitivo após sucesso.
    arquivo.setName(nomeArquivo);

    Logger.log('CONCLUÍDO: ' + nomeArquivo);

    return arquivo.getId();

  } catch (erro) {

    arquivo.setTrashed(true);

    Logger.log(
      'ERRO ao gerar ' +
      nomeArquivo +
      ': ' +
      erro.message
    );

    throw erro;

  }

}