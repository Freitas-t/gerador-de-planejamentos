// ======================================================
// 10_ANUAL_APRESENTACOES.GS
// DIAGNÓSTICO ESTRUTURAL SEGURO
// ======================================================

function anualDiagnosticarModelos() {

  Logger.log('================================');
  Logger.log('DIAGNÓSTICO DOS MODELOS ANUAIS');
  Logger.log('================================');

  Object.entries(PLANEJAMENTOS_ANUAIS).forEach(
    ([chave, marca]) => {

      if (!marca.ativa) return;

      Logger.log('--------------------------------');
      Logger.log('MARCA: ' + marca.nome);
      Logger.log('--------------------------------');

      try {

        const apresentacao = SlidesApp.openById(
          marca.modeloId
        );

        const slides = apresentacao.getSlides();

        Logger.log(
          'Total de slides: ' + slides.length
        );

        slides.forEach((slide, indice) => {

          try {

            const shapes = slide.getShapes();

            const tabelas = slide.getTables();

            const grupos = slide.getGroups();

            const elementosLegiveis = [];

            let elementosComErro = 0;

            // ------------------------------------------
            // LEITURA SEGURA DAS FORMAS
            // ------------------------------------------

            shapes.forEach((shape, indiceShape) => {

              try {

                const texto = shape
                  .getText()
                  .asString();

                elementosLegiveis.push({
                  shape: shape,
                  texto: texto
                });

              } catch (erro) {

                elementosComErro++;

                Logger.log(
                  'AVISO | Slide ' +
                  (indice + 1) +
                  ' | Forma ' +
                  (indiceShape + 1) +
                  ' | ID: ' +
                  shape.getObjectId() +
                  ' | Texto inacessível'
                );

              }

            });

            // ------------------------------------------
            // IDENTIFICA O CALENDÁRIO
            // ------------------------------------------

            const conteudo = elementosLegiveis
              .map(item => item.texto)
              .join(' ');

            const ehCalendario =
              /TÁTICO\s+(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)/i
                .test(conteudo);

            if (!ehCalendario) return;

            // ------------------------------------------
            // IDENTIFICA AS DATAS
            // ------------------------------------------

            const datas = elementosLegiveis.filter(
              item =>
                /\b\d{2}\/\d{2}\b/.test(item.texto)
            );

            Logger.log('------------------------------');

            Logger.log(
              'SLIDE ' + (indice + 1)
            );

            Logger.log(
              'Formas: ' + shapes.length
            );

            Logger.log(
              'Tabelas: ' + tabelas.length
            );

            Logger.log(
              'Grupos: ' + grupos.length
            );

            Logger.log(
              'Elementos legíveis: ' +
              elementosLegiveis.length
            );

            Logger.log(
              'Elementos com erro: ' +
              elementosComErro
            );

            Logger.log(
              'Caixas com datas: ' +
              datas.length
            );

            // ------------------------------------------
            // POSICIONAMENTO DAS DATAS
            // ------------------------------------------

            if (datas.length > 0) {

              const primeira = datas[0];

              const ultima = datas[datas.length - 1];

              Logger.log(
                'Primeira data: ' +
                primeira.texto.trim()
              );

              Logger.log(
                'Última data: ' +
                ultima.texto.trim()
              );

              Logger.log(
                'Posição primeira: X=' +
                primeira.shape.getLeft().toFixed(1) +
                ' Y=' +
                primeira.shape.getTop().toFixed(1)
              );

              Logger.log(
                'Posição última: X=' +
                ultima.shape.getLeft().toFixed(1) +
                ' Y=' +
                ultima.shape.getTop().toFixed(1)
              );

            }

          } catch (erroSlide) {

            Logger.log(
              'ERRO NO SLIDE ' +
              (indice + 1) +
              ': ' +
              erroSlide.message
            );

          }

        });

      } catch (erroMarca) {

        Logger.log(
          'ERRO NA MARCA ' +
          marca.nome +
          ': ' +
          erroMarca.message
        );

      }

    }
  );

  Logger.log('================================');
  Logger.log('DIAGNÓSTICO CONCLUÍDO');
  Logger.log('================================');

}

function anualDiagnosticarGeometria() {

  const id = PLANEJAMENTOS_ANUAIS.sit.modeloId;

  const apresentacao = SlidesApp.openById(id);

  const slides = apresentacao.getSlides();

  // Janeiro e maio.
  const indices = [1, 5];

  indices.forEach(indice => {

    const slide = slides[indice];

    Logger.log('============================');
    Logger.log('SLIDE ' + (indice + 1));
    Logger.log('============================');

    const elementos = [];

    slide.getShapes().forEach(shape => {

      let texto = '';
      let legivel = true;

      try {

        texto = shape.getText().asString().trim();

      } catch (erro) {

        legivel = false;

      }

      elementos.push({

        id: shape.getObjectId(),

        x: Number(shape.getLeft().toFixed(1)),
        y: Number(shape.getTop().toFixed(1)),

        largura: Number(shape.getWidth().toFixed(1)),
        altura: Number(shape.getHeight().toFixed(1)),

        legivel: legivel,

        texto: texto.substring(0, 15)

      });

    });

    // Agrupa elementos com a mesma dimensão.
    const dimensoes = {};

    elementos.forEach(elemento => {

      const chave =
        elemento.largura +
        ' x ' +
        elemento.altura;

      if (!dimensoes[chave]) {
        dimensoes[chave] = [];
      }

      dimensoes[chave].push(elemento);

    });

    Object.entries(dimensoes)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 8)
      .forEach(([dimensao, itens]) => {

        Logger.log(
          'Dimensão: ' +
          dimensao +
          ' | Quantidade: ' +
          itens.length
        );

        // Mostra até três exemplos.
        itens.slice(0, 3).forEach(item => {

          Logger.log(
            '  X=' + item.x +
            ' Y=' + item.y +
            ' | Texto: ' +
            (item.legivel ? item.texto : '[gráfico]')
          );

        });

      });

  });

}

// ======================================================
// IDENTIFICA OS QUADRADINHOS DO CALENDÁRIO
// ======================================================

function anualIdentificarQuadradinhos(slide) {

  const quadradinhos = slide.getShapes().filter(shape => {

    const largura = shape.getWidth();
    const altura = shape.getHeight();

    return (
      Math.abs(largura - 59.8) < 1 &&
      Math.abs(altura - 61.1) < 1
    );

  });

  if (quadradinhos.length !== 35) {
    throw new Error(
      'Esperados 35 quadradinhos; encontrados ' +
      quadradinhos.length
    );
  }

  // Ordena de cima para baixo e da esquerda para direita.
  return quadradinhos.sort((a, b) => {

    const diferencaY = a.getTop() - b.getTop();

    if (Math.abs(diferencaY) > 5) {
      return diferencaY;
    }

    return a.getLeft() - b.getLeft();

  });

}


// ======================================================
// PREPARA O CALENDÁRIO PARA O NOVO ANO
// ======================================================

function anualPreencherCalendario(slide, ano, mes) {

  const calendario = anualGerarGrade(ano, mes);

  const quadradinhos = anualIdentificarQuadradinhos(slide);
  const estiloData = anualObterEstiloData(slide);

  // Remove apenas caixas contendo exclusivamente
  // datas no formato DD/MM.
  anualRemoverDatasAntigas(slide);

  const primeiraCelula = quadradinhos[0];

  const xInicial = primeiraCelula.getLeft();
  const yInicial = primeiraCelula.getTop();

  const larguraCelula = primeiraCelula.getWidth();
  const alturaCelula = primeiraCelula.getHeight();

  // Descobre os espaçamentos originais.
  const espacamentoX =
    quadradinhos[1].getLeft() - xInicial;

  const espacamentoY =
    quadradinhos[7].getTop() - yInicial;

  // Mantém a área total das cinco linhas.
  const alturaTotal =
    espacamentoY * 4 + alturaCelula;

  let alturaNova = alturaCelula;
  let passoY = espacamentoY;

  // Ajusta para seis linhas.
  if (calendario.linhas === 6) {

    const intervalo = espacamentoY - alturaCelula;

    alturaNova =
      (alturaTotal - intervalo * 5) / 6;

    passoY = alturaNova + intervalo;

  }

  // Reposiciona os quadradinhos existentes.
  quadradinhos.forEach((shape, indice) => {

    const linha = Math.floor(indice / 7);
    const coluna = indice % 7;

    shape.setLeft(
      xInicial + coluna * espacamentoX
    );

    shape.setTop(
      yInicial + linha * passoY
    );

    if (calendario.linhas === 6) {

      shape.setHeight(alturaNova);

    }

  });

  // Acrescenta mais sete quadradinhos
  // quando o mês exige seis linhas.
  if (calendario.linhas === 6) {

    for (let coluna = 0; coluna < 7; coluna++) {

      const referencia = quadradinhos[28 + coluna];

      const novaCelula = referencia.duplicate();

      novaCelula.setTop(
        yInicial + 5 * passoY
      );

      novaCelula.setHeight(alturaNova);

    }

  }

  // Insere as novas datas.
  calendario.grade.forEach((semana, linha) => {

    semana.forEach((celula, coluna) => {

      if (!celula.pertenceAoMes) return;

      const x =
        xInicial +
        coluna * espacamentoX +
        6;

      const y =
        yInicial +
        linha * passoY +
        3 +
        ANUAL_CONFIG.estiloDatas.deslocamentoY;

      const caixa = slide.insertTextBox(
        celula.data,
        x,
        y,
        52.4,
        12.9
      );

      const estilo = caixa.getText().getTextStyle();

        if (estiloData.fonte) {
          estilo.setFontFamily(estiloData.fonte);
        }

        estilo.setFontSize(estiloData.tamanho);
        

        estilo.setBold(estiloData.negrito);
        

        estilo.setForegroundColor(estiloData.cor);
        

    });

  });

  // Atualiza o título do slide.
  const abreviacoes = [
    'JAN', 'FEV', 'MAR', 'ABR',
    'MAI', 'JUN', 'JUL', 'AGO',
    'SET', 'OUT', 'NOV', 'DEZ'
  ];

  slide.getShapes().forEach(shape => {

    try {

      const caixa = shape.getText();

      const texto = caixa.asString();

      if (/TÁTICO\s+[A-Z]{3}\/\d{2}/i.test(texto)) {

        caixa.replaceAllText(
          texto.trim(),
          'TÁTICO ' +
          abreviacoes[mes] +
          '/' +
          String(ano).slice(-2)
        );

      }

    } catch (erro) {
      // Ignora formas sem texto acessível.
    }

  });

}

// ======================================================
// CAPTURA O ESTILO ORIGINAL DAS DATAS
// ======================================================

function anualObterEstiloData(slide) {

  for (const shape of slide.getShapes()) {

    try {

      const texto = shape.getText().asString().trim();

      if (!/^\d{2}\/\d{2}$/.test(texto)) {
        continue;
      }

      const estilo = shape.getText()
        .getRange(0, 1)
        .getTextStyle();

      return {
        fonte: estilo.getFontFamily(),
        tamanho: ANUAL_CONFIG.estiloDatas.tamanho,
        negrito: ANUAL_CONFIG.estiloDatas.negrito,
        cor: ANUAL_CONFIG.estiloDatas.cor
      };

    } catch (erro) {
      // Ignora formas sem texto acessível.
    }

  }

  throw new Error(
    'Nenhuma data de referência encontrada.'
  );

}

// ======================================================
// REMOVE DATAS ANTIGAS, INCLUSIVE EM GRUPOS
// ======================================================

function anualRemoverDatasAntigas(slide) {

  let removidas = 0;

  // Datas diretamente no slide.
  slide.getShapes().forEach(shape => {

    try {

      const texto = shape.getText().asString().trim();

      if (/^\d{2}\/\d{2}$/.test(texto)) {

        shape.remove();
        removidas++;

      }

    } catch (erro) {
      // Ignora formas gráficas sem texto.
    }

  });

  // Datas dentro dos grupos.
  slide.getGroups().forEach(grupo => {

    grupo.getChildren().forEach(elemento => {

      try {

        if (
          elemento.getPageElementType() !==
          SlidesApp.PageElementType.SHAPE
        ) {
          return;
        }

        const shape = elemento.asShape();

        const texto = shape.getText()
          .asString()
          .trim();

        if (/^\d{2}\/\d{2}$/.test(texto)) {

          shape.remove();
          removidas++;

        }

      } catch (erro) {

        Logger.log(
          'Grupo com elemento não removível: ' +
          erro.message
        );

      }

    });

  });

  Logger.log(
    'Datas antigas removidas: ' + removidas
  );

}

// ======================================================
// DIAGNÓSTICO DAS GRADES DE JUNHO
// SOMENTE LEITURA
// ======================================================

function anualDiagnosticarJunho() {

  const apresentacao = SlidesApp.openById(
    PLANEJAMENTOS_ANUAIS.sit.modeloId
  );

  // Junho = slide 7, índice 6.
  const slide = apresentacao.getSlides()[6];

  const candidatos = slide.getShapes().filter(shape =>
    Math.abs(shape.getWidth() - 59.8) < 1 &&
    Math.abs(shape.getHeight() - 61.1) < 1
  );

  Logger.log('TOTAL DE QUADRADINHOS: ' + candidatos.length);

  const posicoes = {};

  candidatos.forEach(shape => {

    const x = Math.round(shape.getLeft());
    const y = Math.round(shape.getTop());

    const chave = `${x}_${y}`;

    if (!posicoes[chave]) {
      posicoes[chave] = [];
    }

    posicoes[chave].push(shape.getObjectId());

  });

  const duplicadas = Object.entries(posicoes)
    .filter(([posicao, ids]) => ids.length > 1);

  Logger.log('POSIÇÕES ÚNICAS: ' + Object.keys(posicoes).length);
  Logger.log('POSIÇÕES DUPLICADAS: ' + duplicadas.length);

  duplicadas.forEach(([posicao, ids]) => {
    Logger.log(
      `Posição ${posicao} | ${ids.length} elementos`
    );
  });

}

// ======================================================
// REMOVE QUADRADINHOS DUPLICADOS
// Mantém uma forma por posição.
// ======================================================

function anualRemoverQuadradinhosDuplicados(slide) {

  const quadradinhos = slide.getShapes().filter(shape => {

    return (
      Math.abs(shape.getWidth() - 59.8) < 1 &&
      Math.abs(shape.getHeight() - 61.1) < 1
    );

  });

  const posicoes = new Map();

  let removidos = 0;

  quadradinhos.forEach(shape => {

    const chave =
      Math.round(shape.getLeft()) + '_' +
      Math.round(shape.getTop());

    if (posicoes.has(chave)) {

      shape.remove();

      removidos++;

    } else {

      posicoes.set(chave, shape);

    }

  });

  Logger.log(
    'Quadradinhos duplicados removidos: ' +
    removidos
  );

  if (posicoes.size !== 35) {

    throw new Error(
      'Grade inválida após remoção: ' +
      posicoes.size +
      ' posições únicas.'
    );

  }

}

// ======================================================
// DIAGNÓSTICO VISUAL DOS QUADRADINHOS DE JUNHO
// SOMENTE LEITURA
// ======================================================

function anualDiagnosticarCoresJunho() {

  const apresentacao = SlidesApp.openById(
    PLANEJAMENTOS_ANUAIS.sit.modeloId
  );

  const slide = apresentacao.getSlides()[6];

  const quadradinhos = slide.getShapes().filter(shape =>
    Math.abs(shape.getWidth() - 59.8) < 1 &&
    Math.abs(shape.getHeight() - 61.1) < 1
  );

  const posicoes = new Map();

  quadradinhos.forEach(shape => {

    const chave =
      Math.round(shape.getLeft()) + '_' +
      Math.round(shape.getTop());

    if (!posicoes.has(chave)) {
      posicoes.set(chave, []);
    }

    let preenchimento = 'NÃO IDENTIFICADO';

    try {

      const fill = shape.getFill();

      const tipo = fill.getSolidFill();

      if (tipo) {

        const cor = tipo.getColor();

        if (
          cor.getColorType() ===
          SlidesApp.ColorType.RGB
        ) {

          preenchimento =
            cor.asRgbColor().asHexString();

        } else {

          preenchimento = String(
            cor.getColorType()
          );

        }

      }

    } catch (erro) {

      preenchimento =
        'INACESSÍVEL: ' + erro.message;

    }

    posicoes.get(chave).push({
      id: shape.getObjectId(),
      cor: preenchimento
    });

  });

  Logger.log('==============================');
  Logger.log('CORES DAS CAMADAS DE JUNHO');
  Logger.log('==============================');

  // Examina até cinco posições.
  Array.from(posicoes.entries())
    .slice(0, 5)
    .forEach(([posicao, formas]) => {

      Logger.log('POSIÇÃO: ' + posicao);

      formas.forEach((forma, indice) => {

        Logger.log(
          'Camada ' + (indice + 1) +
          ' | ID: ' + forma.id +
          ' | Cor: ' + forma.cor
        );

      });

    });

}