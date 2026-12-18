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

## Fase 7.2

A estratégia proposta usa Google Maps com react-native-maps em Android e iOS e Maps JavaScript API na Web, mantendo a captura independente da cartografia. Confirmar compatibilidade das bibliotecas, condições de uso, custos, quotas, restrições de chaves por plataforma e configuração dos builds antes da integração.

A ilustração e a lista de perfis permanecem nesta fase. Marcadores, cartão selecionado, exploração interativa, alternância mapa/lista e abertura externa para dados reais ficam para a integração cartográfica. Validar o fluxo real de permissões em Android e iOS, incluindo precisão reduzida, serviços desativados, recusa, bloqueio e retorno dos ajustes. Navegadores podem restringir a geolocalização por configuração, política de permissões ou disponibilidade do dispositivo.
