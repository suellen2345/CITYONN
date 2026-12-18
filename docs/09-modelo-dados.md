# 09 — Modelo conceitual e contratos de dados

Não é schema de migrations. Escolher tecnologia após leitura do repositório. Identificadores estáveis, timestamps, dinheiro em centavos, estados explícitos. Não persistir projeções duplicadas como fontes de verdade.

| Entidade           | Campos essenciais propostos                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User               | id, nome, email único, referência de autenticação, papel anunciante/admin, status                                                                                         |
| City               | id, nome, UF, timezone, centro lat/lon, ativa                                                                                                                             |
| Category           | id, nome, slug, ícone, modelo commerce/food/services/events, ordem, ativa, ordemHome opcional                                                                             |
| Subcategory        | id, categoryId, nome, ordem, ativa                                                                                                                                        |
| BusinessProfile    | id, ownerId, cityId, tipo, nome, descrição, logo/capa, status, motivo de análise, horários, timestamps                                                                    |
| BusinessCategory   | businessId, categoryId, subcategoryId opcional                                                                                                                            |
| BusinessContact    | id, businessId, tipo, valor normalizado, público                                                                                                                          |
| BusinessLocation   | businessId, endereço público opcional, lat/lon opcionais, confirmado, modalidades, área atendida                                                                          |
| CatalogProduct     | id, nome, marca, modelo, variante, quantidade, unidade, GTIN opcional, mídia, ativo                                                                                       |
| ProductListing     | id, businessId, categoryId, subcategoryId, nome, descrição, atributos, catalogId opcional, confirmação vínculo, preçoCentavos, priceConfirmedAt, mídia, estado, moderação |
| ServiceListing     | id, businessId, classificação, título, descrição, priceMode, valor opcional, modalidades, área, mídia, estado, moderação                                                  |
| Promotion          | id, businessId, referência tipada produto/serviço, preço promocional, início/fim, condições, mídia opcional, estado, moderação                                            |
| Coupon             | id, businessId, classificação, título, benefício tipo/valor/texto, condições, código opcional, início/fim, mídia, estado, moderação                                       |
| Event              | id, businessId, cityId, classificação, título, descrição, início/fim, local/endereço/coordenadas, modalidade acesso, valor/link opcionais, mídia, estado, moderação       |
| FeaturedContent    | id, cityId, tipo e id de conteúdo, ordem, início/fim, ativo                                                                                                               |
| MediaAsset         | id, ownerId, storageKey, tipo, tamanho, dimensões, miniatura, visibilidade                                                                                                |
| CatalogLinkRequest | id, listingId, atributos/evidência, status, decisão admin                                                                                                                 |
| AdminAction        | id, adminId, alvo tipado, ação, motivo, timestamp                                                                                                                         |

## Relações

City 1:N BusinessProfile; User 1:N BusinessProfile conceitualmente (MVP restringe a 1); BusinessProfile N:M Category via vínculo; Category 1:N Subcategory; BusinessProfile 1:N contatos/publicações, localização pública única no MVP; CatalogProduct 1:N ProductListing com vínculo confirmado ou ausente; Promotion aponta a exatamente um ProductListing ou ServiceListing do próprio perfil; Coupon/Event pertencem ao perfil; FeaturedContent aponta a conteúdo ou perfil existente da mesma cidade. Tipos polimórficos devem ter integridade validada. Mídia compartilhada somente com autorização. Cidade do evento consistente com perfil no MVP (proposta; eventos multicidade futuros).

## Consultas e comandos (contratos sem URL imposta)

Públicos: listar cidades/categorias, home por cidade, listagens paginadas por tipo/filtro, busca global/contextual, perfil e detalhe tipado, comparação por catálogo, mapa por limites geográficos e categoria. Retornar apenas dados públicos elegíveis; preço efetivo calculado de forma consistente, timestamps e validade. Mapa retorna coordenadas públicas e IDs, não endereços privados.

Anunciante: autenticação, meu perfil/status, editar e reenviar cadastro, CRUD lógico próprios conteúdos, upload, confirmar preço, solicitar vínculo, publicar/pausar/arquivar. Admin: filas, aprovação/correção/suspensão, moderação, catálogo, categorias, cidades, destaques, parâmetros. Retornos com erros estruturados (campo, código, mensagem), paginação estável e tratamento de concorrência. Servidor controla propriedade, status e horário. Confirmar preço atualiza a data mesmo sem mudança de valor. Instantes são armazenados em UTC e exibidos com o fuso IANA da cidade. A escrita de promoções deve impedir conflitos de intervalo dentro da mesma transação. Encerramento antecipado registra instante independente do fim programado para promoção, cupom e evento. Motivos de moderação e registros de análise cadastral crítica pertencem a contratos restritos, fora das projeções públicas.

## Mock unificado

Implementar repositório/adaptador com os mesmos contratos de leitura usados pela API futura. Seeds determinísticos fictícios: Passos ativa, uma cidade de teste não pública, 12 categorias, perfis empresa/autônomo/organizador, 3 lojas com mesmo arroz Marca A 5 kg, outra marca e variante, produto sem catálogo, preço antigo, promoção vigente/futura/expirada, cupom válido/expirado, evento futuro/passado, perfil pendente/suspenso, profissional sem pin, conteúdo moderado. Imagens locais ou fallback. Coordenadas de teste explicitamente fictícias e nunca expostas como negócios reais. Usar relógio de teste controlado para validar expiração. Projeções derivadas, não mock por tela. Separar fixtures públicas e privadas.

## Pendências técnicas

Banco, API, autenticação, storage, provedor de mapa/geocodificação, limites de upload, cache, índices, deployment e política de dados dependem do repositório e orçamento. Não escolher fornecedores ou credenciais arbitrariamente. Índices esperados em cidade/status, catálogo, vigência, busca e geoespacial conforme tecnologia.
