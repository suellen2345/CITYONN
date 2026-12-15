# CITYONN — Requisitos (1ª etapa)

> **Fonte única de verdade do produto.** Salvar como `frontend/docs/requisitos.md`,
> junto de `frontend/docs/design-8-telas.jpg`.
> Processo, Git e segurança ficam nos `AGENTS.md`; tecnologia e comandos, no
> `frontend/AGENTS.md`. Em conflito entre a imagem de referência e este
> documento, **este documento vence**. O que estiver em "Fora do escopo" ou
> "Futuro" não deve ser implementado, mesmo que apareça na imagem.

## Como este documento evolui

Este documento ? a fonte de verdade do produto e descreve o escopo atual, n?o um limite permanente. Ele evolui junto com o app:

- Funcionalidade nova pedida explicitamente numa tarefa entra aqui na mesma tarefa, na se??o correspondente, antes ou junto do c?digo.
- Item de "Fora do escopo" ou "Futuro" s? sai dessas se??es por decis?o expl?cita registrada aqui, com a data.
- Dados de exemplo s?o seed fict?cio, registrados como seed; nunca s?o apresentados como dado real.
- O que j? foi implementado ? marcado como tal; o que ? regra de uma fase (ex.: somente mock) vale at? a tarefa que iniciar a fase seguinte atualizar esta se??o.

## 1. Visão

CITYONN — "Tudo em um só lugar": aplicativo de **divulgação de ofertas e
comparação de preços** entre estabelecimentos de uma cidade. Não se compra
nada dentro do app nesta etapa; a compra acontece na loja.

- Lançamento somente em **Passos-MG**, com modelo de dados preparado para
  várias cidades. Toda listagem pública filtra pela cidade selecionada.
- Cidade escolhida por **seletor manual** nesta etapa (detecção por GPS é
  futuro; latitude/longitude já ficam guardadas no cadastro da empresa).
- **Consumidor navega sem conta.** Conta existe para lojista e administrador.
  O papel `consumidor` existe no banco para o futuro, sem interface nesta etapa.
- Anúncio das empresas é **gratuito** nesta etapa; não há cobrança no app.

## 2. Fora do escopo (não implementar)

Carrinho, checkout, pedidos, carteira, saldo, cashback, plano premium,
endereços salvos, pagamento de compra, comissões, entregas, agendamento
(de beleza, eventos ou retirada), cobrança das empresas, favoritos,
notificações funcionais, avaliações enviadas por usuários, site
institucional, publicação nas lojas (Play Store/App Store) e agente de IA
de suporte. Suporte é por WhatsApp (botão/link).

## 3. Consumidor

1. Ver a cidade selecionada e somente os anúncios daquela cidade.
2. Trocar a cidade manualmente.
3. Navegar pela grade, com Em Alta primeiro e depois as 12 categorias nesta ordem: Supermercados, Lojas, Serviços,
   Farmácias, Restaurantes, Pet Shops, Construção, Moda, Eletrônicos, Móveis,
   Beleza, Eventos.
4. Buscar produtos, lojas e promoções.
5. Comparar o preço de um mesmo produto entre estabelecimentos: preço e loja
   de cada um, ordenado do mais barato ao mais caro, destaque "Mais barato"
   no menor preço e opção de ver todas as lojas.
6. Ver ofertas do dia e promoções, sempre com preço promocional e validade.
   Promoção vencida não aparece para o consumidor.
7. Ver cupons de desconto como divulgação (card do cupom); resgate/validação
   de cupom não faz parte desta etapa.
8. Ver a página de um estabelecimento e seus anúncios/ofertas.
9. Tela Em Alta como vitrine de categorias e ofertas em destaque.
10. Área de Beleza: profissionais e empresas anunciando, sem agendamento.
11. Eventos da cidade publicados pelas empresas, sem agendamento nem venda
    de ingresso.
12. Tela de localização com mapa ilustrativo nesta fase do front-end;
    mapa real com pontos dos comércios é etapa posterior.

## 4. Lojista / estabelecimento

1. Cadastro da empresa com: nome, categoria(s), cidade, endereço, WhatsApp,
   nome do responsável, e-mail e senha. Autônomo/pessoa física pode anunciar;
   documento (CPF/CNPJ) é opcional nesta etapa.
2. Empresa pode pertencer a **mais de uma categoria**.
3. Empresa nasce com status **pendente** e só aparece no app após aprovação
   do administrador. Status possíveis: `pendente`, `aprovado`, `suspenso`.
4. Login e área da empresa; lojista só edita o próprio estabelecimento,
   seus anúncios e suas promoções.
5. CRUD de anúncios: nome, descrição, imagem e preço.
6. CRUD de promoções: preço promocional, início, fim e encerramento manual.
7. Publicar cupons (divulgação) e eventos.
8. A própria empresa mantém preços atualizados; o app exibe loja de origem
   e validade para deixar claro de quem é cada preço.

## 5. Administrador

1. Login separado dos demais perfis.
2. Painel para acompanhar e controlar cadastros e dados da plataforma.
3. Aprovar, suspender e reativar empresas.
4. Gerenciar estabelecimentos, anúncios, promoções, categorias e cidades.
5. Categorias são dados editáveis pelo admin, não lista fixa no código.

## 6. Regras de negócio e modelo de dados

- **Produto de catálogo ≠ anúncio da loja.** O anúncio (`Listing`) pode ter
  vínculo opcional com um produto de catálogo (`catalog_product_id`) e guarda
  sempre o nome normalizado. A comparação agrupa anúncios ativos da mesma
  cidade por esse vínculo ou, sem vínculo, pelo nome normalizado.
- Entidades: `User` (papéis `admin`, `lojista`, `consumidor`), `City`,
  `Category`, `Establishment` (dono, cidade, endereço, latitude, longitude,
  WhatsApp, logo, status), `EstablishmentCategory`, `CatalogProduct`,
  `Listing`, `Promotion`. Cupons, eventos e banners são tabelas simples
  ligadas ao estabelecimento, quando entrarem.
- "Ofertas do dia" = promoções vigentes hoje na cidade selecionada.
- Banner da home nesta etapa é o institucional ("Compare preços e
  economize!"); gestão de banners publicitários é futuro.
- Upload de imagem: validar tipo e tamanho, gerar versão reduzida para
  listagem e guardar a original.
- Conteúdo inicial de desenvolvimento/teste é fictício (seed/mock);
  conteúdo real entra pelo cadastro dos lojistas e do admin.

## 7. Front-end ? telas e comportamento

Stack: React Native + Expo + TypeScript, conforme `frontend/AGENTS.md`.
Estado atual: dados mockados (seed). A troca pela API acontece na etapa de integra??o, sem alterar as telas.

### Regras de conteúdo

- Usar somente dados registrados neste documento ou no seed; dado de exemplo novo entra primeiro como seed registrado.
- Sem dado, mostrar estado vazio ("Nenhuma oferta no momento.").
- As fotos ilustrativas de produtos, categorias e eventos são empacotadas
  com o app, sem carregamento externo. Nas grades de categorias, use ícones.
  Quando não há foto, use um ícone.
  Avatares usam círculos com iniciais. Interface toda em pt-BR e sem emoji.

### Identidade visual

- Fundo `#0A0A0A`, cards `#1A1A1A`, cantos bem arredondados.
- Vermelho em gradiente `#E10600` → `#FF2A1F` (botões, banners, destaques).
  Texto branco, secundário cinza claro.
- Amarelo `#FFC400` em cupom, no banner "Anuncie" e no botão "Ver ofertas"
  dos banners de categoria; manter as estrelas amarelas da Beleza. Verde `#22C55E` só no
  selo "Mais barato"; azul `#2563EB` só em "Comparar" e "Ver todas as lojas".
- Tema em um único lugar; componentes reutilizáveis (cabeçalho, barra
  inferior, grade de categorias, card de oferta, título de seção, linha de
  preço), sem duplicar código entre telas.

### As 8 telas principais e as páginas de categorias

Barra inferior: **Início, Pesquisar, Ofertas, Localização, Mais**
(na imagem é Favoritos/Carteira — substituído de propósito).
As telas principais da barra inferior não exibem botão de voltar. O botão
fica nas telas abertas pela grade, como Em Alta e as páginas de categoria.

1. **Splash** — logo CITYONN (CITY branco, ONN vermelho), "Tudo em um só
   lugar!", "Compre • Compare • Economize", botão "Entrar no app" → Home.
2. **Home (Início)** — topo com logo, "Passos - MG", avatar "V"; botões
   Entrar/Cadastrar-se apenas visuais, com rotas pendentes; banner "Compare preços e economize!"
   - "Encontre o menor preço perto de você."; busca "O que você deseja
     procurar?" filtrando as ofertas do mock; grade com Em Alta na primeira
     linha, ocupando as quatro colunas, seguido das 12 categorias em três
     linhas de quatro, cada categoria com sua própria página;
     "Ofertas do Dia": Pizza R$ 29,90, Hambúrguer R$ 19,90,
     Refrigerante R$ 6,99.
3. **Ofertas e Cupons (Ofertas)** — abas Ofertas/Cupons funcionais; banner
   "OFERTAS IMPERDÍVEIS" + "Até 70% OFF"; Pizza Grande R$ 22,90 (-50%),
   Hambúrguer R$ 24,90 (-40%), Smart TV 55" R$ 1.999 (-45%); card "Cupons de
   Desconto / Use cupons e economize ainda mais!" com "Ver cupons →".
   Aba Cupons mostra só esse card, sem inventar cupom.
4. **Comparação de Preço (Pesquisar)** — banner "Compare e economize de
   verdade!"; busca "Digite o produto..."; Arroz 5kg + botão "Comparar";
   Atacadão R$ 22,90 (selo verde "Mais barato"), Carrefour R$ 24,90,
   Extra R$ 26,50; botão azul "Ver todas as lojas →"; "Compra nesse preço":
   Detergente R$ 2,99 (-40%), Leite R$ 3,49 (-35%).
5. **Em Alta** — chips Todos/Lojas/Serviços/Mais (estado visual); grade de
   2 colunas: Supermercados, Farmácias, Restaurantes, Pet Shops, Construção,
   Moda, Eletrônicos, Móveis; "Ofertas em Alta": Shampoo R$ 14,90 e banner
   "Bar, Restaurante e Lanchonete — Pega já o seu!".
6. **Beleza** — abas Profissionais/Empresas visuais; banner "Cuide de você!"
   - "Beleza e bem-estar em um só lugar." + "Ver ofertas →"; Salão Bella
     Style R$ 50,00 (4.8), Espaço da Beleza R$ 60,00 (4.7), Studio Estética
     R$ 70,00 (4.9), com estrela amarela; banner roxo "Eventos — Shows,
     Festas e Muito Mais!".
7. **Minha Localização (Localização)** — mapa falso desenhado com Views
   (grade de ruas, pins vermelhos, círculo azul), sem API de mapa; card
   "Passos - MG / Você está aqui!"; evento Dourada FG, "Dia 05 de Dezembro",
   "Show ao vivo!", "Ver detalhes →"; banner amarelo "Anuncie no CITYONN /
   Divulgue sua empresa!" com "Anunciar Agora →".
8. **Mais** — perfil "Visitante / Passos - MG"; lista: Anuncie sua empresa,
   Cupons de Desconto, Notificações, Ajuda e Suporte, Sobre o CITYONN.
   Itens apenas visuais nesta fase.

### Template das categorias implementadas

As 12 páginas de categoria estão implementadas com um único componente em
três variantes. Todas usam o banner da categoria com "Ver ofertas →" em amarelo.

- **Empresas** (Supermercados, Lojas, Farmácias, Restaurantes, Pet Shops,
  Construção, Moda, Eletrônicos e Móveis): lista "Empresas em destaque" sem
  abas. A seção "Ofertas" só aparece quando há anúncios mockados da categoria.
- **Com autônomos** (Beleza e Serviços): abas Profissionais/Empresas com
  estado visual. A lista mantém os preços dos anúncios de serviço existentes.
  Somente Beleza mantém as avaliações com estrela e o banner roxo de Eventos.
- **Eventos**: lista sem abas, com o mesmo card de evento da Minha Localização.

Cards de empresa exibem iniciais, nome e "Passos - MG". Preço pertence ao
anúncio, inclusive nas listas de serviços. Os cards da lista de Beleza
preservam a apresentação aprovada dos anúncios com preço e nota.
O card de empresa pode receber um callback com o ID da empresa e fica sem
ação de toque nesta fase. Quando não há conteúdo, exibir "Nenhuma oferta no momento.".

### Interações permitidas (só estas)

Trocar de tela pela barra inferior, voltar, abrir Em Alta pelo primeiro item
da grade ou abrir a página própria de uma categoria,
abas Ofertas/Cupons, abas Profissionais/Empresas e chips do Em Alta (estado visual), busca da Home
filtrando o mock, "Entrar no app" da Splash. Qualquer outro botão é visual:
sem ação, sem modal, sem tela nova.

## 8. Requisitos não funcionais

- Autenticação e permissões por perfil no back-end; o cliente nunca é a
  única camada de segurança e não acessa banco privado diretamente.
- Validação de entrada/saída e proteção das áreas administrativas.
  Sem auditoria ou certificação de segurança nesta etapa.
- LGPD: dados fictícios em desenvolvimento/teste; política de privacidade
  e termos são pré-requisito para publicação nas lojas, fora do código.
- Entrega de validação é APK/build de teste; publicação nas lojas é etapa
  posterior, com contas de desenvolvedor e formulários próprios.
- Repositórios tratados como privados para efeito de sigilo; nenhum segredo
  versionado, conforme os `AGENTS.md`.
- Não são requisitos nesta etapa: metas de desempenho/escala, offline,
  idiomas além de pt-BR, backup/recuperação, monitoramento e SLA.

## 9. Futuro (registrado, não implementar)

Conta de consumidor com favoritos e notificações; mapa real e GPS; resgate
de cupom com validação; banners publicitários gerenciáveis; cobrança das
empresas e planos; site institucional com link para baixar o app;
publicação nas lojas; novas cidades além de Passos-MG; agente de IA de
suporte.

## 10. Critérios de aceite

- [ ] Oito telas principais e 12 páginas de categoria com um template
      compartilhado nas variantes Empresas, Com autônomos e Eventos
- [ ] Abas Profissionais/Empresas apenas em Beleza e Serviços. Empresas em
      destaque e seção de ofertas condicional nas categorias de empresas.
      Eventos usa o card da Minha Localização
- [ ] Cards de empresa com iniciais, nome e cidade, sem preço ou avaliação.
      Preços de anúncios de serviço mantidos em Beleza e Serviços, com as
      avaliações existentes apenas em Beleza. Toque sem navegação
- [ ] Botão "Ver ofertas" amarelo nos banners de categoria. Banner roxo
      preservado apenas em Beleza entre as páginas de categoria
- [ ] Nenhum item da seção 2 implementado em lugar nenhum
- [ ] Dados da seção 7 preservados nas telas principais. Categorias usam o seed
      inventariado, sem inventar empresa, produto, preço ou avaliação
- [ ] Barra inferior: Início, Pesquisar, Ofertas, Localização, Mais
- [ ] Troca entre as telas principais pela barra inferior, com botão de
      voltar em Em Alta e nas páginas de categoria
- [ ] Nenhuma chamada de rede, carregamento de imagem externa ou emoji nesta fase
- [ ] Lojista cadastra empresa/anúncio/promoção e promoção vencida some
      para o consumidor (quando o back-end entrar)
- [ ] Mesmo produto em duas lojas aparece agrupado, mais barato destacado
- [ ] Admin aprova/suspende empresa e ela aparece/some no app
- [ ] Lojista não edita anúncio de outra loja
- [ ] Validações do `frontend/AGENTS.md` executadas e relatadas

## Apêndice — Seed de exemplo das categorias

Dados fictícios de desenvolvimento, a serem substituídos pelo cadastro real
de lojistas. O inventário registra os nomes que já existiam no mock das
páginas de categoria.

| Categoria     | Empresas no seed                                     |
| ------------- | ---------------------------------------------------- |
| Supermercados | Mercado Santa Clara, Supermercado do Vale            |
| Lojas         | Vitrine das Utilidades, Loja Nova Estação            |
| Serviços      | Conserto Rápido, Oficina do Bairro                   |
| Farmácias     | Farmácia Jardim, Drogaria Boa Praça                  |
| Restaurantes  | Restaurante Panelinha, Bistrô da Praça               |
| Pet Shops     | Pet Quintal, Pata e Companhia                        |
| Construção    | Casa da Obra, Depósito Prumo                         |
| Moda          | Moda da Rua, Linha Urbana                            |
| Eletrônicos   | Ponto Digital, Conecta Passos                        |
| Móveis        | Madeira & Casa, Canto Móveis                         |
| Beleza        | Salão Bella Style, Espaço da Beleza, Studio Estética |
| Eventos       | Luz de Festa, Cenário Festivo                        |

Luz de Festa e Cenário Festivo são fornecedores. O evento exibido na
categoria é Dourada FG, já disponível na Minha Localização.

## 11. Navegação do protótipo (15/12/2026)

Esta seção atualiza as interações e os critérios da seção 7 para a fase mockada.

- Entrar abre o login demonstrativo de lojista. Cadastro e atalhos de divulgação abrem o mesmo formulário demonstrativo, com várias categorias e documento opcional. O resultado Pendente fica fora do catálogo.
- Pesquisar permite escolher produto, comparar preços e expandir cotações. A busca no Início segue filtrando ofertas do dia.
- Ver cupons e o atalho de Mais abrem Cupons em Ofertas, com estado vazio no seed atual. Os banners de categoria abrem as ofertas vinculadas a ela.
- Em Alta filtra a grade e abre as categorias existentes. Beleza abre Eventos pelo banner. Cards de empresa, linhas de preço e cards de evento abrem detalhes por ID. Localização oferece escolha manual da cidade do seed.
- Mais abre Ajuda e Sobre. Atendimento por WhatsApp depende de contato oficial. Notificações fica indisponível.
- Seed: dourada-fg identifica o evento existente. Conserto Rápido e Espaço da Beleza são profissionais, e Oficina do Bairro, Salão Bella Style e Studio Estética são empresas fictícias para fins de filtro.
- Autenticação real, painéis de gestão, novos municípios e os itens das seções 2 e 9 ficam fora desta entrega.
