# Fase 11.3.2-C — Correções funcionais e recuperação visual

A comparação de preços voltou a responder em `cityonn-dev`. A atualização também recuperou os ícones das categorias, removeu segmentos vazios indevidos e restaurou imagens canônicas que têm uma foto pública correspondente. A base da Fase 11.3.2-B permaneceu publicada. [Diagnóstico visual](fase-11-3-2-a.md) · [Catálogo demonstrativo persistente](fase-11-3-2-b.md)

## Comparação de preços

A RPC `list_comparable_products_v1` chamava `compare_product_prices` para cada produto canônico candidato. Cada chamada repetia a projeção dos preços elegíveis e montava o JSON das ofertas do ranking, embora a lista usasse apenas os totais. O limite era aplicado depois desse cálculo para ordenar pela menor cotação. Em 28/12, a API retornou HTTP 500 com código `57014` em 3,84 s mesmo com `p_limit: 1`. Com o termo `leite`, a consulta respondeu HTTP 200 com um item em 1,08 s.

A migration incremental `20261224064000_comparable_products_and_media.sql` calcula os preços efetivos uma vez e agrega apenas mínimo, máximo e contagem por identidade confirmada. Continua usando o motor comercial existente para elegibilidade, promoções e validade de preços. Um anúncio sem unidade continua fora da contagem quando o mesmo anunciante tem uma unidade elegível para aquele produto. Filtragem por cidade, variantes canônicas, ordem por preço e cursor foram preservados. O ranking individual mantém a consulta original. O timeout e os grants não foram alterados.

O ensaio em rollback no papel anônimo confirmou duas páginas sem duplicação, busca sem resultados e paridade entre lista e ranking do leite. Após a aplicação, a prévia do CLI ficou vazia. A consulta padrão respondeu HTTP 200 em 1,03 s com 20 itens e cursor para a próxima página. As páginas de dois itens corresponderam aos quatro primeiros da consulta geral. “LEÍTE” encontrou um produto. O cursor reaproveitado em outro termo recebeu 400 e a cidade indisponível recebeu 404. O ranking do leite retornou quatro estabelecimentos, com mínimo de R$ 4,99. O arroz conservou dois estabelecimentos empatados no menor preço.

## Recuperação visual

| Ponto                        | Correção e aceite                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ícones na Home e no Explorar | O adaptador conserva `icon_key` sem alterar o UUID do vínculo. A grade traduz as chaves remotas para as mesmas formas do mock e usa o ícone genérico quando a chave é desconhecida. Os SVGs das 12 categorias remotas coincidiram com os 12 SVGs do mock no Edge.                                                                                                                                                          |
| Segmentos de categorias      | Os controles oferecem segmentos presentes no conjunto inicial sem filtros. O segmento Serviços deixou de aparecer em Supermercados nos dois modos. As consultas filtradas projetam apenas o conjunto recebido e mantêm a mensagem de ausência de resultados.                                                                                                                                                               |
| Estados vazios               | Uma busca sem correspondência na comparação agora informa que o termo não encontrou produtos. A Home vazia informa que não há oferta vigente.                                                                                                                                                                                                                                                                              |
| Imagens canônicas            | A API projeta uma imagem pronta do bucket comercial entre os anúncios públicos com vínculo confirmado à mesma identidade na cidade, em ordem estável pelo ID do anúncio. Lista e detalhe carregam a imagem pela Edge existente. O estado sem foto permanece quando não há associação elegível. A resposta pública do leite e do arroz foi comparada byte a byte aos arquivos `milk.jpg` e `rice.jpg` do catálogo original. |
| Mapa e contatos              | A API manteve cinco localizações elegíveis com `is_demo: true`. A Lista permitiu selecionar o Mercado Santa Clara e abrir o perfil, sem “Como chegar”. O perfil mostrou os três contatos demonstrativos sem ações externas.                                                                                                                                                                                                |

As telas preservam os tokens, os componentes, a navegação e a composição da experiência aprovada. A ordem da listagem remota continua seguindo o preço e a paginação do contrato. A Home preserva seus cinco atalhos e carrega ofertas e destaques do ambiente. O Explorar mostra as 12 categorias e os negócios da cidade. Os cartões de ofertas no perfil passaram a usar as fotos públicas que a API já entrega.

## Capturas

As capturas Web em Edge usam 400 × 861 px, com Passos selecionada.

| Cena                               | Mock                                                 | Remoto                                                 |
| ---------------------------------- | ---------------------------------------------------- | ------------------------------------------------------ |
| Home preenchida                    | [PNG](fase-11-3-2-c-capturas/mock-home.png)          | [PNG](fase-11-3-2-c-capturas/remoto-home.png)          |
| Explorar e 12 ícones               | [PNG](fase-11-3-2-c-capturas/mock-explorar.png)      | [PNG](fase-11-3-2-c-capturas/remoto-explorar.png)      |
| Segmentos de Supermercados         | [PNG](fase-11-3-2-c-capturas/mock-supermercados.png) | [PNG](fase-11-3-2-c-capturas/remoto-supermercados.png) |
| Listagem de comparáveis            | [PNG](fase-11-3-2-c-capturas/mock-comparacao.png)    | [PNG](fase-11-3-2-c-capturas/remoto-comparacao.png)    |
| Imagem canônica e ranking do leite | [PNG](fase-11-3-2-c-capturas/mock-ranking-leite.png) | [PNG](fase-11-3-2-c-capturas/remoto-ranking-leite.png) |

[Comparação sem resultado para o termo](fase-11-3-2-c-capturas/remoto-comparacao-sem-resultados.png) · [Busca sem resultado na categoria](fase-11-3-2-c-capturas/remoto-categoria-sem-resultados.png) · [Seleção no mapa sem ação de rota](fase-11-3-2-c-capturas/remoto-mapa-selecao.png) · [Perfil com contatos demonstrativos](fase-11-3-2-c-capturas/remoto-perfil-demonstrativo.png) · [Ofertas do perfil com fotos](fase-11-3-2-c-capturas/remoto-ofertas-perfil.png)

O modo remoto foi conferido também no Galaxy A36, em Expo Go via USB. A Home e o Explorar carregaram o catálogo e os 12 ícones. O acesso pela Home abriu a listagem de comparáveis, e o detalhe do leite mostrou a imagem e quatro estabelecimentos. [Home no Android](fase-11-3-2-c-capturas/android-home.png) · [Explorar no Android](fase-11-3-2-c-capturas/android-explorar.png) · [Comparação no Android](fase-11-3-2-c-capturas/android-comparacao.png) · [Ranking no Android](fase-11-3-2-c-capturas/android-ranking-leite.png)

No Android, o mapa expôs os cinco rótulos dos pins. Selecionar o Mercado Santa Clara pela Lista mostrou o botão “Ver perfil” sem a ação de rota. O primeiro manifesto Android falhou no Metro dentro do sandbox. Reiniciar o Metro com acesso ao serviço de manifesto permitiu instalar o bundle pelo Expo Go, sem mudança de configuração no app. [Mapa no Android](fase-11-3-2-c-capturas/android-mapa.png) · [Seleção no Android](fase-11-3-2-c-capturas/android-mapa-selecao.png)

## Verificações e pendências

- `npm.cmd run check` passou em TypeScript, ESLint, Prettier e Jest, com 156 testes em 35 suítes. Os dois testes de transporte público do backend passaram. Também foram verificados o ensaio SQL em rollback, a aplicação e a resposta das RPCs públicas.
- A validação visual Web foi feita nos modos mock e remoto. A leitura pública confirmou a permanência do lote demonstrativo, sem mudança na taxonomia, na conta reservada, no Auth global ou nos secrets.
- Os perfis remotos ainda oferecem a faixa completa de segmentos. A RPC de conteúdo do anunciante entrega um segmento por consulta e o perfil não recebe um resumo de disponibilidade. Os seletores de categoria desta fase usam os grupos retornados pelo próprio contrato da tela.
