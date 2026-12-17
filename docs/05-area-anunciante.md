# 05 — Área do anunciante

Mesmo aplicativo, shell autenticado separado. Termo anunciante abrange empresa, autônomo e organizador. MVP: uma conta responsável por um perfil comercial (proposta operacional, preparado para múltiplos futuramente). Não criar três aplicações separadas.

## Inventário e navegação

| ID      | Tela                  | Conteúdo/ações                                                              |
| ------- | --------------------- | --------------------------------------------------------------------------- |
| L01     | Login                 | e-mail, senha, entrar, recuperar senha, cadastro                            |
| L02     | Criar conta           | nome responsável, e-mail, senha, confirmação e termos                       |
| L03     | Perfil comercial      | dados, tipo, categorias, descrição, logo/capa                               |
| L04     | Localização e contato | atendimento, endereço/pin ou área, canais, prévia pública                   |
| L05     | Situação cadastral    | pendente, correção solicitada, aprovado, suspenso; motivo e próximos passos |
| L06     | Painel                | status, ativos, rascunhos, preços a confirmar, promoções a vencer           |
| L07     | Central de conteúdos  | busca, filtros de tipo/status, lista, criar, editar, pausar, arquivar       |
| L08     | Criar                 | escolha de tipo habilitado                                                  |
| L09–L13 | Editores              | produto, serviço, promoção, cupom, evento                                   |
| L14     | Meu perfil            | editar e visualizar prévia pública                                          |
| L15     | Mais empresarial      | conta, suporte, voltar ao consumidor, sair                                  |

Barra proposta: Painel, Conteúdos, Criar, Meu perfil, Mais. Criar abre seletor, não é segunda central. Voltar ao consumidor mantém sessão sem exigir que visitante tenha login; sair encerra sessão. Links privados exigem autenticação e autorização.

## Cadastro

1. Conta: responsável, e-mail, senha; CPF/CNPJ opcional conforme requisitos originais (não divulgar documento). Verificação e recuperação conforme tecnologia de autenticação a definir.
2. Perfil: nome comercial, tipo, categorias/subcategorias (1+), descrição, logo/capa opcionais, cidade ativa.
3. Atendimento: presencial, domicílio, remoto (múltiplos); endereço comercial público e confirmação do ponto quando aplicável; área atendida para serviço móvel. Horários opcionais. Pelo menos um canal válido (WhatsApp, telefone, site, rede social) ou endereço de atendimento público. Não exigir endereço residencial público. Prévia explicita o que será publicado.
4. Revisão e envio: estado em análise, perfil invisível. Pode preparar rascunhos. Correção solicitada mostra motivo, permite editar e reenviar. Aprovado permite publicar imediatamente; suspenso não publica. Não permitir autoconcessão de aprovação.

Proposta de capacidade inicial: empresa publica produtos/serviços/promoções/cupons/eventos; autônomo publica serviços/promoções/cupons/eventos e produtos se habilitado como comércio; organizador publica eventos. Capacidades são configuráveis e validadas no servidor, não hardcode por tela. Restrições definitivas por tipo ainda devem ser validadas com responsável antes de bloquear atividade legítima.

## Central de conteúdos

Filtro Todos/Produtos/Serviços/Promoções/Cupons/Eventos e status. Linha mostra título, tipo, status efetivo, validade ou atualização. Menu contextual: editar, prévia, publicar (rascunho), pausar/reativar, arquivar; confirmar preço em produto. Ações variam pelo estado. Sem exclusão irreversível sem confirmação e política de dados. Alteração salva atualiza todas as projeções públicas. Painel tem contadores reais e links para listas filtradas; promoção vencendo em até 3 dias como indicador proposto. Nada de métricas fictícias de vendas.

## Contrato comum dos editores

Campos obrigatórios validados no cliente e servidor; erro no campo, feedback de salvamento, prevenir envio duplicado, aviso ao sair com alterações não salvas. Ações Salvar rascunho e Publicar/Salvar alterações. Imagens opcionais quando fallback suficiente; formatos, tamanho e licença conforme 08/09. Prévia usa card real. Rascunho pode estar incompleto, publicação não. Categoria deve ser válida e compatível com perfil. Campos monetários em BRL com centavos inteiros no contrato técnico sugerido.

### L09 Produto

Escolher catálogo por nome/marca/código de barras ou cadastrar não catalogado. Campos: nome, descrição, marca/variante/quantidade/unidade quando aplicáveis, categoria/subcategoria, preço normal positivo, imagem, vínculo opcional. Identidade de catálogo não editável no anúncio; solicitar correção/vínculo ao admin com atributos/evidência. Não catalogado aparece normalmente sem comparação. Confirmar preço atual atualiza timestamp mesmo sem mudar valor. Não atualizar timestamp ao editar descrição ou foto.

### L10 Serviço

Nome, descrição, categoria/subcategoria, imagem, modalidade de atendimento, região, preço fixo / a partir de / sob consulta; valor obrigatório somente para modos numéricos. Sob consulta não possui valor zero. Não disponibilizar agendamento.

### L11 Promoção

Escolher produto ou serviço próprio ativo, herdar identidade, categoria e preço base. Informar preço promocional inferior ao base, início/fim, condições e imagem opcional própria. Desconto calculado, prévia de economia. Impedir sobreposição para o mesmo anúncio, permitindo intervalos adjacentes e simultaneidade entre anúncios distintos. Serviços sob consulta não recebem desconto percentual baseado em preço inexistente. Encerrar antecipadamente a promoção retira sua divulgação e restaura o preço normal. Cupons e eventos também podem ser encerrados antecipadamente. Alterações de preço base durante promoção seguem 07.

### L12 Cupom

Título, benefício (percentual, valor ou texto), descrição, condições, categoria, validade, código opcional, imagem opcional. Percentual >0 e <=100 quando numérico; valor positivo. Não criar resgate, saldo, contador de uso ou QR de validação.

### L13 Evento

Título, descrição, categoria Eventos/subcategoria, imagem, início/fim com horário, local, endereço/coordenadas quando disponíveis, modalidade de acesso (gratuito/pago/não informado), preço ou faixa opcional, link externo válido. Organizador vem do perfil. Sem venda ou agendamento. Cancelamento retira da listagem pública; acesso antigo informa indisponibilidade.

## Aceite

Cadastro pendente invisível; correção e reenvio funcionais; publicar sem aprovação por item após aprovação do perfil; suspenso não publica; isolamento de dados entre contas; filtros funcionais; preço confirmado retorna à comparação; upload com fallback; todos os formulários persistem via API na fase integrada, sem simular sucesso.
