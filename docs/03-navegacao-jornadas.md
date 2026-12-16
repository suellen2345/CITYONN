# 03 — Navegação e jornadas

## Estrutura

Splash → shell público com Início, Explorar, Ofertas, Mapa, Mais. Busca global é tela empilhada sobre a origem, não sexta aba. Cidade compartilhada no shell. Área anunciante é shell separado; admin é aplicação web protegida. IDs são contratos funcionais, não nomes impostos ao roteador.

| ID      | Tela                            | Tipo                    |
| ------- | ------------------------------- | ----------------------- |
| C01     | Splash                          | inicial                 |
| C02–C05 | Início, Explorar, Ofertas, Mapa | abas                    |
| C06     | Busca global                    | empilhada               |
| C07     | Mais                            | aba                     |
| C08     | Categoria                       | empilhada parametrizada |
| C09     | Perfil comercial/profissional   | empilhada               |
| C10     | Produto e comparação            | empilhada               |
| C11     | Serviço                         | empilhada               |
| C12     | Promoção                        | empilhada               |
| C13     | Cupom                           | empilhada               |
| C14     | Evento                          | empilhada               |
| C15     | Cidade                          | folha/modal             |
| C16     | Ajuda                           | empilhada               |
| C17     | Sobre, termos e privacidade     | páginas auxiliares      |
| C18     | Listagem de conteúdo/destaques  | empilhada reutilizável  |

Padrão proposto: barra visível nas telas públicas empilhadas, aba de origem ativa; ocultar durante splash, busca com teclado ou modal que exige foco. Voltar restaura origem, filtros e scroll. Troca de aba preserva estado da respectiva pilha; toque repetido na aba pode voltar à raiz (a validar na prototipação). Mudança de cidade invalida consultas, detalhes incompatíveis e seleção do mapa. Não retornar ao conteúdo de outra cidade. Links indisponíveis mostram estado explícito e retorno seguro.

## Matriz de ações

| Origem  | Ação                                                  | Destino/efeito                                                         |
| ------- | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| C02     | cidade / busca / banner                               | C15 / C06 / C03                                                        |
| C02     | categoria / ver todas                                 | C08 / C03                                                              |
| C02     | oferta / todas as ofertas                             | C12 / C04 Ofertas                                                      |
| C02     | comércio próximo                                      | C05                                                                    |
| C02     | destaque / todos                                      | detalhe tipado / C18                                                   |
| C02     | evento / todos                                        | C14 / C08 Eventos                                                      |
| C03     | categoria / novos negócios / agenda                   | C08 / C18 perfis / C08 Eventos                                         |
| C04     | segmento, filtros                                     | atualizar mesma tela                                                   |
| C04     | oferta / cupom                                        | C12 / C13                                                              |
| C05     | pin / lista / filtro / centralizar / buscar área      | atualizar seleção ou resultados                                        |
| C05     | ver perfil / como chegar                              | C09 / navegação externa                                                |
| C06     | resultado                                             | detalhe correspondente; catálogo ou anúncio específico                 |
| C07     | anunciar / área do anunciante                         | cadastro / login ou painel                                             |
| C07     | cidade / permissões / ajuda / sobre                   | C15 / configuração do dispositivo / C16 / C17                          |
| C08     | buscar / filtro / segmento                            | consulta restrita à categoria                                          |
| C08     | ver todos / card                                      | segmento ou C18 / detalhe tipado                                       |
| C09     | contato / rota / aba / card                           | canal externo ou ContactSheet / navegação externa / conteúdo / detalhe |
| C10     | linha de preço / anunciante                           | C09                                                                    |
| C11–C14 | anunciante / contato / condições / rota quando houver | C09 / contato externo / conteúdo local / navegação externa             |
| C15     | selecionar cidade                                     | aplicar globalmente e fechar                                           |
| C16–C17 | suporte ou documento                                  | canal ou conteúdo oficial configurado                                  |

## Jornadas de aceite

1. Descoberta: Início → destaque → detalhe → perfil → contato/visita.
2. Comparação: busca → produto catalogado → preços válidos → perfil.
3. Serviço: Explorar → Serviços → subcategoria → profissional → orçamento externo.
4. Economia: Ofertas → filtros → promoção/cupom → condições → anunciante.
5. Proximidade: Mapa → permissão ou exploração manual → filtro → pin/lista → perfil ou rota.
6. Evento: Explorar → Eventos → data → detalhe → local/organizador.
7. Anunciante: Mais → cadastro → análise → preparar conteúdo → aprovação → publicar.
8. Admin: login web → pendências → aprovar/solicitar correção → moderar.

Todos os botões novos precisam de destino, ação ou estado documentado. Não adicionar sinos, carrinhos ou favoritos decorativos. Ícones sem ação não devem parecer controles.
