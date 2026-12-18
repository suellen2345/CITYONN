# Navegação pública implementada na Fase 3.1

O Stack raiz hospeda a Splash, as cinco abas, a busca global e os destinos de ajuda, sobre, entrada e cadastro empresarial. A Splash consulta a cidade inicial da fonte local e substitui a própria entrada por `/home`. Uma falha oferece nova tentativa. A cidade selecionada vive em memória.

Cada aba tem uma pilha com âncora própria. Início abre `/home`, Explorar abre `/explorar`, Ofertas abre `/ofertas-e-cupons`, Mapa abre `/mapa` e Mais abre `/mais`. As rotas de categoria, perfil, evento e ofertas por categoria são declaradas uma vez em um grupo compartilhado do Expo Router. Os links internos qualificam a aba de origem. Assim, o detalhe permanece na pilha adequada e herda a barra inferior. Um link direto sem grupo usa a resolução padrão do Expo Router e a âncora do grupo resolvido.

A troca de aba preserva as pilhas. Uma nova seleção da aba ativa usa a ação de retorno à raiz do Stack. Na raiz, o scroll usa `useScrollToTop`. Uma mudança de ID da cidade remonta o navegador público para descartar pilhas e estado anteriores. Os detalhes continuam consultando apenas as projeções públicas da cidade atual.

| Caminho legado                 | Encaminhamento                                   |
| ------------------------------ | ------------------------------------------------ |
| `/em-alta`                     | Redireciona para Explorar.                       |
| `/beleza`                      | Redireciona para a categoria Beleza em Explorar. |
| `/comparacao-de-preco`         | Preserva a URL como tela interna de Início.      |
| `/minha-localizacao`           | Redireciona para Mapa.                           |
| `/ofertas-da-categoria/[slug]` | Preserva a listagem transitória por categoria.   |

O Web estático gera parâmetros a partir do catálogo público disponível no build. IDs inexistentes ou excluídos da exportação dependem da página 404 e da configuração vigente do host. A entrada direta não carrega o histórico privado de uma aba. A busca global é acessível no Início, em Explorar e em Ofertas. A página unificada de produto e comparação e os detalhes de promoção, cupom e serviço seguem as fases previstas no roadmap.

## Destinos transitórios da Fase 3.3

Ofertas e cupons mostram as informações disponíveis nos próprios cartões. O link direto para cupons é `/ofertas-e-cupons?aba=cupons`. Os detalhes individuais ficam para a Fase 5. O Mapa abre o perfil na pilha de origem e exibe a cartografia Google quando disponível. A lista comercial permanece acessível em caso de indisponibilidade. Mais usa o seletor de cidade em memória e os destinos empresariais e institucionais existentes. Termos e privacidade têm avisos no próprio menu enquanto os documentos oficiais estiverem pendentes.

## Categorias na Fase 4.1

A rota parametrizada resolve a categoria na cidade ativa e usa o modelo configurado no catálogo. Produtos e serviços exibem a oferta de cada anunciante separadamente e dão acesso ao perfil público. As promoções mantêm a listagem transitória por categoria e os eventos abrem o detalhe público existente. Os detalhes individuais de produto e serviço e a comparação por produto ficam para a Fase 5. A rota antiga de Beleza encaminha para a categoria no modelo Serviços.

## Busca contextual da Fase 4.2

Termo e subcategorias são compartilhados entre segmentos da mesma categoria. Filtros detalhados ficam no segmento em que foram aplicados. A seleção vive em memória na tela de origem e é reiniciada ao mudar categoria ou cidade. O filtro temporal usa a data local da cidade. No protótipo, fim de semana significa o próximo sábado e domingo, incluindo o restante do fim de semana atual, e próximos sete dias inclui hoje e os seis dias seguintes. Proximidade depende da Fase 7. Atendimento e entrada gratuita exigem informação explícita no catálogo.

## Busca global da Fase 4.3

A pesquisa deriva documentos das seis projeções públicas da cidade ativa. A ordem textual prioriza título exato, prefixo, correspondência no título, identificações e classificações, depois descrições públicas. Empates usam título normalizado, tipo e ID. Todos exibe até dois resultados por grupo. Os segmentos abrem listas paginadas com os mesmos filtros. Ofertas e cupons podem ordenar pela validade e eventos pela data.

A busca abre sobre a aba de origem. Uma rota de encaminhamento na pilha raiz reaproveita os componentes existentes de perfil, evento e ofertas por categoria, preservando termo, tipo e filtros no retorno. Na Fase 4.3, produtos e serviços apontavam ao anunciante, e cupons apresentavam suas informações no cartão. O encaminhamento resolve conteúdo público pela cidade atual. Detalhes individuais e produto agregado permanecem na Fase 5.

## Produto e comparação na Fase 5.1

As pilhas públicas compartilham a rota parametrizada de produto. O caminho direto usa /produtos/catalogo/id para uma identidade confirmada, ou /produtos/anuncio/id para um anúncio individual. A busca abre os mesmos componentes na sua pilha de origem, preservando termo, tipo e filtros. O produto abre o perfil existente e mantém o retorno à página de produto.

O agrupamento acontece após a busca ou os filtros, antes da contagem e da paginação. A página de catálogo consulta a cidade ativa e usa a comparação já definida. Preços desatualizados ficam em seção separada, com acesso ao perfil. A rota /comparacao-de-preco passou a abrir uma seleção que encaminha à página unificada, sem ranking próprio.

## Perfis e serviços na Fase 5.2

Os perfis existentes usam a cidade ativa e exibem Sobre e os segmentos com conteúdo público disponível. Produtos do anunciante abrem o próprio anúncio, mesmo com vínculo confirmado. O acesso ao catálogo é separado. A nova rota /servicos/id compartilha as pilhas públicas. A busca usa o encaminhamento raiz já existente para serviço, perfil, anúncio, catálogo e evento, preservando a origem.

Na Fase 5.2, ofertas e cupons exibiam os dados vigentes nos cartões dos perfis. Eventos já usavam um detalhe público. Canais externos são validados no momento da apresentação e acionados por toque. Contatos fictícios são identificados e bloqueados. Endereços exibidos vêm da projeção comercial pública e não acionam rotas nesta fase. A lista de comparação exige pelo menos dois estabelecimentos com preços elegíveis.

## Detalhes de publicações na Fase 5.3

As pilhas públicas compartilham os destinos parametrizados /promocoes/id, /cupons/id e /eventos/id. A busca abre os mesmos detalhes na rota de encaminhamento, preservando seu contexto no retorno. Cards de promoção e cupom de Ofertas, perfil, categoria e busca levam ao item individual. Os destaques da Home abrem a promoção correspondente. A rota de ofertas da categoria permanece como listagem, quando escolhida explicitamente.

Detalhes usam as projeções elegíveis da cidade ativa e acompanham sua atualização. O detalhe da promoção abre anúncio ou serviço e, quando confirmado, o produto de catálogo. Cupom com código cadastrado permite seleção manual e cópia somente onde o navegador oferece Clipboard API. Links dinâmicos pré-renderizados na exportação estática usam IDs públicos disponíveis no build. URLs sem arquivo gerado dependem do fallback do host.

## Mapa e Lista na Fase 7.3

A aba Mapa compartilha a busca contextual, os filtros de categoria e subcategoria e a seleção comercial entre Mapa e Lista. Mover a câmera não muda a cidade nem restringe a Lista à região visível. Com posição compatível, a Lista ordena as unidades por proximidade em linha reta. Sem essa posição, usa ordem alfabética com desempate estável.

Ver perfil abre `/estabelecimentos/[id]` na pilha do Mapa a partir do cartão da unidade selecionada. O retorno conserva o modo, a câmera, os filtros, a busca e a seleção ainda elegível. Se a cartografia ou os marcadores ficarem indisponíveis, a Lista permite selecionar a unidade e acessar as mesmas ações. Como chegar abre o destino público validado no Google Maps externo e fica oculto nas unidades demonstrativas.
