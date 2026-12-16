# 01 — Requisitos do MVP

## Escopo funcional e aceite

| ID  | Requisito                             | Evidência de aceite                                                                                |
| --- | ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| R01 | Consumidor sem conta                  | Abre Home e utiliza todas as áreas públicas sem login                                              |
| R02 | Cidade manual e isolamento geográfico | Troca de cidade atualiza todas as consultas; somente cidades ativas                                |
| R03 | Cinco abas                            | Início, Explorar, Ofertas, Mapa, Mais; busca global fora da barra                                  |
| R04 | Categorias dinâmicas                  | 12 iniciais, subcategorias, quatro modelos, configuração admin                                     |
| R05 | Pesquisa unificada                    | Produtos, serviços, anunciantes, promoções, cupons e eventos na cidade                             |
| R06 | Perfis comerciais                     | Informações públicas e pelo menos um canal de contato ou atendimento                               |
| R07 | Comparação exata                      | Agrupa somente vínculo confirmado; preço efetivo e data; exclui preço com mais de 30 dias          |
| R08 | Ofertas e cupons                      | Condições, validade, expiração; sem resgate validado                                               |
| R09 | Eventos                               | Agenda em Explorar e destaques na Home; sem venda de ingresso                                      |
| R10 | Mapa funcional                        | GPS opcional, pins de anunciantes aprovados com local público, filtros, lista e rota externa       |
| R11 | Conta anunciante                      | Cadastro, login, recuperação de acesso, perfil e situação de aprovação                             |
| R12 | Gestão de conteúdo                    | Central com filtros, criação, edição, pausa, arquivo e confirmação de preço                        |
| R13 | Moderação                             | Admin aprova anunciante uma vez, solicita correções, suspende e reativa; modera conteúdo posterior |
| R14 | Administração de referência           | Categorias, subcategorias, cidades, catálogo e destaques manuais                                   |
| R15 | Imagens                               | Upload validado, versões reduzidas, fallback; mock local                                           |
| R16 | Coerência                             | Mesmos dados em todas as telas; estados de erro, vazio e carregamento                              |
| R17 | Segurança                             | Autorização server-side, isolamento entre anunciantes, admin separado                              |

## Fora do MVP

Carrinho, checkout, pedidos, carteira, cashback, entregas, pagamentos, cobrança de anúncios, planos premium, agendamento, venda de ingresso, chat interno, conta de consumidor, favoritos, avaliações de usuários, notificações funcionais, resgate/validação de cupons, site institucional, agente IA, publicação nas lojas de apps. Mapa real não está mais fora do escopo. Sem rastreamento GPS em segundo plano.

## Restrições e fases

Front-end de prototipação: dados fictícios consistentes, sem credenciais reais; mapa esquemático claramente sinalizado até integração real. MVP integrado: mapa real, autenticação, persistência, upload, moderação e API. APK/build de teste e painel web testável são entregas de validação; publicação em lojas não é requisito.

## Requisitos não funcionais

Segurança e validação de entradas no servidor; HTTPS em ambiente real; senhas não armazenadas em texto puro; segredos fora do código; limites de upload e proteção de acessos. Acessibilidade: contraste, textos escaláveis, leitor de tela, alvos de toque, foco e alternativa em lista ao mapa. Privacidade: consentimento contextual para localização, sem endereço residencial público involuntário, informações de privacidade e termos antes do lançamento. Não há SLA, metas de escala ou offline aprovados; não presumir conformidade jurídica ou certificação.
