# Fase 9.5 — Moderação e correções

A central e o dashboard sinalizam retiradas e correções aguardando análise. O detalhe exibe o motivo comunicado ao anunciante, a proposta enviada e o resultado da revisão. Os históricos de moderação, publicação, catálogo e preço são consultados pelo contrato comercial, conforme o tipo de publicação.

Produtos, serviços, promoções, cupons e eventos reutilizam o formulário existente. A correção edita o título e o campo de texto aceito pelo contrato de cada tipo. A revisão de promoções recebe as condições de utilização, a de cupons recebe a descrição do benefício, e os demais tipos enviam a descrição. Após uma recusa, o formulário recupera a proposta anterior para reenvio.

O app envia a proposta por `advertiser_submit_correction_v1` e acompanha a revisão por `advertiser_history_v1`. A aprovação aplica a versão corrigida no servidor. A exposição pública continua sujeita à elegibilidade, à vigência e à situação comercial registrada. Uma publicação pausada continua pausada após a aprovação e segue o fluxo comercial de reativação. O acesso usa as permissões e projeções existentes. Nenhuma migration foi necessária.

## Homologação e lançamento

A revisão Web em viewport de 390 × 844 cobriu dashboard, central filtrada, recusa, reenvio de produto, revisão pendente e edição de evento. Foram usadas respostas sintéticas locais para a inspeção visual. As evidências do ambiente remoto são verificadas separadamente pelo ensaio autenticado do backend.

Antes do lançamento, ainda são necessários aceite em builds Android e iOS com leitores de tela, homologação operacional da revisão administrativa e preparação do conteúdo real de Passos. As decisões de lançamento sobre termos, privacidade e distribuição permanecem no roadmap. A Fase 10 fica fora deste recorte.

## Evidências

O ensaio autenticado em `cityonn-dev` reutilizou o cadastro e a aprovação administrativa, a edição de perfil e os detalhes públicos do aplicativo. Exercitou a retirada e a correção dos cinco tipos, incluindo recusa e reenvio de serviços e campanhas, bloqueio de edição comum e isolamento de histórico e envio entre anunciantes. A primeira execução encontrou um timeout de consulta pública de cupom. A repetição passou e a limpeza foi verificada nas duas execuções.
