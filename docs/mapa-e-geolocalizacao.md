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

O primeiro enquadramento usa a posição compatível ou o centro da cidade. O usuário pode voltar ao centro da cidade ou centralizar em sua posição quando disponível. A câmera continua independente da projeção comercial e de novas posições. O mapa permanece montado ao mudar de aba quando a navegação conserva a tela. A troca de cidade inicia outra câmera. A precisão é mostrada com um círculo quando disponível. Controles da aplicação ficam fora da superfície cartográfica para preservar os controles e a atribuição do Google.

Enquanto o provedor carrega, a lista segue utilizável. Sem configuração, com falha de autenticação, rede ou carregamento, o mapa dá lugar a um aviso e a lista mantém as ações de perfil. No nativo, o adaptador aguarda a confirmação de carregamento das áreas do mapa e usa tempo limite como sinal de indisponibilidade. A posição continua em memória durante a sessão pública. O provedor externo pode processar informações relativas ao carregamento e à região visualizada.

## Ativação por plataforma

Depois de obter autorização para o ambiente, crie ou selecione um projeto Google Cloud. Para produção, associe a conta de faturamento aprovada e habilite apenas as APIs necessárias. Crie uma chave distinta por plataforma. Configure as variáveis em arquivos de ambiente ignorados pelo Git ou no ambiente do build.

| Plataforma | Variável                              | API e restrição                                                                                                              |
| ---------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Android    | `GOOGLE_MAPS_ANDROID_API_KEY`         | Maps SDK for Android. Restrinja pelo identificador do pacote e SHA-1 do certificado que assina o build testado ou publicado. |
| iOS        | `GOOGLE_MAPS_IOS_API_KEY`             | Maps SDK for iOS. Restrinja pelo bundle identifier do build.                                                                 |
| Web        | `EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY` | Maps JavaScript API. Restrinja aos referenciadores HTTP dos domínios autorizados e ao localhost de teste quando aplicável.   |
| Web        | `EXPO_PUBLIC_GOOGLE_MAPS_WEB_MAP_ID`  | Opcional. Crie um Map ID do tipo JavaScript e associe um estilo no Google Cloud quando necessário.                           |

O `app.config.js` preserva o `app.json` e aplica o plugin do react-native-maps com as chaves nativas. A configuração pública do Expo contém indicadores booleanos. Use os identificadores oficiais do projeto no ambiente de build antes de restringir as chaves. Gere um novo binário Android ou iOS após alterar as chaves. Para a Web, reinicie o bundler ou exporte novamente, pois a chave e o Map ID são embutidos no artefato. Essas chaves identificam aplicativos clientes e devem ser restritas. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) · [Restrições de chaves](https://developers.google.com/maps/api-security-best-practices) · [Map IDs](https://developers.google.com/maps/documentation/javascript/map-ids/get-map-id)

A interface CITYONN mantém o tema escuro. A cartografia usa o estilo padrão do provedor nesta fase. No nativo, uma fase posterior pode avaliar `customMapStyle` e estilos por Map ID, conforme o SDK e o renderizador. Na Web, avalie a opção de esquema escuro na criação da instância ou um estilo associado ao Map ID. As opções de esquema e estilo personalizado têm regras de compatibilidade dependentes do tipo de mapa. [Esquemas de cor Web](https://developers.google.com/maps/documentation/javascript/mapcolorscheme)

Antes de ativar a produção, confirme as tarifas e SKUs aplicáveis, defina quotas e alertas de uso e configure alertas de orçamento. Alertas de orçamento não limitam automaticamente o gasto. Para teste Web autorizado, o Google também oferece uma chave de demonstração com limites próprios. [Uso e faturamento da API Web](https://developers.google.com/maps/documentation/javascript/usage-and-billing) · [Gestão de custos](https://developers.google.com/maps/billing-and-pricing/manage-costs)

## Validação e continuidade

A validação automatizada cobre o contrato de câmera, ausência de credenciais, carregamento, falhas e deduplicação do script. A exportação estática gerou 2.748 rotas. Na Fase 7.2.1, a Maps JavaScript API real carregou com HTTP 200 via npm run web e renderizou cartografia de Passos no Edge. A superfície mediu 288 × 232 px em uma viewport de 320 × 844 e 358 × 232 px em 390 × 844. As imagens de tiles e a atribuição do Google ficaram visíveis, sem rolagem horizontal. A recusa e a geolocalização simulada foram separadas da cartografia real. Não foi possível concluir o percurso determinístico de geolocalização no navegador por conflitos com o estado persistente de permissões e pelo erro HTTP 500 das rotas dinâmicas do Expo Router nesta sessão. O gesto de roda sem modificador exibiu a orientação do Google para Ctrl+roda. Os botões de recentralização funcionaram e uma instância permaneceu durante a navegação entre abas e o retorno à cidade. Ainda não foram validados o zoom por gesto no dispositivo, a movimentação por toque, a posição simulada dentro e fora da região nem a integração nativa. A validação nativa e a validação de produção permanecem pendentes. As chaves Demo servem somente à prototipação, sujeitas a cotas diárias, e não devem ser usadas em produção.

A Fase 7.3 poderá projetar marcadores comerciais sobre as coordenadas públicas do catálogo, aproveitando os eventos de região. Seleção, cartões, filtros cartográficos, alternância definitiva mapa/lista e trajetos externos pertencem à próxima fase. O catálogo demonstrativo permanece fictício e inelegível para trajetos.
