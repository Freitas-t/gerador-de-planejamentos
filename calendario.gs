// ======================================================
// 02_CALENDARIO.GS
// Cálculos de datas e semanas
// ======================================================


// Retorna as semanas completas de um mês.
// Semana começa na segunda-feira e termina no domingo.

function calcularSemanasDoMes(ano, mes) {

  if (!Number.isInteger(ano) || ano < 1900 || ano > 9999) {
    throw new Error('Ano inválido.');
  }

  if (!Number.isInteger(mes) || mes < 0 || mes > 11) {
    throw new Error('Mês inválido. Utilize valores de 0 a 11.');
  }

  const primeiroDia = new Date(
    Date.UTC(ano, mes, 1)
  );

  const ultimoDia = new Date(
    Date.UTC(ano, mes + 1, 0)
  );

  // Segunda-feira = início da semana.
  const deslocamento =
    (primeiroDia.getUTCDay() + 6) % 7;

  const inicio = new Date(primeiroDia);

  inicio.setUTCDate(
    inicio.getUTCDate() - deslocamento
  );

  const semanas = [];

  let atual = new Date(inicio);

  while (atual <= ultimoDia) {

    const dias = [];

    for (let i = 0; i < 7; i++) {

      const data = new Date(atual);

      data.setUTCDate(
        data.getUTCDate() + i
      );

      dias.push(data);
    }

    semanas.push({
      numero: obterNumeroSemanaISO(atual),
      dias: dias
    });

    atual.setUTCDate(
      atual.getUTCDate() + 7
    );
  }

  return semanas;
}


// ======================================================
// Numeração ISO 8601
// ======================================================

function obterNumeroSemanaISO(data) {

  const d = new Date(data.getTime());

  const diaSemana = d.getUTCDay() || 7;

  d.setUTCDate(
    d.getUTCDate() + 4 - diaSemana
  );

  const inicioAno = new Date(
    Date.UTC(d.getUTCFullYear(), 0, 1)
  );

  return Math.ceil(
    (((d - inicioAno) / 86400000) + 1) / 7
  );
}


// ======================================================
// Formatação de datas
// ======================================================

function formatarDataCalendario(data) {

  return Utilities.formatDate(
    data,
    'UTC',
    'dd/MM/yy'
  );
}


// ======================================================
// Verifica se a data pertence ao mês planejado
// ======================================================

function dataPertenceAoMes(data, mes, ano) {

  return (
    data.getUTCMonth() === mes &&
    data.getUTCFullYear() === ano
  );
}