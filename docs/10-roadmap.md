# 10 — Roadmap incremental

Cada fase é uma entrega verificável, não licença para implementar todo o produto num único prompt. Primeiro inspecionar código real, rotas, dependências, AGENTS.md e testes. Não reescrever stack sem motivo. Fazer mudanças pequenas e reversíveis.

| Fase | Entrega                     | Aceite / dependência                                                                                          |
| ---- | --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 0    | Diagnóstico do repositório  | inventário de rotas, componentes, assets e scripts; relatório de lacunas                                      |
| 1    | Fundação visual             | tokens, tipografia, componentes base, estados e navegação acessível                                           |
| 2    | Dados mock unificados       | entidades/adaptadores, seeds, regras puras de preço/visibilidade e testes                                     |
| 3    | Shell público e cinco abas  | splash, home, explorar, ofertas, mapa esquemático identificado, mais e busca acessível                        |
| 4    | Categorias, filtros e busca | quatro modelos, classificação dinâmica e resultados coerentes                                                 |
| 5    | Detalhes                    | perfil, produto, serviço, promoção, cupom, evento, cidade e ajuda                                             |
| 6    | Regras comerciais completas | comparação, validade, preço antigo, destaques, estados e jornadas mock                                        |
| 7    | Geolocalização real         | fornecedor aprovado, permissões, pins, filtros, lista, rota externa; integração inicial com dados controlados |
| 8    | API e anunciante            | banco, autenticação, autorização, persistência, upload, cadastro e central                                    |
| 9    | Admin web                   | aprovação, correção, moderação, catálogo, cidades, categorias e destaques                                     |
| 10   | Integração e fechamento     | eliminar mocks de produção, mapa/API real, testes E2E, APK e painel testáveis                                 |

A fase 7 pode iniciar antes do back-end com fixtures geográficas claramente rotuladas, mas só é concluída com integração de dados reais/autorizados (fase 10). API e admin podem ser paralelos após contrato de dados; aprovação precisa existir para testar publicação pública. Não afirmar conclusão de MVP antes do fluxo integrado anunciante → admin → consumidor.

## Sequência de prompts sugerida

P00 auditoria sem alteração; P01 tema/tokens; P02 componentes base; P03 repositório mock e regras; P04 shell e Home; P05 Explorar/categorias; P06 Ofertas; P07 Mais/auxiliares; P08 Busca; P09 perfil; P10 produto/comparação; P11 demais detalhes; P12 mapa protótipo e contrato de GPS; P13 integração geográfica após escolha técnica; P14 banco/API; P15 autenticação e permissões; P16 cadastro e status; P17 central e produtos/serviços; P18 promoção/cupom/evento e mídia; P19 painel admin e aprovação; P20 catálogo/moderação; P21 cidades/categorias/destaques; P22 integração e regressão/build. São recortes sugeridos, não prompts completos; adaptar ao diagnóstico.

## Modelo para cada prompt

```text
Leia AGENTS.md aplicáveis e frontend/docs/README.md, 01, decisões e documentos específicos.
Objetivo: [um módulo/resultado verificável].
Escopo: [rotas, componentes, regras e IDs de requisitos].
Antes de alterar: inspecione implementação e preserve contratos existentes compatíveis.
Não implemente: [funcionalidades fora do recorte]. Não invente dados ou destinos.
Implemente: [comportamentos, estados, acessibilidade, integração ou mock claramente marcado].
Aceite: [cenários observáveis do 11-validacao.md].
Execute validações reais previstas no AGENTS.md e scripts disponíveis.
Relate arquivos alterados, testes executados/resultados, bloqueios e decisões pendentes.
```

## Entrega

Validar cada fase antes da próxima, preservar histórico Git, sem segredos ou dados reais de terceiros nos testes. Se comandos falharem, reportar; não dizer que passaram. Revisão final com responsável, teste em dispositivos Android/iOS conforme alvo, permissões de GPS, navegação, expiração, segurança e fluxo de publicação. Publicação em lojas fica fora do escopo. Custos de mapa/hosting e volume mínimo de conteúdo precisam de decisão antes do lançamento.
