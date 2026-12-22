// ==========================================
// CONTROLE PRINCIPAL
// ==========================================


// VALIDA O CADASTRO DAS MARCAS

function validarCadastroMarcas() {

  Logger.log('==========================');
  Logger.log('VALIDANDO CADASTRO');
  Logger.log('==========================');

  const idsEncontrados = {};

  let totalAtivas = 0;
  let totalInativas = 0;
  let totalErros = 0;

  Object.entries(MARCAS).forEach(
    ([chave, marca]) => {

      if (!marca.ativa) {

        totalInativas++;

        Logger.log(
          'INATIVA: ' + marca.nome
        );

        return;

      }

      totalAtivas++;

      if (!marca.modeloId) {

        Logger.log(
          'ERRO: Modelo ausente - ' +
          marca.nome
        );

        totalErros++;

        return;

      }

      if (idsEncontrados[marca.modeloId]) {

        Logger.log(
          'ERRO: ID duplicado entre ' +
          idsEncontrados[marca.modeloId] +
          ' e ' +
          marca.nome
        );

        totalErros++;

      } else {

        idsEncontrados[marca.modeloId] =
          marca.nome;

      }

      try {

        const arquivo = DriveApp.getFileById(
          marca.modeloId
        );

        Logger.log(
          'OK: ' +
          marca.nome +
          ' | Modelo: ' +
          arquivo.getName()
        );

      } catch (erro) {

        Logger.log(
          'ERRO AO ACESSAR: ' +
          marca.nome +
          ' | ' +
          erro.message
        );

        totalErros++;

      }

    }
  );

  Logger.log('==========================');

  Logger.log(
    'Marcas ativas: ' + totalAtivas
  );

  Logger.log(
    'Marcas inativas: ' + totalInativas
  );

  Logger.log(
    'Erros: ' + totalErros
  );

  Logger.log('==========================');

}

// ======================================================
// EXECUÇÃO 1 — UMA MARCA EM UM MÊS
// ======================================================

function gerarUmaMarca() {

  const marca = 'nome_da_marca';
  const ano = SISTEMA.ano;
  const mes = 0; // Janeiro

  criarPlanejamentoDaMarca(
    marca,
    ano,
    mes
  );

}


// ======================================================
// EXECUÇÃO 2 — TODAS AS MARCAS EM UM MÊS
// ======================================================

function gerarUmMes() {

  const ano = SISTEMA.ano;
  const mes = 0; // Janeiro

  Logger.log(
    'GERANDO: ' +
    SISTEMA.meses[mes] +
    '/' +
    ano
  );

  Object.keys(MARCAS).forEach(chaveMarca => {

    try {

      criarPlanejamentoDaMarca(
        chaveMarca,
        ano,
        mes
      );

    } catch (erro) {

      Logger.log(
        'FALHA: ' +
        chaveMarca +
        ' | ' +
        erro.message
      );

    }

  });

  Logger.log('PROCESSAMENTO DO MÊS CONCLUÍDO.');

}


// ======================================================
// EXECUÇÃO 3 — ANO COMPLETO
// ======================================================

function gerarAnoCompleto() {

  const ano = SISTEMA.ano;

  Logger.log('INICIANDO GERAÇÃO DO ANO ' + ano);

  for (let mes = 0; mes < 12; mes++) {

    Logger.log(
      '=============================='
    );

    Logger.log(
      'MÊS: ' +
      SISTEMA.meses[mes]
    );

    Logger.log(
      '=============================='
    );

    Object.keys(MARCAS).forEach(chaveMarca => {

      try {

        criarPlanejamentoDaMarca(
          chaveMarca,
          ano,
          mes
        );

      } catch (erro) {

        Logger.log(
          'FALHA: ' +
          chaveMarca +
          ' / ' +
          SISTEMA.meses[mes] +
          ' | ' +
          erro.message
        );

      }

    });

  }

  Logger.log('GERAÇÃO ANUAL FINALIZADA.');

}

