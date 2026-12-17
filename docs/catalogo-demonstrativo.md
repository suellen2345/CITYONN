# Catálogo demonstrativo comercial — Fase 6.2

Passos–MG é a única cidade comercial habilitada. Os perfis, marcas, locais, publicações, preços e benefícios representam situações fictícias para avaliar a experiência pública do CITYONN. A Home identifica a demonstração. Telefones e WhatsApp usam DDD 00, sites e e-mails usam `.invalid`, e todos os contatos estão marcados como demonstrativos e são exibidos sem ação externa. Os endereços são fictícios e as coordenadas aproximadas servem ao mapa esquemático.

## Organização e volume

`mock-catalog.ts` cria uma instância de `CatalogRecords` por carregamento do módulo. `commercial-demo.ts` compõe a base de regressão de `catalog-fixtures.ts` com `demo-profiles.ts`, `demo-products.ts` e `demo-publications.ts`. As projeções de todas as telas continuam passando pelas consultas da mesma fonte. Os testes anteriores ainda podem criar somente a base menor com relógio fixo. `commercial-demo.test.ts` usa o catálogo completo para verificar a integridade, as fronteiras de preço e vigência e as projeções com mais resultados.

| Entidade                   |                  Registros |
| -------------------------- | -------------------------: |
| Cidades                    |                          1 |
| Categorias e subcategorias |                    12 e 49 |
| Perfis                     | 34, dos quais 31 aprovados |
| Vínculos de classificação  |                         96 |
| Contatos e localizações    |                     35 e 5 |
| Identidades de produto     |                         29 |
| Anúncios de produtos       |                         73 |
| Anúncios de serviços       |                         27 |
| Promoções                  |                         24 |
| Cupons                     |                         11 |
| Eventos                    |                         10 |
| Seleções editoriais        |                          4 |

Na abertura, a projeção pública apresenta 31 perfis, 71 anúncios de produtos, 27 serviços, 18 promoções, 9 cupons, 9 eventos e 3 seleções editoriais. A agenda inclui um evento em andamento, enquanto a seleção de próximos eventos usa início futuro.

A contagem de perfis aprovados por categoria principal é de quatro em Supermercados, Serviços e Restaurantes, três em Beleza e dois em Lojas, Farmácias, Pet Shops, Construção, Moda, Eletrônicos, Móveis e Eventos. Classificações secundárias conectam, por exemplo, a agenda ao Restaurante Panelinha e serviços técnicos aos perfis de Eletrônicos.

## Roteiro de apresentação

- **Mercado Santa Clara** tem capa ilustrativa, símbolo original, horário, localização e três canais. **Conserto Rápido** oferece diagnóstico em domicílio e triagem remota, sem endereço público. **Restaurante Panelinha** reúne pizzaria, restaurante, ofertas, cupom e evento. **Loja Nova Estação** exemplifica a composição sem capa e sem logotipo.
- **Leite integral 1 L** compara quatro estabelecimentos, com menor preço único durante a promoção. **Arroz 5 kg** preserva o empate, o preço antigo e o vínculo não confirmado. **Feijão 1 kg** compara três lojas. **Smart TV 55 polegadas** tem uma loja elegível e **Banqueta baixa em madeira** tem confirmação vencida. **Celular Prisma** conserva identidades próprias para 128 e 256 GB. **Risoto de cogumelos** é um anúncio avulso.
- **Finalização para cachos**, **banho para cães** e **pesquisa de vazamento** exemplificam preço fixo, inicial e sob consulta. Há serviços presenciais, em domicílio e remotos.
- **Cupom Cesta do empório** combina código fictício e condição de utilização. **Banho e cuidados** é um exemplo sem código. Promoções e cupons expirados ou encerrados antecipadamente também estão na base para exercitar a exclusão pública.
- **Feira de Objetos de Papel** tem gratuidade explícita, **Som da Candeia de Giz** divulga valor, **Mesa no Quintal de Giz** tem condição de entrada desconhecida e **Mostra Cartazes de Giz** começa antes do instante de referência. A agenda inclui eventos futuros em intervalos distintos. A curadoria tem ordem e vigência explícitas e referencia uma promoção, um perfil e um evento públicos. A entrada do perfil suspenso serve para verificar a filtragem.

## Datas e mídias

Os instantes em ISO UTC são calculados em relação ao carregamento do módulo. Reprojetar com um novo horário conserva os instantes originais e permite a expiração. Reiniciar o módulo recria os períodos da demonstração. As telas usam o fuso `America/Sao_Paulo`, o início é inclusivo, o fim é exclusivo e a regra de comparação de 30 dias é a mesma da Fase 6.1. A demonstração usa deslocamentos em dias de 24 horas e frações de dia, com horários resultantes relativos ao início da sessão.

As fotografias locais e sua procedência estão no [inventário de mídias do catálogo](../assets/images/catalog/README.md). Elas ilustram tipos de produto, ambiente ou evento. O símbolo do Mercado Santa Clara é um PNG original do projeto. As referências são estáticas no bundler e os itens sem mídia específica usam os estados alternativos dos componentes existentes.

## Limitações e revisão visual

No perfil do Mercado Santa Clara, a categoria e a subcategoria aparecem juntas como “Supermercados · Supermercados”. A Fase 6.3 deve distinguir os níveis ou evitar a repetição textual sem perder a classificação dos itens.

O mapa é esquemático. As fichas usam informações de amostra, os cupons têm valor ilustrativo e o catálogo é volátil. A minibiblioteca de mídias é intencionalmente seletiva. O comportamento nativo das imagens precisa de validação em dispositivo. Na Fase 6.3, priorizar a hierarquia e a densidade das listas de Ofertas e Supermercados, especialmente em 320 px, e depois revisar a consistência dos cartões com fallback e a identificação de fotos ilustrativas em perfis e eventos. A exportação Web local gerou 2.748 rotas estáticas, incluindo as variações dos grupos de abas do Expo Router. O volume de arquivos gerados merece acompanhamento conforme o catálogo crescer. A busca por **papel** é indicada para avaliar a navegação de resultados agrupados para a paginação de Produtos.
