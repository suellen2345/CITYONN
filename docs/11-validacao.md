# 11 — Matriz de validação e critérios de aceite

Executar testes unitários das regras, integração API/permissão e E2E das jornadas. Cenários abaixo são especificação, não testes já executados. Fixture controlada com relógio fixo e anunciantes fictícios.

| ID  | Cenário                                                             | Resultado esperado                                                                                         | Requisitos |
| --- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------- |
| T01 | Abrir instalação sem sessão                                         | Splash automática e Home, sem login ou GPS imediato                                                        | R01        |
| T02 | Navegar cinco abas e voltar de detalhe                              | Aba origem ativa, filtros/scroll preservados                                                               | R03        |
| T03 | Trocar cidade ativa                                                 | Nenhum conteúdo anterior em busca, detalhe, mapa ou destaque                                               | R02        |
| T04 | Categoria Comércio e Serviços                                       | Seções e filtros corretos; reutilização sem tela hardcoded                                                 | R04        |
| T05 | Categoria Eventos                                                   | Agenda cronológica; filtros Hoje/Fim de semana; sem venda                                                  | R09        |
| T06 | Buscar termo com/sem acento                                         | Resultados consistentes por tipo e cidade                                                                  | R05        |
| T07 | Busca vazia/sem resultado/rede falha                                | Estados distintos, retry e limpar filtros                                                                  | R16        |
| T08 | Mesmo catálogo em três lojas                                        | Preço efetivo ordenado, contagem correta, data                                                             | R07        |
| T09 | Outra marca/quantidade/nome semelhante                              | Não entra na comparação exata                                                                              | R07        |
| T10 | Um preço elegível / empate                                          | Sem selo indevido / empates corretos                                                                       | R07        |
| T11 | Preço em 30 dias e acima de 30                                      | Limite inclusivo; antigo sai da comparação e aviso no perfil                                               | R07        |
| T12 | Confirmar preço sem alterar valor                                   | Timestamp atualizado; retorna ao ranking se válido                                                         | R12        |
| T13 | Editar foto sem confirmar preço                                     | Timestamp permanece                                                                                        | R07        |
| T14 | Promoção futura, vigente, expirada                                  | Só vigente em ofertas; preço normal após fim                                                               | R08        |
| T15 | Desconto inválido / sobreposição                                    | Bloquear publicação e explicar erro                                                                        | R12        |
| T16 | Cupom vencido / evento passado                                      | Não aparece; link antigo indisponível                                                                      | R08,R09    |
| T17 | GPS permitido na cidade                                             | Localização real, pins públicos, lista equivalente                                                         | R10        |
| T18 | GPS negado/indisponível/fora da cidade                              | Exploração manual sem distância enganosa ou bloqueio                                                       | R10        |
| T19 | Autônomo sem endereço público                                       | Busca e categoria disponíveis, sem pin/rota residencial                                                    | R06,R10    |
| T20 | Selecionar pin e filtro                                             | Resumo correto, perfil e rota externa válidos                                                              | R10        |
| T21 | Contato único, múltiplo, presencial                                 | Abre canal/folha/rota conforme disponibilidade                                                             | R06        |
| T22 | Cadastro sem WhatsApp com telefone                                  | Aceito; sem nenhum contato/atendimento é inválido                                                          | R06,R11    |
| T23 | Cadastro pendente e rascunho                                        | Nada público, rascunho privado                                                                             | R11,R13    |
| T24 | Admin solicita correção e reenvio                                   | Motivo visível, volta a pendente, aprovação manual                                                         | R13        |
| T25 | Perfil aprovado publica produto                                     | Público sem aprovação individual                                                                           | R12,R13    |
| T26 | Produto não catalogado                                              | Público sem ranking; solicitação admin possível                                                            | R07,R14    |
| T27 | Suspender perfil                                                    | Sumir de todas as superfícies inclusive acesso por ID                                                      | R13        |
| T28 | Reativar perfil com cupom expirado                                  | Perfil retorna, cupom não                                                                                  | R13        |
| T29 | Admin oculta conteúdo; anunciante edita                             | Continua oculto até restauração autorizada                                                                 | R13,R17    |
| T30 | Anunciante A tenta editar recurso B                                 | Negação server-side, nenhuma mudança                                                                       | R17        |
| T31 | Visitante/anunciante acessa endpoint admin                          | Negado                                                                                                     | R17        |
| T32 | Destaque fora da vigência ou ocultado                               | Não aparece na Home                                                                                        | R14        |
| T33 | Desativar categoria/cidade                                          | Sem conteúdo público indevido; histórico preservado                                                        | R02,R04    |
| T34 | Upload inválido/ausente/falha                                       | Validação/fallback sem quebrar layout                                                                      | R15        |
| T35 | Alterar preço e consultar múltiplas telas                           | Mesmo valor efetivo e validade em todas                                                                    | R16        |
| T36 | Texto longo, fonte ampliada, tela pequena                           | Legível, sem corte indevido, toque e foco adequados                                                        | R16        |
| T39 | Encerrar promoção, cupom ou evento antes do fim                     | Retira a publicação no instante de encerramento; preço normal retorna na promoção                          | R08,R09    |
| T40 | Criar promoções adjacentes, concorrentes ou para anúncios distintos | Só sobreposição no mesmo anúncio é bloqueada na escrita; leitura defensiva usa base durante conflito ativo | R08,R12    |
| T41 | Editar perfil aprovado, com campos comuns ou críticos               | Edição comum sem revisão integral; identidade ou titularidade crítica passa por análise                    | R11,R13    |
| T37 | Falha ao salvar ou duplo toque                                      | Não simular sucesso nem duplicar publicação                                                                | R12,R16    |
| T38 | Fluxo completo integrado                                            | Cadastro→aprovação→publicação→busca/mapa→contato→moderação                                                 | R01–R17    |

## Gate de entrega

- [ ] Todos requisitos R01–R17 rastreados e testados conforme fase.
- [ ] Nenhuma tela com botões sem destino; nenhuma funcionalidade fora do MVP.
- [ ] API pública sem dados privados, segredos ausentes, permissões testadas.
- [ ] Mapa real e GPS testados em dispositivo na entrega integrada.
- [ ] Nenhum mock identificado como dado comercial real no build integrado.
- [ ] Testes e scripts reais executados conforme AGENTS.md, falhas relatadas.
- [ ] Build de teste e painel web utilizáveis; aprovação da responsável.
