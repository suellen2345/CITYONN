# Registro de decisões — v3

## Aprovadas nesta conversa

| ID  | Decisão                                                                                                  |
| --- | -------------------------------------------------------------------------------------------------------- |
| D01 | Centralizar a vida comercial da cidade; comparação é um pilar                                            |
| D02 | Cinco abas Início, Explorar, Ofertas, Mapa, Mais; busca global                                           |
| D03 | Mapa real com GPS opcional e pins de anunciantes próximos                                                |
| D04 | Quatro modelos adaptáveis e subcategorias                                                                |
| D05 | Consumidor livre, sem conta                                                                              |
| D06 | Área anunciante no mesmo app; admin web separado                                                         |
| D07 | Eventos em Explorar, destaques na Home                                                                   |
| D08 | Comparação somente entre produtos equivalentes identificados                                             |
| D09 | WhatsApp opcional, pelo menos um contato ou atendimento válido                                           |
| D10 | Preto/vermelho, reformular componentes                                                                   |
| D11 | Categorias principais na Home + Ver todas                                                                |
| D12 | Profissionais sem endereço público pesquisáveis, sem pin físico                                          |
| D13 | Central de conteúdos com filtros e Criar                                                                 |
| D14 | Destaques selecionados manualmente pelo admin                                                            |
| D15 | Após 30 dias, excluir preço da comparação e avisar no perfil                                             |
| D16 | Aprovação inicial do anunciante, publicação imediata e moderação posterior                               |
| D17 | Produto não catalogado publicável e solicitação posterior de vínculo                                     |
| D18 | Admin pode solicitar correções e receber reenvio                                                         |
| D19 | Classificação inicial aprovada, admin pode ajustar                                                       |
| D20 | Design system proposto aprovado como base refinável                                                      |
| D21 | Fotos permitidas com fallback; Ver cupons funcional; chip Mais sem finalidade removido (conversa Claude) |
| D22 | Proibir intervalos promocionais sobrepostos para o mesmo anúncio                                         |
| D23 | Renovar a confirmação do preço sem exigir mudança do valor                                               |
| D24 | Permitir encerrar antecipadamente promoções, cupons e eventos                                            |
| D25 | Moderar publicação individual com motivo, sem suspender automaticamente o perfil                         |
| D26 | Interpretar e exibir datas comerciais no fuso da cidade                                                  |
| D27 | Publicar mudanças comuns de perfil; submeter mudanças críticas de identidade ou titularidade à análise   |

## Mantidas dos requisitos originais

Passos–MG inicial; modelo multicidade; anúncios gratuitos; compra fora do app; categorias editáveis; documento CPF/CNPJ opcional; autônomos aceitos; cupons sem validação; eventos sem venda; desenvolvimento com dados fictícios; área administrativa protegida; publicação nas lojas fora do escopo. Imagens reais via upload, sem puxar imagens arbitrárias de sites externos.

## Bases operacionais propostas, não aprovadas individualmente

Os documentos detalham defaults para avançar: splash automática, Inter/Lucide, limites de cards Home, quatro cabeçalhos, barra pública em detalhes com exceções, recuperação de senha, uma conta/um perfil no MVP, filtros OU/E, debounce e paginação, critério provisório de escolha entre anúncios equivalentes de um mesmo estabelecimento, preço-base bloqueado durante promoção, campos obrigatórios por conteúdo e fim de evento, estados derivados, trilha operacional admin e mapa com distância em linha reta. Não são autorização para ampliar escopo; validar mudanças de impacto com a responsável. Continuam pendentes a capacidade por tipo de anunciante, os campos cadastrais críticos, a visibilidade dos dados anteriores durante a análise e o fluxo de correção de publicação moderada. A API deverá prevenir conflitos de promoção na escrita; a leitura local mantém o preço normal durante uma sobreposição inválida ativa, como defesa técnica sem escolha de vencedor.

## Pendências técnicas e de negócio

- Os contratos de escrita de preço, encerramento e moderação e a análise de mudanças críticas serão implementados nas fases do anunciante, API e admin.
- Provedor de mapa/GPS/geocodificação e custos; estratégia de fallback, delimitação da cidade, licenças e quotas.
- Banco/API, auth, armazenamento de mídia, infraestrutura, deploy, segurança, retenção e privacidade.
- Limites de upload, formato de imagem, política de conteúdo e moderação, regras sobre categorias reguladas.
- Canais oficiais de suporte, termos e política de privacidade; não inventar dados.
- Quantidade mínima de anunciantes para lançamento e estratégia de aquisição.
- Refinamento visual após prototipação e teste de acessibilidade; não confundir wireframes com telas implementadas.

## Conflitos resolvidos com v1/v2

Retirar limite de oito telas, categorias não abrem Em Alta, mock unificado, imagens permitidas, busca única, mapa real no MVP, eventos não em Ofertas, contato não obrigatório via WhatsApp, catálogo comprovado em vez de nome normalizado, sem Entrar/Cadastrar consumidor, área empresarial e admin dentro do MVP, destaque editorial em vez de categoria, preços com prazo confirmado, correção cadastral e moderação posterior. Não aplicar prompts v2 sem revisão.
