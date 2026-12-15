# CITYONN — Design System (Opção D: Dynamic Editorial Tech-Dark)

> Salvar como `frontend/docs/design-system.md`, junto da imagem
> `frontend/docs/design-opcao-d.jpg`.
> Este documento é a fonte de verdade **visual**. Escopo e comportamento
> continuam em `docs/requisitos.md`; em conflito, os requisitos vencem —
> em especial, elementos de compra que aparecem na imagem de referência
> (carrinho, Favoritos, Carteira, Meus Pedidos, cashback, Cliente Premium,
> saldo, endereços) **não** são implementados.

## Marca

Use `assets/images/cityonn-splash.png` na abertura e
`assets/images/cityonn-header.png` nos cabeçalhos que exibem a marca.

## Direção

Tech-dark editorial, com energia de esporte e comércio: fundo quase preto,
superfícies grafite com borda fina, vermelho vivo como acento, títulos
fortes em caixa alta nos banners, preços em destaque. Menos gradiente e
menos brilho que a versão anterior; mais contraste, respiro e hierarquia.

## Tokens

| Token             | Valor     | Uso                                               |
| ----------------- | --------- | ------------------------------------------------- |
| `background`      | `#0B0B0F` | fundo das telas                                   |
| `surface`         | `#14141B` | cards, campos, barra inferior                     |
| `surfaceElevated` | `#1C1C26` | card sobre card, chip inativo                     |
| `border`          | `#26262F` | borda fina de cards e campos (1px)                |
| `primary`         | `#E50914` | botões principais, aba ativa, ícones de categoria |
| `primaryBright`   | `#FF2A1F` | preço em destaque, selo de desconto               |
| `textPrimary`     | `#FFFFFF` | títulos e texto principal                         |
| `textSecondary`   | `#A7A7B3` | subtítulos, placeholders                          |
| `success`         | `#22C55E` | somente "Mais barato" e o menor preço             |
| `warning`         | `#FFC400` | somente cupom e banner "Anuncie"                  |

- Gradiente vermelho só dentro dos banners promocionais, nunca em botão,
  card ou fundo de tela.
- Azul sai da identidade: "Comparar" e "Ver todas as lojas" passam a
  vermelho/texto vermelho, como na referência.

## Forma e espaçamento

- Raio: cards e campos `16`, botões `12`, chips e selos `999` (pílula).
- Borda de 1px `border` em todo card/campo; sem sombra pesada.
- Padding lateral da tela: `20`. Espaço entre seções: `24`.
  Espaço interno de card: `16`.
- Barra inferior: fundo `surface`, borda superior `border`, ícone + rótulo,
  ativo em `primary`, inativo em `textSecondary`.
  Itens continuam: **Início, Pesquisar, Ofertas, Localização, Mais**.

## Tipografia

- Fonte do sistema (ou a já usada no projeto), pesos 400/600/800.
- Banner: 800, caixa alta, entrelinha apertada.
- Título de seção: 700, ~17px. Título de tela: 700, ~17px, centralizado.
- Preço: 800, `primaryBright`; menor preço da comparação em `success`.
- Rótulo de categoria: 500, ~11px, sem truncar — se não couber, reduz a
  fonte ou quebra em duas linhas, nunca corta com reticências.

## Componentes

- **Botão primário:** fundo `primary`, texto branco 700, raio 12.
- **Botão secundário:** fundo transparente, borda `primary`, texto `primary`.
- **Campo de busca:** fundo `surface`, borda `border`, raio 14, ícone de
  lupa em `textSecondary`, placeholder em `textSecondary`.
- **Grade de categorias:** 4 colunas, célula `surface` com borda, ícone de
  linha em `primary` (~24px), rótulo abaixo.
- **Card de oferta (lista):** imagem à esquerda (raio 12), nome, preço
  abaixo em `primaryBright`, selo de desconto em pílula `primary` à direita.
- **Card de oferta (carrossel):** imagem no topo, nome e preço abaixo.
- **Linha de comparação:** logo/avatar da loja à esquerda, nome, selo verde
  "Mais barato" sob o nome quando for o menor, preço à direita (verde no
  menor, branco nos demais), seta discreta.
- **Abas:** contêiner `surface` com borda, aba ativa fundo `primary` texto
  branco, inativa texto `textSecondary`.
- **Lista "Mais":** um único card `surface` com linhas separadas por borda,
  ícone em `primary`, texto branco, seta em `textSecondary`.
- **Ícones:** somente ícones de linha do conjunto já usado no projeto,
  traço consistente. Sem emoji.

## O que NÃO copiar da imagem de referência

Carrinho no topo e badge, Favoritos e Carteira na barra inferior, Meus
Pedidos, Meus Favoritos, Minha Carteira/saldo, Cupons e Cashback,
Endereços, Cliente Premium, foto/nome/e-mail de pessoa real no perfil e o
rótulo "Categories" em inglês (é "Categorias"). A imagem manda no visual;
o escopo quem manda é `docs/requisitos.md`.
