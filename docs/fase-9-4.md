# Fase 9.4 — Promoções, cupons e eventos

A central abre os três editores pelo seletor de criação e pelos resultados de busca e filtros. As campanhas reutilizam publicação, pausa, reativação, encerramento e arquivamento da central, conforme a situação de cada conteúdo.

O editor de promoção usa a consulta autenticada de anúncios elegíveis na cidade e mostra o preço normal e o desconto inteiro arredondado para baixo. O banco verifica o preço e a sobreposição na publicação. Uma promoção pausada mantém seu intervalo reservado.

Cupons aceitam benefício percentual, monetário ou descritivo e código opcional. Eventos usam o contato público do perfil e os campos de local do contrato comercial. O horário digitado representa o fuso da cidade e é convertido para UTC. O formulário pede uma hora diferente quando a transição do relógio local torna o instante ambíguo.

Após salvar o rascunho, o anunciante pode anexar, substituir ou remover a imagem pela Edge Function existente. O cliente invalida os caches comerciais e públicos após salvamentos, mudanças de situação e operações de mídia.

## Validação

Os formulários foram revisados na Web em uma área de 390 × 844 com dados sintéticos locais. Os ensaios autenticados em cityonn-dev usaram fixtures separadas e verificaram os contratos comerciais e as projeções públicas consumidas pelo app.
