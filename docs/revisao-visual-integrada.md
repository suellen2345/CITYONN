# Revisão visual integrada da experiência pública

## Diagnóstico e direção

A referência anterior é a Fase 6.2. Em 320 px, a Home mostrava o título de Ofertas vigentes perto da barra inferior, com o banner institucional competindo com o catálogo. A ação de busca parecia um botão de menu. Em Ofertas, a foto de 48 unidades e o desconto lateral deixavam pouco espaço para identificar o anunciante. No perfil do Mercado Santa Clara, o bloco de identidade destacava o tipo Empresa e repetia Supermercados. A Opção D orientou a hierarquia e a identidade escura com destaques vermelhos. A composição seguiu as jornadas da arquitetura v3.

## Sistema compartilhado

- Ações de busca usam superfície de campo, ícone de lupa e texto alinhado à esquerda. No campo editável, o contorno acompanha o foco e a ação de limpar devolve o foco ao termo. As linhas de Mais reutilizam a ação com indicador de navegação.
- Seleções usam borda vermelha, superfície elevada e peso tipográfico distinto. As opções expõem o estado selecionado. As listas horizontais em Busca, perfis e filtros de Ofertas preservam os rótulos integrais e mantêm o indicador de rolagem disponível. Os controles mantêm o mínimo de 48 × 48.
- A variante de mídia sem imagem aceita ícone contextual. Produtos usam cesta, serviços usam pasta e eventos usam calendário. O detalhe de produto sem foto usa uma área compacta. Fotografias de produto em seu detalhe preservam o enquadramento com contenção. Capas e fotos de eventos recebem a identificação de imagem ilustrativa quando apresentadas no detalhe.
- O cinza de metadados sobe de #858585 para #A3A3A3. O vermelho de texto e foco passa de #FF443B para #FF5048 para melhorar o contraste sobre a superfície de campos. O peso do preço compartilhado passa de 800 para 700. O vermelho primário, o amarelo de benefício e o verde de comparação mantêm suas atribuições.

## Composição por jornada

| Jornada                     | Ajustes                                                                                                                                                                                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Início e Explorar           | Marca oficial ampliada proporcionalmente, banner curto com chamada textual, grade de categorias com menos camadas e oferta visível mais cedo. A grade alterna entre duas e três colunas conforme largura e escala. Explorar exibe o logotipo disponível no catálogo. |
| Ofertas e Cupons            | Fotografia maior na linha de promoção, preços dispostos juntos quando couberem, filtros com remoção individual e limpeza geral. O cupom coloca benefício e ícone na mesma linha.                                                                                     |
| Categorias e Busca          | Limpeza integrada no campo de categoria. Segmentos e períodos usam a mesma faixa dos demais seletores. A busca global concentra os tipos em uma faixa horizontal e mantém resultados agrupados e paginação.                                                          |
| Perfil e serviços           | Nome comercial junto da identidade, foto ilustrativa quando disponível, classificação sem rótulos duplicados, canais antes dos dados de atendimento. Os rótulos dos contatos fictícios continuam informando a condição de demonstração.                              |
| Produtos e comparação       | Fallback compacto no detalhe sem foto e ranking agrupado. Os rótulos de atualização, de empate e de menor preço continuam vinculados aos resultados originais.                                                                                                       |
| Promoções, cupons e eventos | Preço promocional aparece primeiro no resumo. A agenda usa símbolo compacto para eventos sem foto. O detalhe sem foto abre direto nas informações do evento.                                                                                                         |
| Mapa e Mais                 | Mapa usa os refinamentos compartilhados. Em Mais, as funções existentes usam linhas direcionais e a chamada empresarial preserva sua composição própria.                                                                                                             |
| Estados de interface        | Estados vazios e indisponíveis usam uma superfície discreta com ícone informativo e mensagem contextual.                                                                                                                                                             |

A implementação preserva fonte nativa, dados de demonstração, cinco abas, rotas, elegibilidade, curadoria, regras D22–D27 e as condições de preço e validade. A composição horizontal é local aos controles. As listas comerciais continuam rolando em seu eixo vertical.

## Comparação com a Fase 6.2

As imagens anteriores estão em `.playwright-mcp/capturas-fase-6-2/` na raiz do workspace. As imagens desta revisão ficam em `.playwright-mcp/capturas-fase-6-3/`.

| Cena em 320 px      | Antes                                                                                  | Depois                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Home                | O título de Ofertas vigentes aparecia junto à barra inferior.                          | O título, as fotografias e o início dos dois primeiros cards aparecem acima da barra.                            |
| Ofertas             | A foto tinha 48 unidades e os controles ocupavam toda a largura.                       | A foto tem 76 unidades quando presente, o acesso de filtros é compacto e os preços podem compartilhar uma linha. |
| Mercado Santa Clara | O tipo Empresa ocupava o destaque do bloco de identidade e a classificação se repetia. | O nome ocupa o destaque, a legenda caracteriza a capa e os contatos aparecem logo abaixo da apresentação.        |
| Produto avulso      | O estado sem foto ocupava a área de imagem inteira.                                    | A área ocupa 60 × 60 e os dados do anúncio aparecem logo em seguida.                                             |

## Contraste amostrado

Em relação à superfície elevada #262626, o cinza de metadados mede 6,00:1 e o vermelho de texto e foco mede 4,68:1. O branco do botão primário mede 4,97:1 em #E10600. A seleção tem contorno, preenchimento e peso distintos, com estado programático. A amostra cobre os pares medidos e a revisão visual usa as telas renderizadas na Web.

## Evidências e verificações

O ZIP `.playwright-mcp/capturas-fase-6-3.zip` reúne 88 PNGs com as 26 cenas pedidas em cada largura, 320 × 844 e 390 × 844. Os sufixos numéricos indicam trechos adicionais, capturados em posições distintas da rolagem. A imagem `.playwright-mcp/comparacao-visual-fase-6-3.png` reúne três comparações diretas em 320 px. A revisão incluiu carregamento e enquadramento das mídias, foco da busca, legibilidade de preços, comprimentos de rótulos e hierarquia das telas. A checagem de dimensão e integridade do ZIP foi feita após as capturas.

A validação em navegador também incluiu uma largura de 768 px e uma simulação de ampliação de texto por CSS em 320 px. São verificações Web. A escala do sistema, os leitores de tela e os gestos em dispositivo ficam para a validação nativa da Fase 6.4.

Na busca, o último tipo ficou visível ao receber foco por Tab. A seleção de Produtos levou à segunda página, o detalhe abriu e o retorno preservou o termo e a página. Limpar o termo devolveu o foco ao campo. Em Ofertas, o filtro sobreviveu ao retorno de uma promoção, pôde ser removido individualmente e Cupons preservou o segmento no retorno. Na comparação do leite, quatro estabelecimentos levaram ao ranking e foi possível abrir o Mercado Santa Clara, confirmar o bloqueio dos contatos de demonstração e alternar para Produtos. Na agenda, o último período recebeu foco e o card abriu o detalhe do evento.

TypeScript, ESLint local, Prettier, Jest e `git diff --check` passaram separadamente. O Jest executou 91 testes em 19 suítes. Os três testes adicionais cobrem seleção anunciada, destino da entrada de busca e oferta com título longo e campos opcionais ausentes. O comando agregado foi interrompido após permanecer em Expo lint.

## Fase 6.4

Validar a escala de fonte do sistema e os leitores de tela em Android e iOS. Conferir contraste e foco nos estados ampliados, barras do sistema, gesto de retorno, rolagem horizontal, carregamento de mídias e bloqueio de contatos fictícios em dispositivo.
