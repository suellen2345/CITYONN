# 02 — Arquitetura da informação

## Conteúdos e projeções

Perfil comercial (empresa/autônomo/organizador), produto anunciado, serviço, promoção, cupom e evento são conteúdos persistentes. Catálogo identifica produto; não é anúncio. Em destaque, ofertas do dia, próximos eventos, resultados de busca e mapa são projeções da mesma base. Categoria classifica; cidade delimita. Nunca duplicar preço por tela.

## Classificação inicial aprovada

| Categoria     | Modelo      | Subcategorias iniciais                                       |
| ------------- | ----------- | ------------------------------------------------------------ |
| Supermercados | Comércio    | Supermercados, atacarejos, mercearias, hortifrúti            |
| Lojas         | Comércio    | Presentes, papelarias, utilidades, variedades                |
| Serviços      | Serviços    | Elétrica, hidráulica, mecânica, limpeza, assistência técnica |
| Farmácias     | Comércio    | Drogarias, manipulação, perfumaria                           |
| Restaurantes  | Alimentação | Pizzarias, lanchonetes, restaurantes, cafeterias, padarias   |
| Pet Shops     | Comércio    | Alimentação animal, acessórios, banho e tosa                 |
| Construção    | Comércio    | Materiais, ferramentas, acabamentos                          |
| Moda          | Comércio    | Feminina, masculina, infantil, calçados, acessórios          |
| Eletrônicos   | Comércio    | Celulares, informática, áudio, eletrodomésticos              |
| Móveis        | Comércio    | Móveis residenciais, escritório, decoração                   |
| Beleza        | Serviços    | Salões, barbearias, manicure, estética, maquiagem            |
| Eventos       | Eventos     | Shows, festas, feiras, cultura, esportes                     |

Admin edita nome, ícone, ordem, status, modelo e atalhos da Home. Não usar nome da categoria como condição de código. Perfil pode ter múltiplas classificações; publicação tem categoria/subcategoria próprias, relacionadas às habilitadas para o perfil; promoção herda do item. Subcategoria pertence à categoria. Desativação não apaga registros nem os torna acessíveis via links públicos (ver 07).

## Contrato de tela de categoria

Cabeçalho com voltar e título → cidade → busca contextual → subcategorias/filtros → segmentos → seções/listagem. Não criar 12 implementações. Um container orientado por configuração e quatro estratégias de apresentação.

| Modelo      | Segmentos                                         | Ordem da visão geral                      | Ordenação padrão proposta                   |
| ----------- | ------------------------------------------------- | ----------------------------------------- | ------------------------------------------- |
| Comércio    | Visão geral, Produtos, Lojas; Serviços se houver  | Ofertas, produtos, estabelecimentos       | Destaques manuais seguidos de ordem estável |
| Alimentação | Visão geral, Locais, Ofertas; itens quando houver | Locais, ofertas/combos, pratos anunciados | Nome ou relevância da busca                 |
| Serviços    | Visão geral, Profissionais, Serviços              | Perfis, serviços, ofertas                 | Nome ou relevância                          |
| Eventos     | Próximos, Hoje, Fim de semana                     | Agenda cronológica                        | Início ascendente                           |

Segmento completo substitui a visão resumida; não repetir todas as seções. Ver todas abre segmento/listagem correspondente com filtros preservados. Perfis empresariais e profissionais compartilham componente. Seção vazia opcional é omitida, lista solicitada explicitamente mostra estado vazio. Sem abas inertes.

## Filtros

| Filtro           | Comércio      | Alimentação   | Serviços                    | Eventos         |
| ---------------- | ------------- | ------------- | --------------------------- | --------------- |
| Subcategoria     | sim           | sim           | sim                         | sim             |
| Faixa de preço   | sim           | sim           | se numérico                 | se numérico     |
| Ofertas vigentes | sim           | sim           | sim                         | não             |
| Menor preço      | sim           | se comparável | se comparável               | não             |
| Proximidade      | local público | local público | local público               | local do evento |
| Atendimento      | não           | não           | presencial/domicílio/remoto | não             |
| Data             | não           | não           | não                         | sim             |
| Gratuito         | não           | não           | não                         | sim             |

Dentro de uma dimensão, seleção múltipla é OU; entre dimensões, E (proposta operacional). Filtros ativos visíveis e removíveis, limpar todos retorna padrão. Preço desconhecido/sob consulta não é zero. Distâncias só quando origem e destino válidos. Ordenação de preços não equivale a selo de comparação exata. Hoje e fim de semana seguem horário local da cidade; fim de semana sábado/domingo como padrão proposto.
