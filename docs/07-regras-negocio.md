# 07 — Regras de negócio

## RN01 — Visibilidade e cidade

Público somente se cidade ativa e selecionada, perfil aprovado, item publicado/não pausado/não arquivado, não moderado, classificação ativa e período válido quando aplicável. Aplica-se a listas, busca, detalhes por ID, comparação, mapa e destaques. Backend é autoridade; não basta esconder no cliente. Dados privados do responsável nunca saem na API pública. Perfil sem local físico continua pesquisável. Caches devem invalidar ao alterar status/preço/cidade; links antigos retornam indisponível.

## RN02 — Estados do anunciante

`incompleto → pendente → aprovado`; pendente pode ir a `correcao_solicitada → pendente`; aprovado pode ir a `suspenso → aprovado` por admin. Incompleto, pendente, correção e suspenso não são públicos. Pendente/correção podem preparar rascunhos. Suspenso consulta e corrige conforme permissão, sem publicar. Alterações comuns não exigem nova aprovação integral. Alterações críticas de identidade ou titularidade exigem análise administrativa. A lista de campos críticos e a visibilidade do perfil anteriormente aprovado durante a análise ficam pendentes. Não exigir aprovação de cada publicação.

## RN03 — Estados de conteúdo

Rascunho, publicado, pausado, arquivado são estados de operação; agendado, ativo e expirado são derivados do relógio para itens temporais; ocultado é moderação independente. Não misturar esses eixos em um status que permita contornar moderação. Publicar requer perfil aprovado e validação. Pausar, arquivar e moderar retiram de todas as projeções. O administrador pode ocultar uma publicação específica e informar o motivo ao anunciante. A ocultação preserva o perfil e as demais publicações elegíveis; suspensão integral é uma ação distinta. Restauração só se demais condições verdadeiras. Sem exclusão de registros necessários para integridade.

## RN04 — Preços e catálogo

Comparação exclusivamente por identidade de catálogo confirmada, na mesma cidade e entre estabelecimentos distintos. Produto não catalogado continua público. Preço efetivo = promoção vigente válida, senão normal. Ordenar em centavos crescentes, desempate estável por nome/ID; empate no mínimo identificado em todas as linhas empatadas. Selo Mais barato somente com 2+ estabelecimentos elegíveis. Se múltiplos anúncios do mesmo perfil para produto idêntico, mostrar menor preço elegível e evitar contagem duplicada (proposta). Sem agrupamento por nome normalizado. Alternativas de marcas/quantidades não fazem parte do ranking exato.

## RN05 — Atualização (aprovada)

Após mais de 30 dias desde última confirmação do preço, retirar da comparação e manter anúncio com aviso/data no perfil. Até 30 dias inclusive é elegível. Confirmar o valor atual, inclusive sem alterá-lo, ou alterar o preço atualiza o timestamp. Edição de outros campos não altera a confirmação. A confirmação não contorna moderação, classificação ou elegibilidade do perfil. Preço promocional não deve burlar desatualização do anúncio-base. Ação explícita de confirmação; exibir data no resultado. Proposta de cálculo: 30 × 24 horas decorridas, relógio do servidor; prazo ajustável apenas por decisão administrativa de produto. Preço inicial agregado usa só elegíveis.

## RN06 — Promoções

Início <= agora < fim (convenção técnica adotada), fim posterior ao início. Preço promocional menor que base positivo; desconto derivado, arredondado para baixo em percentual inteiro para não exagerar. Promoção pertence a anúncio próprio; intervalos do mesmo anúncio não podem se sobrepor. Intervalos adjacentes e promoções simultâneas de anúncios distintos são permitidos. A escrita deve validar o conflito transacionalmente no servidor. Se a leitura encontrar promoções válidas e simultaneamente ativas para o mesmo anúncio por inconsistência persistida, suprime essas promoções e usa o preço normal durante o conflito. Essa defesa não escolhe uma promoção vencedora. O anunciante pode encerrar antecipadamente a promoção. Nesse caso, ou na expiração, o preço normal volta a valer e continua sujeito à regra de atualização. Proposta de integridade: bloquear mudança do preço-base durante promoção vigente/agendada até revisar ou encerrar promoção; não exibir desconto fictício. Serviço com valor sob consulta não gera desconto numérico. Não prometer estoque em tempo real.

## RN07 — Cupons e eventos

Cupons são divulgação, benefício/condições/validade claros; não há validação de resgate. Eventos aparecem até seu término, incluindo os em andamento; cancelados ficam indisponíveis. Eventos com horário final obrigatório na proposta; se data sem horário for aceita, definir intervalo local explícito. O anunciante pode encerrar antecipadamente cupons e eventos, interrompendo a divulgação. A data comercial respeita o fuso da cidade. O contrato técnico usa instantes UTC e o identificador IANA da cidade. Passos usa America/Sao_Paulo. Entrada informada sem horário e conversão de fim de dia ainda precisam de convenção no formulário. Não misturar data de publicação com data do evento.

## RN08 — Localização

Cidade selecionada não muda silenciosamente por GPS. Solicitar permissão contextual e somente enquanto em uso; sem rastreamento de fundo. Se permitido e dentro da cidade, centralizar; se negado, indisponível ou fora da cidade, explorar centro/região selecionada manualmente. Não usar posição fictícia. Pins só de perfis públicos com coordenadas válidas, endereço comercial explicitamente público e confirmação do ponto. Profissional sem endereço público não recebe pin; região atendida textual. Distância em linha reta identificada como aproximada; rota externa. Filtros e bounding box retornam somente cidade selecionada; clusters por zoom. Não persistir histórico do consumidor; não publicar endereço residencial sem opção explícita e consentimento adequado. Evitar logs de coordenadas precisas do visitante. Provedor e geocodificação pendentes.

## RN09 — Contato

Pelo menos um canal comercial válido ou local público de atendimento. WhatsApp opcional. Validar telefone e URLs, não abrir esquemas arbitrários. Um canal abre diretamente; múltiplos exibem escolha. Endereço como única modalidade exige localização pública válida e ação Como chegar. Sem canal inexistente ou link inventado.

## RN10 — Destaques

Admin escolhe entidade existente, cidade, ordem, período, ativo; só aparece se entidade pública. Não confundir com anúncios pagos nem popularidade. A Home pode omitir seção vazia. Atalhos de categoria configuráveis pelo admin.

## RN11 — Segurança e mídia

Anunciante só lê/escreve recursos próprios, inclusive upload e vínculo. Admin possui permissões separadas. Validar IDs, status e propriedade em cada operação; não confiar em IDs do cliente. Upload valida tipo real/tamanho, gera miniatura, controla autorização, remove metadados sensíveis quando possível; não referenciar imagens aleatórias externas. Rascunhos/imagens privadas não devem vazar. Segredos somente em configuração segura. Política de retenção e exclusão ainda pendente.
