# Gerador de Planejamentos

Automação desenvolvida em Google Apps Script para geração de planejamentos de conteúdo em escala, integrando Google Drive e Google Slides.

## Contexto

O projeto surgiu de uma necessidade operacional real. A preparação anual dos planejamentos exigia aproximadamente um mês a um mês e meio de trabalho manual, envolvendo a criação de apresentações individuais, organização de pastas mensais e atualização de calendários.

A solução automatiza esse processo a partir de modelos predefinidos, mantendo a personalização visual das capas como etapa manual.

## Funcionalidades

- Geração de apresentações mensais e anuais.
- Criação e organização automatizada de pastas.
- Geração dinâmica de calendários.
- Personalização de layouts por marca.
- Configuração de links de navegação entre slides.
- Prevenção de duplicidade de arquivos.
- Processamento em lotes com retomada automática.
- Persistência do progresso entre execuções.
- Controle de concorrência.
- Monitoramento, registro de erros e cancelamento de tarefas.
- Remoção de cópias anuais incompletas em caso de falha.

## Arquitetura

| Módulo | Responsabilidade |
|---|---|
| `config.gs` | Configurações gerais |
| `marcas.gs` | Cadastro de marcas e modelos |
| `drive.gs` | Gerenciamento de arquivos e pastas |
| `calendario.gs` | Construção dos calendários mensais |
| `apresentacoes.gs` | Manipulação das apresentações mensais |
| `navegacao.gs` | Navegação entre slides |
| `principal.gs` | Execução da geração mensal |
| `filaAnual.gs` | Processamento em lotes dos planejamentos mensais |
| `anual_config.gs` | Configurações dos planejamentos anuais |
| `anual_calendario.gs` | Cálculo das grades dos calendários anuais |
| `anual_apresentacoes.gs` | Manipulação dos slides anuais |
| `anual_principal.gs` | Geração completa das apresentações anuais |
| `orquestradorGeral.gs` | Orquestração unificada das gerações |
| `testes.gs` | Rotinas de testes e validação |

## Tecnologias utilizadas

- JavaScript
- Google Apps Script
- Google Drive
- Google Slides
- PropertiesService
- LockService
- ScriptApp

## Resultados

- Redução significativa do esforço operacional.
- Eliminação da criação manual das apresentações mensais padronizadas.
- Padronização dos calendários.
- Escalabilidade para múltiplas marcas.
- Reutilização da solução em ciclos anuais.

## Status

Projeto iniciado em julho de 2025, entregue e utilizado em ambiente corporativo.

A versão disponibilizada no repositório requer configuração dos modelos e das pastas de destino.
