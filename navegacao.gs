// ======================================================
// 04_NAVEGACAO.GS
// Gerenciamento dos botões de navegação
// ======================================================


// Configuração proporcional dos botões.

const NAVEGACAO_CONFIG = {

  botoes: {
    resumo: {
      x: 0.801,
      y: 0.028
    },

    anterior: {
      x: 0.871,
      y: 0.028
    },

    proxima: {
      x: 0.937,
      y: 0.034
    }
  },

  largura: 0.049,
  altura: 0.12

};


// ======================================================
// CONFIGURA NAVEGAÇÃO DOS SLIDES SEMANAIS
// ======================================================

function configurarNavegacao(
  apresentacao,
  slidesSemanais
) {

  const todosSlides = apresentacao.getSlides();

  // Identifica a primeira semana pelo ID.
  const primeiroIndice = todosSlides.findIndex(
    slide =>
      slide.getObjectId() ===
      slidesSemanais[0].getObjectId()
  );

  if (primeiroIndice < 1) {
    throw new Error(
      'Primeiro slide semanal não localizado.'
    );
  }

  const slideResumo = todosSlides[0];

  const slideAgenda = todosSlides[
    primeiroIndice - 1
  ];

  const ultimoIndice =
    primeiroIndice + slidesSemanais.length - 1;

  const slideFeedbacks =
    todosSlides[ultimoIndice + 1] || null;

  const largura = apresentacao.getPageWidth();
  const altura = apresentacao.getPageHeight();

  slidesSemanais.forEach((slide, indice) => {

    const anterior = indice === 0
      ? slideAgenda
      : slidesSemanais[indice - 1];

    const proximo =
      indice === slidesSemanais.length - 1
        ? slideFeedbacks
        : slidesSemanais[indice + 1];

    const destinos = {
      resumo: slideResumo,
      anterior: anterior,
      proxima: proximo
    };

    Object.entries(NAVEGACAO_CONFIG.botoes)
      .forEach(([nome, posicao]) => {

        const destino = destinos[nome];

        if (!destino) return;

        const identificador =
          'NAV_AUTOMATICA_' + nome.toUpperCase();

        // Procura um botão previamente criado.
        let botao = slide.getShapes().find(shape =>
          shape.getTitle() === identificador
        );

        if (!botao) {

          botao = slide.insertShape(
            SlidesApp.ShapeType.RECTANGLE,
            largura * posicao.x,
            altura * posicao.y,
            largura * NAVEGACAO_CONFIG.largura,
            altura * NAVEGACAO_CONFIG.altura
          );

          botao.setTitle(identificador);

          botao.getFill().setTransparent();
          botao.getBorder().setTransparent();

        }

        botao.setLinkSlide(destino);
        botao.bringToFront();

      });

    Logger.log(
      'Navegação configurada: semana ' +
      (indice + 1) +
      '/' +
      slidesSemanais.length
    );

  });

}