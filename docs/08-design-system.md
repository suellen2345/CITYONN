# 08 — Design system CITYONN

Direção aprovada como base refinável na prototipação: preto e vermelho, conteúdo em primeiro lugar, contraste, menos banners e consistência. Preservar arquivo oficial da marca; não redesenhar logo a partir de screenshots. O carrinho no símbolo oficial não é funcionalidade de compra.

## Tokens propostos

| Token         | Valor   | Uso                             |
| ------------- | ------- | ------------------------------- |
| primary       | #E10600 | ação principal e marca          |
| brandAccent   | #FF2A1F | destaque de marca               |
| accentText    | #FF5048 | links e seleção em fundo escuro |
| background    | #0A0A0A | fundo                           |
| surface       | #141414 | navegação/superfície            |
| card          | #1A1A1A | cards                           |
| elevated      | #262626 | campos/elevação                 |
| border        | #333333 | separação                       |
| textPrimary   | #F5F5F5 | texto                           |
| textSecondary | #B3B3B3 | informação complementar         |
| textMuted     | #A3A3A3 | metadados não críticos          |
| onPrimary     | #FFFFFF | texto em ação primária          |
| success       | #22C55E | sucesso/menor preço             |
| attention     | #FFC400 | cupom/atenção                   |
| info          | #60A5FA | informação/GPS                  |
| error         | #F87171 | erro/validação                  |

Contraste precisa de teste real: texto branco sobre vermelho mais claro pode não ser suficiente; ajustar tokens de interação sem perder marca. Não depender apenas de cor para status. Gradiente vermelho é opcional em banner, não regra de cada botão. Sem cores exclusivas por categoria, sem azul obrigatório na comparação.

## Tipografia, medidas e layout

Inter como proposta, com fallback nativo e logo próprio. Escala (unidades lógicas mobile): display 32 bold, página 24 bold, seção 18 semibold, card 16 semibold, body 16 regular, secundário 14, caption 12, preço 18–28 bold. Altura de linha confortável e escala acessível. Valores BRL pt-BR, datas dd/mm ou dd/mm/aaaa quando necessário.

Espaçamento 4,8,12,16,20,24,32,40,48. Margens 16, gap cards 12, seções 24, padding card 12–16. Raios campo/botão 12, card 16. Botão 48–52 de altura, toque mínimo 48×48. Respeitar safe area e teclado. Grade responsiva de 2 colunas para cards, categorias em 2–3 colunas conforme largura; não cortar palavras. Barra inferior 5 itens com ícone/rótulo e estado ativo.

## Componentes e contratos

| Componente               | Entrada / responsabilidade                                   | Estado e comportamento                              |
| ------------------------ | ------------------------------------------------------------ | --------------------------------------------------- |
| AppHeader                | variante marca, aba, interna ou busca; título, cidade, ações | voltar só com histórico; sem ícone duplicado        |
| BottomNavigation         | rotas e aba ativa                                            | acessível, preserva origem                          |
| SectionHeader            | título e destino opcional                                    | Ver todas somente se destino real                   |
| SearchBar                | termo, escopo, limpar                                        | foco, erro, loading; sem busca duplicada            |
| CategoryTile             | categoria, ícone, modelo                                     | abre categoria por ID                               |
| FilterChip / FilterSheet | filtros e seleção                                            | aplicar, limpar, estado ativo acessível             |
| SegmentedTabs            | opções disponíveis e ativa                                   | muda conteúdo, não só cor                           |
| PriceDisplay             | normal, efetivo, modo, confirmação                           | desconto/aviso coerentes, sem zero fictício         |
| ProductCard              | identidade ou anúncio, preço, contagem elegível              | abre produto; não agrupar indevidos                 |
| OfferCard                | item, anunciante, preço e validade                           | abre promoção                                       |
| EstablishmentCard        | nome, categoria, local/distância se válidos                  | abre perfil                                         |
| ServiceCard              | serviço, prestador e modo de preço                           | abre serviço                                        |
| CouponCard               | benefício, anunciante, validade                              | abre condições                                      |
| EventCard                | título, data, local, acesso                                  | abre evento                                         |
| MapMarker / MapPreview   | localização pública e seleção                                | pin/cluster, resumo sincronizado com lista          |
| ContactSheet             | canais válidos                                               | abre canal, permite fechar                          |
| ImageWithFallback        | mídia, proporção, descrição alternativa                      | fallback em ausência/erro                           |
| EmptyState / ErrorState  | mensagem e ação contextual                                   | limpar filtro, voltar, retry                        |
| LoadingSkeleton          | geometria do conteúdo                                        | sem placeholders eternos                            |
| FormField                | label, valor, ajuda, erro                                    | teclado adequado, foco e validação                  |
| Button / ConfirmDialog   | ação e prioridade                                            | normal, pressionado, disabled, loading, confirmação |

Cards verticais (grades), horizontais (listas) e compactos (resumos) compartilham entidade e regras; variar layout, não dados. Produto 1:1 com contain; capa comercial 16:9 com cover; evento/oferta 4:3 com cover quando apropriado. Mídia local no mock, upload autorizado em produção, fallback neutro com ícone/iniciais; não usar imagem de terceiros automaticamente. Uma biblioteca de ícones consistente (Lucide sugerida), sem emoji na interface. Imagens decorativas sem descrição redundante; imagens informativas com texto acessível.

## Interação

Primário vermelho, secundário superfície, contorno, link textual, destrutivo com confirmação. Um CTA principal por bloco. Feedback de erro próximo ao campo; não apagar formulário após falha; impedir submissão duplicada. Skeleton para carregamento inicial, refresh sem perder contexto; vazio contextual não é erro. Toast ou mensagem de sucesso somente após persistência confirmada. Modal/folha com foco, fechar e retorno. Mapa oferece alternativa em lista. Painel admin usa mesma marca mas pode adotar layout web funcional próprio.

## Validação visual

Testar tela estreita, fonte ampliada, modo teclado, textos longos, ausência de imagem, contraste, foco e toque. Sem conteúdo cortado, botão sobre barra do sistema ou scroll bloqueado. Refinamento em protótipo e comparação com arquivos oficiais quando fornecidos.

Na experiência pública, seleções usam contorno vermelho, superfície elevada e texto enfatizado. O preço compartilhado usa peso 700. A documentação da composição aplicada está na [revisão visual integrada](revisao-visual-integrada.md).
