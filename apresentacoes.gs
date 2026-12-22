// ======================================================
// 03_APRESENTACOES.GS
// Construção e preenchimento dos planejamentos
// ======================================================

const DIAS_SEMANA = [
  'Segunda', 'Terça', 'Quarta',
  'Quinta', 'Sexta', 'Sábado', 'Domingo'
];


// ======================================================
// LOCALIZA O SLIDE SEMANAL
// ======================================================

function localizarSlideSemanal(apresentacao) {

  const slide = apresentacao.getSlides().find(slide =>

    slide.getShapes().some(shape =>

      /semana\s+\d+/i.test(
        shape.getText().asString()
      )

    )

  );

  if (!slide) {
    throw new Error(
      'Não foi encontrado um slide semanal no modelo.'
    );
  }

  return slide;
}


// ======================================================
// GERA OS SLIDES SEMANAIS
// ======================================================

function gerarSlidesSemanais(apresentacao, ano, mes, marca) {

  const slideBase = localizarSlideSemanal(apresentacao);

  // Localiza todos os calendários existentes no modelo.
  const slidesAntigos = apresentacao.getSlides().filter(slide =>

    slide.getShapes().some(shape =>
      /semana\s+\d+/i.test(
        shape.getText().asString()
      )
    )

  );

  // Mantém somente o primeiro como referência.
  slidesAntigos.forEach(slide => {

    if (
      slide.getObjectId() !==
      slideBase.getObjectId()
    ) {
      slide.remove();
    }

  });

  const semanas = calcularSemanasDoMes(ano, mes);

  const slidesGerados = [slideBase];

  // Duplica o slide modelo.
  for (let i = 1; i < semanas.length; i++) {

    slidesGerados.push(
      slideBase.duplicate()
    );

  }

  // Localiza a posição original pelo ID do slide.
  const indiceInicial = apresentacao
    .getSlides()
    .findIndex(slide =>
      slide.getObjectId() === slideBase.getObjectId()
    );

  if (indiceInicial === -1) {
    throw new Error(
      'Não foi possível localizar a posição do calendário.'
    );
  }

  // Organiza na ordem correta.
  slidesGerados.forEach((slide, indice) => {

    slide.move(indiceInicial + indice);

  });

  // Aplica datas e cores.
  semanas.forEach((semana, indice) => {

    preencherSlideSemanal(
      slidesGerados[indice],
      semana,
      ano,
      mes,
      marca
    );

  });

  // Configura os botões depois de gerar e ordenar
// todos os slides semanais.

configurarNavegacao(
  apresentacao,
  slidesGerados
);

Logger.log(
  marca.nome +
  ': ' +
  semanas.length +
  ' semanas geradas e navegação configurada.'
);

return slidesGerados;
}


// ======================================================
// PREENCHE DATAS E CORES
// ======================================================

function preencherSlideSemanal(
  slide,
  semana,
  ano,
  mes,
  marca
) {

  let datasAlteradas = 0;
  let numeroAlterado = false;

  slide.getShapes().forEach(shape => {

    const caixa = shape.getText();
    const texto = caixa.asString();

    // Atualiza o número da semana.
    const numero = texto.match(
      /semana\s+\d+/i
    );

    if (numero) {

      caixa.replaceAllText(
        numero[0],
        'semana ' + semana.numero
      );

      numeroAlterado = true;

    }

    // Localiza as datas.
    const match = texto.match(
      /\b\d{2}\/\d{2}\/\d{2}\b/
    );

    if (!match) return;

    const indiceDia = DIAS_SEMANA.findIndex(
      dia => texto.includes(dia)
    );

    if (indiceDia === -1) return;

    const dataNova = semana.dias[indiceDia];

    const dataFormatada = formatarDataCalendario(
      dataNova
    );

    // Substitui apenas a data.
    caixa.replaceAllText(
      match[0],
      dataFormatada
    );

    // Verifica se pertence ao mês do planejamento.
    const pertenceAoMes = dataPertenceAoMes(
      dataNova,
      mes,
      ano
    );

    const cor = pertenceAoMes
      ? marca.corNormal
      : marca.corEsmaecida;

    // Atualiza a cor da data.
    const textoAtual = caixa.asString();

    const posicaoData = textoAtual.indexOf(
      dataFormatada
    );

    if (posicaoData >= 0) {

      caixa.getRange(
        posicaoData,
        posicaoData + dataFormatada.length
      ).getTextStyle().setForegroundColor(cor);

    }

    // Atualiza a cor do nome do dia.
    const nomeDia = DIAS_SEMANA[indiceDia];

    const posicaoDia = textoAtual.indexOf(
      nomeDia
    );

    if (posicaoDia >= 0) {

      caixa.getRange(
        posicaoDia,
        posicaoDia + nomeDia.length
      ).getTextStyle().setForegroundColor(cor);

    }

    datasAlteradas++;

  });

  // Validação para evitar calendários incompletos.
  if (datasAlteradas !== 7) {

    throw new Error(
      'Slide semanal incompleto: ' +
      datasAlteradas +
      ' datas encontradas. Esperadas: 7.'
    );

  }

  if (!numeroAlterado) {

    throw new Error(
      'Número da semana não encontrado no slide.'
    );

  }

}


// ======================================================
// ATUALIZA O MÊS DOS FEEDBACKS
// ======================================================

function atualizarFeedbacksPendentes(apresentacao, mes) {

  const mesAnterior = (mes + 11) % 12;

  const nomeMesAnterior =
    SISTEMA.meses[mesAnterior];

  apresentacao.getSlides().forEach(slide => {

    const shapes = slide.getShapes();

    const conteudo = shapes
      .map(shape => shape.getText().asString())
      .join(' ')
      .toLowerCase();

    if (
      !conteudo.includes('feedbacks') ||
      !conteudo.includes('pendentes')
    ) {
      return;
    }

    shapes.forEach(shape => {

      const caixa = shape.getText();

      const texto = caixa.asString();

      SISTEMA.meses.forEach(mesOriginal => {

        const regex = new RegExp(
          '\\b' + mesOriginal + '\\b',
          'i'
        );

        if (regex.test(texto)) {

          caixa.replaceAllText(
            mesOriginal,
            nomeMesAnterior
          );

        }

      });

    });

  });

}