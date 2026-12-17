# 06 — Painel administrativo web

Aplicação web separada, protegida por autenticação e papel admin conferidos no servidor. Visual funcional, tabela, filtros, ações explícitas e responsividade. Não compartilhar credenciais de anunciante. Sem criação pública de admins.

| ID  | Módulo        | Conteúdo e comportamento                                                                                                               |
| --- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| A01 | Login         | e-mail/senha, erro genérico seguro, recuperação conforme infraestrutura                                                                |
| A02 | Visão geral   | contadores reais de pendentes, aprovados, suspensos, publicações e promoções; atalhos filtrados                                        |
| A03 | Anunciantes   | pesquisa, cidade, status, tipo; detalhe com dados privados restritos, prévia pública, aprovar, solicitar correção, suspender, reativar |
| A04 | Conteúdos     | filtros tipo/status/cidade/anunciante, prévia, ocultar e restaurar com motivo                                                          |
| A05 | Catálogo      | criar/editar identidade, busca por atributos/código, analisar solicitações, vincular/desvincular anúncios confirmados                  |
| A06 | Categorias    | CRUD lógico, subcategorias, ícone, ordem, modelo, atalhos da Home, ativar/desativar                                                    |
| A07 | Cidades       | nome/UF, centro geográfico, status, ativar/desativar                                                                                   |
| A08 | Destaques     | selecionar entidade pública, cidade, ordem, período e status; prévia da Home                                                           |
| A09 | Configurações | parâmetros aprovados (prazo de preço, suporte, textos institucionais), sair                                                            |

Alterações comuns de um perfil aprovado podem ser publicadas sem nova aprovação integral. Analisar alterações críticas de identidade ou titularidade. Ainda é preciso definir os campos críticos e o que permanece público durante a análise.

## Fluxos críticos

Aprovação: consultar cadastro e localização pública/canais; aprovar somente válido. Correção: registrar motivo e campos a revisar; perfil permanece invisível até reenvio e aprovação. Suspensão: confirmar e registrar motivo; ocultar perfil e todos os conteúdos imediatamente nas consultas públicas. Reativação: restaurar apenas itens que ainda atendem regras de visibilidade (não reativar expirados, moderados ou arquivados).

Moderação posterior: publicações de anunciante aprovado não aguardam aprovação individual. Admin pode ocultar uma publicação e informar o motivo ao anunciante. A ocultação preserva o perfil e as demais publicações elegíveis. O fluxo de correção e a forma de comunicação ainda precisam ser detalhados. Restaurar não contorna expiração/status. Anunciante não consegue desfazer ocultação editando o registro. Alterações sensíveis registram responsável, data, ação e motivo (trilha operacional mínima proposta, não auditoria certificada).

Catálogo: verificar equivalência real, marca/modelo/variante/quantidade/unidade e código quando disponível. Não agrupar por semelhança textual. Ao corrigir vínculo, recalcular resultados. Evitar exclusão física de identidade referenciada; desativar/mesclar somente com revisão explícita das consequências.

Categorias e cidades: desativar com confirmação e resumo de impacto; preservar dados históricos e privados. Destaques manuais: não criar cópias do conteúdo; referências deixam de aparecer automaticamente se fonte indisponível. Ordem estável, sem alegação de popularidade.

## Aceite

Usuário comum ou anunciante não acessa endpoints admin; ações sensíveis confirmadas; filtros e paginação; motivo de correção/suspensão visível ao anunciante; restauração não ignora regras; aprovação/reflexo em app comprovados; nenhum contador inventado.
