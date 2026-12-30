# UX Anunciante 3 — Minhas publicações

**Minhas publicações** reúne busca por nome, filtro de situação, filtro por tipo e ações conforme a situação de cada item. Os cards mostram foto quando disponível, tipo, preço aplicável e situação por texto e cor. Ao voltar do editor, a lista mantém a busca, os filtros, a página e a posição. As ações de gestão explicam o efeito da pausa, reativação, confirmação de preço, encerramento e arquivamento.

O seletor **Criar** mostra os cinco tipos com exemplos. Os editores organizam os campos em seções, indicam campos obrigatórios e mostram mensagens junto aos campos validados. Produto pode ser publicado sem vínculo ao catálogo de comparação. Serviço usa três modalidades de preço. Promoção parte de um anúncio elegível e mostra o preço normal e o desconto calculado. Cupom mostra os campos do benefício selecionado e uma prévia com código e condições. Evento reúne informações do local e do ingresso. Os períodos são interpretados no fuso da cidade.

A prévia usa os dados preenchidos e os componentes visuais de publicação. O comando **Publicar** fica na prévia de um rascunho salvo, com revisão explícita. Salvar rascunho mantém os requisitos de gravação existentes. O editor alerta sobre alterações não salvas e bloqueia solicitações duplicadas. A foto pode ser adicionada depois que o servidor atribui um identificador ao rascunho.

A retirada mantém visíveis o motivo registrado e a ação de correção quando permitida. O histórico distingue a correção aguardando análise, recusada e aprovada. O contrato de correção aceita o título e o texto principal. A listagem usa a projeção comercial existente e consulta os detalhes da página para obter foto e preço.

## Capturas

Capturas em viewport móvel de 390 × 844, com dados fictícios e respostas interceptadas no navegador.

- Antes — [Listagem](ux-anunciante-3-capturas/antes-listagem.png), [Criar](ux-anunciante-3-capturas/antes-criar.png) e [Produto](ux-anunciante-3-capturas/antes-produto.png).
- Depois — [Listagem](ux-anunciante-3-capturas/depois-listagem.png), [Filtros](ux-anunciante-3-capturas/depois-filtros.png) e [Criar](ux-anunciante-3-capturas/depois-criar.png).
- Formulários — [Produto](ux-anunciante-3-capturas/depois-produto.png), [Serviço](ux-anunciante-3-capturas/depois-servico.png), [Promoção](ux-anunciante-3-capturas/depois-promocao.png), [Cupom](ux-anunciante-3-capturas/depois-cupom.png) e [Evento](ux-anunciante-3-capturas/depois-evento.png).
- Fluxos — [Data e horário](ux-anunciante-3-capturas/depois-evento-calendario.png), [Prévia](ux-anunciante-3-capturas/depois-previa.png) e [Moderação](ux-anunciante-3-capturas/depois-moderacao.png).

## Validação

`npm.cmd run check` passou com 162 testes em 36 suítes.

No Edge, a revisão em 390 × 844 cobriu busca, filtros, seletor de criação, os cinco formulários, salvamento de rascunho para os cinco tipos, prévia sem gravação, publicação e edição de produto. Também cobriu confirmação de preço, pausa, reativação, encerramento, arquivamento e envio de correção, com respostas de análise pendente, recusada e aprovada. As gravações de promoção e evento conferiram a conversão do horário de Passos para UTC. Em 320 × 720, o retorno do editor preservou uma posição de rolagem de 631 px.

O ADB não encontrou um dispositivo conectado. A execução Web cobre a interface e suas chamadas aos contratos interceptados. A galeria, o teclado nativo e o TalkBack ainda precisam de validação em dispositivo.
