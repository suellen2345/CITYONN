# Mapa e geolocalização

## Decisões aprovadas na Fase 7.1

1. Centralizar inicialmente na posição atual quando disponível e compatível com a cidade comercial.
2. Após a abertura da interface pública, verificar a permissão e explicar seu uso antes de solicitá-la.
3. Em caso de recusa, centralizar na cidade selecionada.
4. Mostrar anunciantes aprovados com endereço público e coordenadas válidas.
5. Selecionar um marcador para ver um resumo com acesso ao perfil.
6. Permitir exploração livre da cidade selecionada.
7. Permitir alternância entre mapa e lista.
8. Usar distância aproximada em linha reta.
9. Abrir trajetos em aplicativo externo.
10. Manter a cidade comercial selecionada quando a posição estiver fora dela.
11. Usar a posição temporariamente em memória, sem histórico.

## Implementação da Fase 7.1

A interface pública monta o provedor depois da Splash. Uma consulta inicial verifica a permissão. O aplicativo explica o benefício quando ela ainda está por decidir. «Agora não» dispensa o aviso na sessão. «Permitir localização» autoriza a solicitação do sistema. A aba Mapa oferece atualização explícita. Uma recusa ou bloqueio não provoca nova solicitação automática. Quando bloqueada, a interface orienta a revisão da permissão nos ajustes.

O controlador aceita um adaptador injetável e publica os estados inicial, verificando, não solicitada, concedida, negada, bloqueada, obtendo, disponível, desabilitada, indisponível e erro. A captura única fornece coordenadas, precisão quando disponível e instante. Cada operação invalida as respostas anteriores. O adaptador nativo usa expo-location em primeiro plano, com espera de até 15 segundos para a captura. Na Web, a API do navegador obtém consentimento e posição em uma única operação, inclusive quando a consulta prévia de permissão é indisponível. O acesso ocorre após a montagem no cliente e exige contexto seguro, como HTTPS ou localhost.

O catálogo segue como fonte única. A cidade pode definir centro, deltas de enquadramento e limites opcionais. Passos tem um retângulo aproximado de referência comercial. Ele não representa divisa administrativa. A posição dentro do retângulo serve de origem de proximidade e de centro inicial. Fora dele, o modelo sinaliza a situação e usa o centro comercial. Sem limites configurados, o modelo usa o centro da cidade e omite proximidade.

A projeção pública exige cidade ativa, perfil aprovado e disponível na mesma cidade, endereço preenchido, local público e confirmado e coordenadas finitas dentro dos intervalos geográficos. Ofertas e pontos temporários de eventos são independentes dessa projeção. Profissionais sem endereço público continuam na descoberta comercial por busca e categoria.

A distância Haversine usa o raio médio terrestre e é exibida como aproximação, em metros ou quilômetros. A ordenação usa distância, nome em português e ID como desempate. Sem origem compatível, usa nome e ID e omite distância. O catálogo mantém endereços fictícios identificados e exige origem explicitamente não demonstrativa para que uma localização possa ser candidata a trajetos.

A posição existe somente no estado em memória. O fluxo dispensa persistência, histórico, rastreamento, geocodificação reversa, envio a APIs próprias e logs de coordenadas.

## Integração cartográfica da Fase 7.2

A aba Mapa usa um contrato de região, posição, precisão, comandos de câmera e eventos de disponibilidade e mudança de região. Os adaptadores `.native.tsx` e `.web.tsx` traduzem esse contrato para Google Maps. Android e iOS usam `react-native-maps` 1.29.11, selecionado pelo Expo SDK 58. A Web carrega a Maps JavaScript API em um script sob demanda, com uma promessa compartilhada por página e monitoramento de autenticação. A exportação estática não consulta o DOM nem carrega o provedor.

O mapa abre assim que a aba ganha foco. O primeiro enquadramento usa a posição compatível já disponível ou o centro da cidade. Uma posição recebida depois habilita as distâncias e o comando Minha posição quando compatível, sem mover a câmera automaticamente. O usuário pode voltar ao centro da cidade ou centralizar em sua posição quando disponível. A câmera continua independente da projeção comercial e de novas posições. O mapa permanece montado ao mudar de aba quando a navegação conserva a tela. A troca de cidade inicia outra câmera. A precisão é mostrada com um círculo quando disponível. Controles da aplicação ficam fora da superfície cartográfica para preservar os controles e a atribuição do Google.

Enquanto o provedor carrega, a lista segue utilizável. Sem configuração, com falha de autenticação, rede ou carregamento, o mapa dá lugar a um aviso e a lista mantém as ações de perfil. No nativo, o adaptador aguarda a confirmação de carregamento das áreas do mapa e usa tempo limite como sinal de indisponibilidade. A posição continua em memória durante a sessão pública. O provedor externo pode processar informações relativas ao carregamento e à região visualizada.

## Ativação por plataforma

Depois de obter autorização para o ambiente, crie ou selecione um projeto Google Cloud. Para produção, associe a conta de faturamento aprovada e habilite apenas as APIs necessárias. Crie uma chave distinta por plataforma. Configure as variáveis em arquivos de ambiente ignorados pelo Git ou no ambiente do build.

| Plataforma | Variável                              | API e restrição                                                                                                               |
| ---------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Android    | `GOOGLE_MAPS_ANDROID_API_KEY`         | Maps SDK for Android. Restrinja pelo identificador do pacote e SHA-1 do certificado que assina o build testado ou publicado.  |
| iOS        | `GOOGLE_MAPS_IOS_API_KEY`             | Maps SDK for iOS. Restrinja pelo bundle identifier do build.                                                                  |
| Web        | `EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY` | Maps JavaScript API. Restrinja aos referenciadores HTTP dos domínios autorizados e ao localhost de teste quando aplicável.    |
| Web        | `EXPO_PUBLIC_GOOGLE_MAPS_WEB_MAP_ID`  | Necessário para Advanced Markers. Use um Map ID JavaScript próprio em produção. O DEMO_MAP_ID é reservado ao desenvolvimento. |

O Expo Go no Android usa a cartografia Google já incluída no cliente para testes. Builds Android e iOS do CITYONN usam as credenciais nativas próprias. O `app.config.js` preserva o `app.json` e aplica o plugin do react-native-maps com as chaves nativas. A configuração pública do Expo contém indicadores booleanos. Use os identificadores oficiais do projeto no ambiente de build antes de restringir as chaves. Gere um novo binário Android ou iOS após alterar as chaves. Para a Web, reinicie o bundler ou exporte novamente, pois a chave e o Map ID são embutidos no artefato. Essas chaves identificam aplicativos clientes e devem ser restritas. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) · [Restrições de chaves](https://developers.google.com/maps/api-security-best-practices) · [Map IDs](https://developers.google.com/maps/documentation/javascript/map-ids/get-map-id)

A interface CITYONN mantém o tema escuro. A cartografia usa o estilo padrão do provedor nesta fase. No nativo, uma fase posterior pode avaliar `customMapStyle` e estilos por Map ID, conforme o SDK e o renderizador. Na Web, avalie a opção de esquema escuro na criação da instância ou um estilo associado ao Map ID. As opções de esquema e estilo personalizado têm regras de compatibilidade dependentes do tipo de mapa. [Esquemas de cor Web](https://developers.google.com/maps/documentation/javascript/mapcolorscheme)

Antes de ativar a produção, confirme as tarifas e SKUs aplicáveis, defina quotas e alertas de uso e configure alertas de orçamento. Alertas de orçamento não limitam automaticamente o gasto. Para teste Web autorizado, o Google também oferece uma chave de demonstração com limites próprios. [Uso e faturamento da API Web](https://developers.google.com/maps/documentation/javascript/usage-and-billing) · [Gestão de custos](https://developers.google.com/maps/billing-and-pricing/manage-costs)

## Validação e continuidade

A validação automatizada cobre o contrato de câmera, ausência de credenciais, carregamento, falhas e deduplicação do script. A exportação estática gerou 2.748 rotas. Na Fase 7.2.1, a Maps JavaScript API real carregou com HTTP 200 via npm run web e renderizou cartografia de Passos no Edge. A superfície mediu 288 × 232 px em uma viewport de 320 × 844 e 358 × 232 px em 390 × 844. As imagens de tiles e a atribuição do Google ficaram visíveis, sem rolagem horizontal. A recusa e a geolocalização simulada foram separadas da cartografia real. Não foi possível concluir o percurso determinístico de geolocalização no navegador por conflitos com o estado persistente de permissões e pelo erro HTTP 500 das rotas dinâmicas do Expo Router nesta sessão. O gesto de roda sem modificador exibiu a orientação do Google para Ctrl+roda. Os botões de recentralização funcionaram e uma instância permaneceu durante a navegação entre abas e o retorno à cidade. Ainda não foram validados o zoom por gesto no dispositivo, a movimentação por toque, a posição simulada dentro e fora da região nem a integração nativa. A validação nativa e a validação de produção permanecem pendentes. As chaves Demo servem somente à prototipação, sujeitas a cotas diárias, e não devem ser usadas em produção.

## Experiência comercial da Fase 7.3

Mapa e Lista usam a mesma projeção de localizações públicas da cidade ativa. Cada marcador tem a identidade da unidade e do anunciante. O catálogo demonstrativo fornece IDs de unidade. Registros anteriores sem ID usam a combinação de cidade, anunciante, endereço e coordenadas. A seleção de qualquer unidade abre o perfil existente do mesmo anunciante. Pontos próximos ou coincidentes continuam disponíveis individualmente na Lista. O primeiro enquadramento aproxima o conjunto comercial existente e preserva o centro decidido pela geolocalização. O comando Centro da cidade recupera a região de referência.

A busca contextual normaliza acentos, maiúsculas e espaços. Ela compara termos com nome, categoria, subcategoria e endereço público. O filtro de subcategoria pertence à categoria escolhida. A Lista apresenta todas as unidades filtradas da cidade, independentemente dos limites visíveis no mapa. Posição compatível habilita ordenação e distância aproximada por Haversine. Sem posição compatível, a ordenação é alfabética. Os desempates usam IDs do anunciante e da unidade.

O cartão selecionado reúne logo ou iniciais, nome, categorias, endereço público e distância quando disponível. Ver perfil navega na pilha do Mapa. A mesma seleção aparece na unidade correspondente da Lista e é descartada quando a unidade sai do conjunto exibido. Busca, filtros e câmera permanecem ao alternar os modos e ao voltar do perfil. O cartão e os controles do aplicativo ficam fora da superfície do provedor.

A Web carrega a biblioteca `marker` sob demanda no canal `quarterly`. Os Advanced Markers reutilizam elementos por ID, sinalizam seleção também com um símbolo e respondem ao evento `gmp-click`. O adaptador libera elementos e listeners removidos. Android e iOS usam marcadores do `react-native-maps`. A Lista continua acessível se faltar chave, se a cartografia falhar ou se o provedor não oferecer marcadores. O aviso de região vazia considera a câmera e mantém a Lista disponível. [Advanced Markers](https://developers.google.com/maps/documentation/javascript/advanced-markers/start) · [Marcadores acessíveis](https://developers.google.com/maps/documentation/javascript/advanced-markers/accessible-markers)

Como chegar exige uma unidade pública e confirmada, coordenadas válidas, perfil presente na projeção aprovada da cidade e uma unidade explicitamente real. O link HTTPS para trajetos envia apenas o destino. Unidades demonstrativas exibem sua identificação e omitem essa ação. A posição do consumidor permanece temporária em memória, sem persistência, logs ou requisições em segundo plano. [URLs do Google Maps](https://developers.google.com/maps/documentation/urls/get-started)

### HTTP 500 e validação

Os registros da Fase 7.2.1 mostram HTTP 500 em `/mapa` com e sem query na mesma sessão do Metro. Na sessão independente desta fase, `/mapa` e `/estabelecimentos/atacadao` responderam HTTP 200 com e sem query. O erro histórico não foi reproduzido e a causa específica permanece indeterminada. Os resultados afastam uma dependência simples dos parâmetros. A navegação mantém as rotas existentes.

| Plataforma | Cobertura da fase                                                                                                                                                                                                                                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web        | Edge Chromium em 320 × 844 e 390 × 844. Cartografia real com Map ID de demonstração, marcadores comerciais fictícios, busca e filtros, alternância, teclado e retorno do perfil. Contextos independentes aplicaram permissão negada e posições determinísticas dentro e fora da região. A falha do provedor foi induzida pelo bloqueio da requisição do script em contexto separado. |
| Android    | Marcadores implementados e verificados pelo TypeScript. O ADB não encontrou dispositivo conectado.                                                                                                                                                                                                                                                                                   |
| iOS        | Marcadores implementados e verificados pelo TypeScript. Host Windows sem ambiente iOS disponível.                                                                                                                                                                                                                                                                                    |

As capturas Web foram gravadas localmente em `.playwright-mcp/capturas-fase-7-3/`, na raiz do workspace. O check do frontend aprovou 126 testes em 28 suítes. A exportação Web sem credenciais gerou 2.748 arquivos HTML. A abertura externa de trajetos foi exercitada com mocks, pois o catálogo desta fase contém somente unidades fictícias.

Nos dois tamanhos, Ctrl+roda alterou o zoom, o arraste com mouse moveu a câmera e Minha posição voltou ao ponto simulado. A alternância entre os modos preservou a instância e os valores de câmera. Enter ativou o marcador focado. Com ampliação de fonte a 150% por CSS, a página permaneceu sem rolagem horizontal. Zoom por pinça e movimentação por toque seguem pendentes em dispositivo.

Para a Fase 7.4, validar permissões, gestos por toque, áreas seguras, fonte ampliada, TalkBack e VoiceOver em dispositivos com builds configurados. Antes de ampliar o catálogo, medir a sobreposição em diferentes níveis de zoom. A Lista continua sendo o acesso a pontos coincidentes. Avaliar virtualização da Lista e agrupamento visual de marcadores quando a densidade justificar.

## Fase 7.4 — Validação integrada e estabilização

A referência inicial foi a branch `main` limpa em `2e3030f`, com a implementação comercial de `47e8f23`. A auditoria confirmou o uso do catálogo da cidade ativa e do mesmo serviço de geolocalização já usado pela Home. A projeção pública exclui perfis suspensos. O mapa também exige unidade pública e confirmada, cidade correspondente e coordenadas válidas. Os IDs são estáveis por unidade nas entradas com ID e distinguem filiais do mesmo anunciante. A Lista aplica busca e filtros ao conjunto da cidade, independentemente do enquadramento cartográfico.

A Web carrega Google Maps e Advanced Markers. Os marcadores são atualizados por ID, com remoção do elemento e do listener ao sair da projeção. As assinaturas de câmera e autenticação e os círculos da posição têm limpeza no adaptador Web. O marcador selecionado mantém o vermelho, acrescenta contorno e símbolo e anuncia a seleção pelo título. O alvo Web mede 48 × 48 px e preserva o símbolo visível de 32 px. O cartão permanece abaixo da cartografia e os comandos de atualização, Minha posição e Centro da cidade mantêm suas funções distintas. O mapa Web exibe explicitamente o controle de zoom do Google para disponibilizar essa operação também por teclado. O estilo claro do Google mantém legíveis os rótulos e a atribuição junto à interface escura do CITYONN.

### Evidência por plataforma

| Plataforma | Resultado da Fase 7.4                                                                                                                                                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web        | Edge Chromium em 320 × 844, 390 × 844 e 768 × 844. API real HTTP 200, cinco pontos comerciais fictícios, cartografia de Passos e atribuição visível. Falha do script induzida em contexto separado, com abertura de perfil pela Lista. |
| Android    | SDK e AVD Pixel_7 disponíveis. O ADB listou zero dispositivos ativos e o ambiente estava sem chave Android. A integração nativa fica pendente.                                                                                         |
| iOS        | Host Windows, sem simulador iOS ou chave iOS disponível. A integração nativa fica pendente.                                                                                                                                            |

A câmera real mudou com o arraste e com o controle de zoom nas três larguras. As duas recentralizações foram validadas com um ponto de teste diferente do centro de Passos. O centro, o zoom e a instância foram preservados ao alternar Mapa e Lista e ao trocar de aba. O script principal foi solicitado uma vez durante essas interações. Enter selecionou o marcador com foco visível. O cartão abriu o perfil e o retorno preservou a seleção. Fechar seleção removeu a marca visual e a busca sem correspondência retirou os pontos da superfície. A validação de pinça e toque continua no roteiro nativo.

### Geolocalização e trajetos

Contextos Web separados cobriram primeiro acesso, Agora não, posição simulada dentro e fora da região, atualização explícita, permissão negada ou bloqueada, posição indisponível e falha inesperada. A Home abriu antes da decisão. Atualizar a posição mudou as distâncias quando elegível. Sem posição elegível a Lista voltou à ordem alfabética e omitiu as distâncias. Passos permaneceu como cidade ativa. A posição fica em memória, com leitura pontual, sem armazenamento persistente ou registro de coordenadas do consumidor.

O teste de abertura externa usa um mock de `openURL`. A URL exige unidade pública e confirmada, coordenadas válidas, perfil aprovado na projeção da cidade e indicação explícita de unidade real. A URL inclui o destino validado. O catálogo em execução é demonstrativo e omite Como chegar.

### Produção e roteiro nativo

A chave Demo Web é de prototipação, com cotas e Map ID de demonstração. Para produção, ainda é necessário provisionar credenciais restritas por plataforma, Map ID próprio para a Web, quotas e alertas autorizados, além de confirmar a aplicação das regras de elegibilidade no catálogo da API. Nenhum recurso pago foi provisionado nesta validação.

1. Abra um build com credenciais nativas apropriadas em Android e iOS. Use um cenário de primeiro uso em cada plataforma e repita as decisões de permitir, negar, dispensar e bloquear com posição de teste dentro e fora da região.
2. Confira tiles e marcadores, selecionando e fechando o cartão. Arraste e use pinça. Execute os comandos de recentralização, alterne entre Mapa e Lista e retorne de um perfil. Confira filtros, seleção, câmera e estado após segundo plano.
3. Verifique áreas seguras, fonte do sistema ampliada, foco e leitura com TalkBack e VoiceOver, incluindo a Lista, o anúncio de seleção, controles, distância aproximada e mensagens de indisponibilidade. Registre build, dispositivo, sistema e evidências sem incluir chaves ou posições pessoais.
