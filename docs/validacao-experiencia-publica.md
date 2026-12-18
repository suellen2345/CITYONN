# Validação da experiência pública — Fase 6.4

## Ambientes

| Plataforma | Cobertura | Evidência                                                                                                                                        |
| ---------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web        | Parcial   | Windows, Edge Chromium via Playwright e Expo Metro local. Home e Ofertas em 320 × 844, 390 × 844 e 768 × 844. Jornadas interativas em 390 × 844. |
| Android    | Pendente  | ADB disponível, sem dispositivos conectados. Emulador ausente no PATH e SDK ausente no caminho padrão inspecionado.                              |
| iOS        | Pendente  | Host Windows, sem simulador iOS ou dispositivo disponível para teste.                                                                            |

Em Android e iOS ficam pendentes Splash, gestos e botão de retorno, áreas seguras, barras do sistema, teclado, rolagem nos dois eixos, imagens e fallback, estado das abas e transição de segundo plano. Também ficam pendentes a escala do sistema e a leitura com TalkBack e VoiceOver.

## Rolagem e pintura

As duas imagens da Fase 6.3 exibem lacunas com elementos isolados. No Edge, Home e Ofertas foram percorridas em cada largura com oito incrementos de 85 px, um salto de roda de 1.400 px e atribuição programática a 1.020 px. Antes das capturas, a execução aguardou 300 ms após a rolagem, a resolução da decodificação das imagens, as fontes e dois quadros de animação.

As capturas rápidas de Home em 320 px e Ofertas em 390 px mostram as mesmas sequências de cards das imagens antigas, com mídias, textos e selos completos. A altura do corte inicial varia cerca de 32 px. Ambas as telas usam o `ScrollView` compartilhado, sem lista virtualizada ou configuração explícita de recorte nessa superfície. Os cartões observados combinam fotos locais e ícones de fallback. As lacunas antigas também abrangiam textos e fundos, portanto a hipótese de atraso apenas na mídia é insuficiente.

O defeito visual ficou sem reprodução após estabilização. A hipótese de captura transitória de pintura ou composição no React Native Web segue plausível. O material antigo não registra quadros nem condições suficientes para determinar a causa. A investigação não justificou mudar recorte, virtualização, imagens ou layout.

Os PNGs locais estão em `.playwright-mcp/capturas-fase-6-4/`, na raiz do workspace. Para comparar com as imagens originais, use `320-home-rapida.png` e `390-ofertas-e-cupons-rapida.png`. Há também evidências de rolagem programática nas três larguras.

## Acessibilidade

A inspeção da árvore Web confirmou nomes para as abas, a busca, o botão de limpar e o retorno. Foram observados estados de seleção, expansão e desabilitação, além de rótulos de demonstração na Home e no mapa. O design system estabelece alvos de 48 × 48. A revisão de contraste desta fase usou as medições da revisão integrada como referência. A certificação de foco, contraste e dimensões em todos os controles permanece pendente.

Antes da correção, o nome do link da oferta continha apenas o título. Os preços mostrados no conteúdo da árvore apareciam em sequência, sem explicitar o significado de cada valor. O cartão interativo agora reúne anunciante, preço anterior, preço da oferta, desconto e validade em um único nome, com os elementos internos redundantes ocultos da árvore acessível. O componente de preço também fornece rótulos para esses valores quando apresentados separadamente. A apresentação visual conserva o preço riscado e o destaque promocional.

O Edge confirmou o novo nome e o contorno visível ao focar um cartão promocional em 320 px. A evidência está em `320-oferta-foco.png`. Na amostra em 320 px com fonte ampliada a 150% por CSS, os elementos visíveis com papel de botão ou aba nas telas Ofertas, Explorar, Mais, perfil e busca atingiram 48 × 48. Títulos, anunciante, datas e preços de Ofertas quebraram linha. Os rótulos visuais de Explorar e Ofertas ficaram abreviados na barra inferior, com nomes completos na árvore. O ajuste por CSS tem cobertura parcial. Falta medir o efeito da escala nativa e validar uma adaptação da barra em dispositivo.

## Regressão e estabilidade

| Jornada Web                                                     | Resultado observado em 390 × 844                                                                                                                                              |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home → Explorar → Supermercados → Produto → Anunciante          | Concluída, com retorno ao produto.                                                                                                                                            |
| Busca global → Resultados → Filtros → Página seguinte → Produto | Concluída, com retorno à página 2. A execução abriu e fechou os filtros e selecionou o tipo Produtos.                                                                         |
| Categoria → Busca contextual → Filtros → Perfil                 | Concluída em Serviços, com retorno à categoria.                                                                                                                               |
| Ofertas → Filtros → Promoção → Anúncio                          | Concluída com filtro de Supermercados.                                                                                                                                        |
| Cupons → Detalhe → Anunciante                                   | Concluída com o cupom do Empório Ipê de Papel.                                                                                                                                |
| Agenda → Evento → Organizador                                   | Concluída pela Feira de Objetos de Papel.                                                                                                                                     |
| Mapa ilustrativo → Perfil                                       | Concluída, com retorno ao mapa.                                                                                                                                               |
| Comparar preços → Produto catalogado → Estabelecimento          | Concluída com leite integral e Mercado Santa Clara.                                                                                                                           |
| Mais → Cidade → Institucional                                   | Concluída com Passos, Sobre e a informação de privacidade.                                                                                                                    |
| Alternância das cinco abas                                      | Parcial. Confirmada a seleção de Cupons ao voltar para Ofertas após visitar as cinco abas. A preservação de uma pilha aninhada em cada aba ainda precisa de teste individual. |

- A projeção do catálogo atualiza a cada 30 segundos. A revisão do provedor confirmou limpeza do temporizador, guarda para respostas após desmontagem e descarte de projeções obsoletas. A transição de primeiro plano e a expiração em tempo real com detalhe aberto continuam pendentes.
- A suíte automatizada cobre identidade confirmada, empate, preços antigos, publicações encerradas e moderadas, indisponibilidade e exclusão de profissional sem localização pública no mapa. As decisões D22–D27 continuam em vigor.
- Na Web, o perfil Conserto Rápido apresentou canais de demonstração e omitiu o endereço comercial. O perfil da Loja Nova Estação abriu com os fallbacks do catálogo. Os contatos de demonstração do Mercado Santa Clara foram apresentados como texto, sem links de abertura externa. Arroz 5 kg exibiu empate e uma seção de preços desatualizados. A Smart TV de 55 polegadas exibiu o estado de preço informado. Os links do catálogo para promoção e cupom vencidos e evento encerrado retornaram estados de indisponibilidade.
- O Metro em modo local exibiu conteúdo indisponível ao abrir diretamente IDs inexistentes de promoção, cupom, evento, perfil e produto. A exportação estática só produz HTML para parâmetros disponíveis no build. O fallback para URLs antigas em hospedagem e a atualização de artefatos após expiração continuam pendentes.
- A instalação auxiliar do React Native DevTools registrou `spawn EPERM` no sandbox. O Metro conseguiu servir as páginas e os bundles Web.

## Expo Lint e verificações

O `npm run check` original chegou a `expo lint` e ficou em espera. Com `EXPO_DEBUG=1`, o Expo CLI 58.1.25 encontrou a configuração existente, satisfez o pré-requisito e chegou à delegação no gerenciador npm, que executa `npx eslint`. A espera reapareceu com a opção de cache desativada e npm em modo offline. A inspeção de linhas de comando dos subprocessos foi bloqueada pelo Windows. O ponto de espera foi isolado, com o motivo interno do subprocesso ainda indeterminado.

Os scripts `lint` e `lint:fix` passam a resolver o ESLint instalado pelo próprio npm e executar sobre `src`, o mesmo diretório identificado pelo Expo. O flat config, as regras, os ignores e a checagem do Prettier foram preservados. O Jest com processos paralelos precisou de execução fora da restrição de subprocessos do sandbox.

O `npm run check` concluiu com TypeScript, ESLint, Prettier e Jest. Os 91 testes existentes e o novo teste de regressão passaram em 19 suítes. A verificação `git diff --check` também passou.

## Critérios de conclusão e Fase 7

Para fechar a fase, validar em Android e iOS as jornadas, a fonte do sistema em 150%, a navegação assistiva e as transições do aplicativo. Repetir a revisão Web de foco e ampliação nos pontos sem cobertura e verificar links antigos na estratégia real de hospedagem. Usar as novas capturas estabilizadas como referência para investigar qualquer recorrência da falha visual. A prontidão para iniciar a Fase 7 permanece condicionada ao aceite dessas lacunas e à autorização para avançar.
