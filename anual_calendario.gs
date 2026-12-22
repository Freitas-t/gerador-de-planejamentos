// ======================================================
// 09_ANUAL_CALENDARIO.GS
// Cálculo das grades mensais
// Domingo a sábado
// ======================================================


// ======================================================
// GERA A GRADE DE UM MÊS
// ======================================================

function anualGerarGrade(ano, mes) {

  const primeiroDia = new Date(
    Date.UTC(ano, mes, 1)
  );

  const quantidadeDias = new Date(
    Date.UTC(ano, mes + 1, 0)
  ).getUTCDate();

  // Domingo = 0; sábado = 6.
  const deslocamento = primeiroDia.getUTCDay();

  const posicoesNecessarias =
    deslocamento + quantidadeDias;

  const linhasCalculadas = Math.ceil(
    posicoesNecessarias / 7
  );

  const linhas = Math.max(
    ANUAL_CONFIG.minimoLinhas,
    linhasCalculadas
  );

  if (linhas > ANUAL_CONFIG.maximoLinhas) {
    throw new Error(
      'Quantidade de linhas excede o limite configurado.'
    );
  }

  const grade = [];

  for (let linha = 0; linha < linhas; linha++) {

    const semana = [];

    for (let coluna = 0; coluna < 7; coluna++) {

      const posicao = linha * 7 + coluna;

      const dia = posicao - deslocamento + 1;

      if (
        dia >= 1 &&
        dia <= quantidadeDias
      ) {

        semana.push({
          dia: dia,
          data:
            String(dia).padStart(2, '0') +
            '/' +
            String(mes + 1).padStart(2, '0'),
          pertenceAoMes: true
        });

      } else {

        semana.push({
          dia: null,
          data: '',
          pertenceAoMes: false
        });

      }

    }

    grade.push(semana);

  }

  return {
    ano: ano,
    mes: mes,
    linhas: linhas,
    colunas: 7,
    quantidadeDias: quantidadeDias,
    grade: grade
  };

}