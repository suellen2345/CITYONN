# 04 — Especificação das telas públicas

Aplicar contratos de navegação do 03, componentes do 08 e filtros/visibilidade do 07. Todas as listagens têm carregamento, vazio, falha com retry e conteúdo; seções opcionais vazias são omitidas. Dados ilustrativos não são dados comerciais reais.

## C01 Splash

Logo oficial, slogan e progresso discreto. Recuperar cidade e configurações; padrão Passos se ainda não escolhida. Entrar automaticamente na Home; não pedir GPS/login. Falha de inicialização apresenta tentar novamente, nunca splash infinita.

## C02 Início

Ordem: marca e seletor de cidade; campo de busca global (sem duplicar ícone); banner institucional único com ação Explorar; categorias rápidas configuradas pelo admin + Ver todas; ofertas do dia; atalho Perto de você; destaques manuais; próximos eventos. Proposta de limite: 5 categorias rápidas + Ver todas, 4 ofertas, 4 destaques, 3 eventos; se houver mais, link para listagem. Não truncar nomes no meio da palavra. Ofertas do dia são promoções vigentes hoje, não produtos comuns. Sem login, avatar acionável fictício, sino ou carrinho. Se cidade sem conteúdo, manter busca, categorias e mapa e explicar ausência de anunciantes.

## C03 Explorar

Cabeçalho título + busca, cidade, grade completa de categorias ativas, novos anunciantes e acesso à agenda. Sem banner gigante. Categoria abre C08 com modelo configurado; novos anunciantes abrem lista de perfis por data de aprovação, agenda abre Eventos. Mostrar novidades somente se dados disponíveis; não chamar de populares sem métricas.

## C04 Ofertas

Cabeçalho + busca; segmentos Ofertas e Cupons; filtros de categoria/subcategoria/anunciante; ordenação relevante ao segmento (validade, preço/desconto quando aplicável); listagem. OfferCard exibe nome, anunciante, imagem, preço base e promocional, desconto calculado e validade. CouponCard exibe benefício, anunciante e validade; condições em C13. Ver cupons, se existir como atalho externo, seleciona segmento Cupons, nunca redireciona circularmente. Sem eventos. Expiração durante uso remove item no refresh e impede detalhe público desatualizado.

## C05 Mapa

Mapa ocupa espaço principal, não miniatura decorativa. Cabeçalho Perto de você, cidade, filtros por categoria, mapa navegável, centralizar, buscar nesta área, alternar lista/mapa, resumo inferior do pin selecionado. Ponto azul representa GPS real, pins representam anunciantes aprovados com localização pública válida; agrupamento por zoom. Não misturar pontos de negócios externos ao CITYONN. Seleção de pin mostra nome, categoria, endereço, distância aproximada se disponível, Ver perfil e Como chegar. Lista usa mesmos resultados e filtros, ordena por distância se origem válida. Mover/zoom não muda cidade. Abrir rota em app externo para coordenadas confirmadas. Sem GPS, centralizar cidade; se GPS fora da cidade, não chamar locais de próximos nem calcular distância enganosa. Mostrar ausência de resultados na região, permitir limpar filtro ou ampliar área. Se mapa falhar, oferecer lista e retry. Permissão explicada na abertura da interface pública, com solicitação após ação afirmativa (ver [Mapa e geolocalização](mapa-e-geolocalizacao.md)); recusa não bloqueia navegação. Ver 07 para privacidade e dados.

## C06 Busca global

Campo focado, voltar, limpar, filtros Todos, Produtos, Estabelecimentos, Serviços, Ofertas, Cupons, Eventos. Antes de digitar: categorias úteis, sem pesquisas populares inventadas. Pesquisar nomes, marcas, descrições e classificações na cidade; tolerar acentos e caixa. Proposta: debounce de 300 ms e paginação de resultados, descartar respostas de consulta anterior. Todos agrupa por tipo com Ver todos; filtro selecionado mostra lista completa. Produto com vínculo confirmado abre página de catálogo, demais abrem anúncio individual. Nome de produto, preço inicial elegível, contagem de lojas quando confirmado; outras entidades usam card correspondente. Sem resultado: informar termo/cidade e limpar filtros. Busca de categoria reutiliza mecanismo com escopo bloqueado na categoria.

## C07 Mais

Identificação Visitante/cidade sem simular conta. Banner Quero anunciar → cadastro; Área do anunciante → login ou painel autenticado; Alterar cidade → C15; permissões de localização → instruções/configurações do dispositivo; Ajuda → C16; Sobre, Termos, Privacidade → C17. Não exibir favoritos, carteira, notificações, pedidos ou configurações inexistentes.

## C08 Categoria

Container parametrizado por ID. Estrutura e variantes em 02. Busca contextual e filtros independentes da busca global. Cabeçalho identifica categoria, voltar preserva origem. Seções e segmentos somente quando fazem sentido; manter mensagem explícita em listagem vazia. Categoria desativada não abre conteúdo público.

## C09 Perfil comercial/profissional

Capa/logo com fallback, nome, categorias, descrição, endereço público ou área atendida, horários informados (sem inferir aberto agora), canais de contato. Ação principal Entrar em contato ou Como chegar se atendimento exclusivamente presencial. Se múltiplos canais, ContactSheet; se um, abrir diretamente. Abas dinâmicas: Produtos, Serviços, Ofertas, Cupons, Eventos, Sobre. Não exibir abas sem itens; Sobre mantém informações úteis. Produtos desatualizados exibem aviso e data; não participam da comparação. Profissional sem endereço público não recebe botão de rota nem pin residencial. Card leva ao detalhe correto. Compartilhamento nativo é opcional, não requisito; não adicionar botão sem suporte.

## C10 Produto e comparação

Imagem, título, marca/modelo/variante/quantidade/unidade conforme aplicável, descrição. Para catálogo: preço inicial entre anúncios elegíveis, contagem de estabelecimentos distintos e lista de preços efetivos em ordem crescente; nome da loja, valor normal riscado quando promoção, validade, atualização e link ao perfil. Selo Mais barato apenas com 2+ anunciantes comparáveis; empate explícito. Com uma opção, não simular comparação. Sem preços atuais, explicar e mostrar perfis/anúncios desatualizados separadamente, sem ranking. Anúncio não catalogado: detalhes e preço do próprio anunciante, data, contato/perfil, sem agrupamento automático. Produtos semelhantes, se exibidos, ficam em seção independente.

## C11 Serviço

Imagem/fallback, título, prestador, descrição do que inclui, modalidade de preço (fixo, a partir de, sob consulta), atendimento presencial/domicílio/remoto e área de atendimento. Ação Entrar em contato e Ver perfil. Não apresentar agenda ou reserva. Promoção vigente pode aparecer vinculada, respeitando 07.

## C12 Promoção

Imagem própria ou herdada, nome, anunciante, produto/serviço vinculado, preço anterior, preço promocional, desconto calculado, início/fim e condições. Ver anunciante; acessar item original, se público. Contato externo opcional. Promoção encerrada ou expirada mostra indisponível em acesso antigo, sem preço como vigente.

## C13 Cupom

Benefício, anunciante, descrição, condições, validade, código se fornecido; opção copiar código somente se existir e funcionar. Ver anunciante/contato. Informar que uso depende das condições comerciais; sem resgate, contador, QR de validação ou carteira. Cupom expirado indisponível.

## C14 Evento

Imagem, título, data/horário e período, local/endereço, organizador, descrição, condições de acesso (gratuito, pago, não informado), valor se cadastrado, link externo de informações/ingresso quando válido. Ver organizador, Como chegar quando localização válida. Sem venda, reserva ou check-in. Eventos em andamento podem permanecer até o término; passados saem das listas.

## C15 Cidade

Folha/modal com cidades ativas, seleção atual e confirmar/fechar. Se apenas Passos disponível, mostrar como única opção; não criar cidades falsas. Alteração invalida dados da cidade anterior, retorna contexto seguro.

## C16 Ajuda

Informações de suporte e canais oficiais configurados; sem bot IA. Se canal não configurado, não inventar contato nem link. C17 Sobre/Termos/Privacidade: conteúdo institucional versionado, dados oficiais fornecidos pela responsável antes de lançamento. C18 Listagem reutilizável: título, contexto, filtros aplicáveis, cards e paginação; não duplicar dados de origem.

## Critérios específicos

Navegação completa dos sete fluxos públicos (03); nenhum elemento sem ação; nenhum conteúdo fora da cidade; fallback de imagem; nome de categoria legível; mapa e lista equivalentes; acessibilidade por leitor de tela; busca e retorno preservam estado; oferta/cupom/evento vencidos indisponíveis; não exigir login em nenhuma rota pública.
