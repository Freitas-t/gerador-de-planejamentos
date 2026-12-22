// ======================================================
// 08_ANUAL_CONFIG.GS
// Configurações dos planejamentos anuais
// ======================================================

const PLANEJAMENTOS_ANUAIS = {

  MARCA: {
    nome: '[NOME_DA_MARCA]',
    modeloId:
      'ID_PPT_MODELO_AQUI',
    ativa: true
  },

  MARCA: {
    nome: '[nome_da_marca]',
    modeloId:
      'ID_PPT_MODELO_AQUI',
    ativa: true
  }

};

const ANUAL_CONFIG = {

  ano: SISTEMA.ano,

  pastaDestinoId: SISTEMA.pastaRaizId,

  primeiroDiaSemana: 0, // Domingo

  colunas: 7,

  minimoLinhas: 5,

  maximoLinhas: 6,

  incluirDiasExternos: false,

  removerConteudosAntigos: true,

  evitarDuplicados: true,

  estiloDatas: {
    tamanho: 11,
    negrito: true,
    cor: '#EA5B13',
    deslocamentoY: -8
  },

};