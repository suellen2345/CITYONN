# CITYONN — Documentação funcional v3

Consolidada em 16/12/2026. Esta é a referência funcional para a reorganização do produto, não uma declaração de software implementado.

## Como usar

Leia 00 e 01 antes de qualquer alteração. Consulte 02–09 conforme o módulo e siga 10 para a ordem de entrega. `decisoes.md` distingue decisões aprovadas, especificações propostas e pendências técnicas. `11-validacao.md` contém cenários de aceite transversais.

| Arquivo                                                          | Conteúdo                          |
| ---------------------------------------------------------------- | --------------------------------- |
| [00-visao-produto.md](00-visao-produto.md)                       | Propósito e públicos              |
| [01-requisitos-mvp.md](01-requisitos-mvp.md)                     | Escopo e requisitos rastreáveis   |
| [02-arquitetura-informacao.md](02-arquitetura-informacao.md)     | Classificação e modelos           |
| [03-navegacao-jornadas.md](03-navegacao-jornadas.md)             | Rotas e contratos de navegação    |
| [04-telas-consumidor.md](04-telas-consumidor.md)                 | Telas públicas                    |
| [05-area-anunciante.md](05-area-anunciante.md)                   | Cadastro, painel e formulários    |
| [06-painel-admin.md](06-painel-admin.md)                         | Gestão web                        |
| [07-regras-negocio.md](07-regras-negocio.md)                     | Invariantes e estados             |
| [08-design-system.md](08-design-system.md)                       | Tokens e componentes              |
| [09-modelo-dados.md](09-modelo-dados.md)                         | Entidades e contratos conceituais |
| [10-roadmap.md](10-roadmap.md)                                   | Implementação incremental         |
| [decisoes.md](decisoes.md)                                       | Registro de decisões              |
| [auditoria-regras-comerciais.md](auditoria-regras-comerciais.md) | Auditoria da Fase 6.1             |
| [catalogo-demonstrativo.md](catalogo-demonstrativo.md)           | Catálogo da Fase 6.2              |
| [11-validacao.md](11-validacao.md)                               | Testes e aceite                   |

## Precedência e limites

A v3 substitui funcionalmente `cityonn-requisitos.md` e `arquitetura-mvp.md` v2. Preserve-os como histórico fora da documentação ativa. Os documentos v3 são complementares; conflitos devem ser resolvidos pelo registro de decisões, não por invenção do agente. As regras operacionais detalhadas são bases propostas onde não houve aprovação explícita. Escolhas que alterem escopo, segurança, custo ou comportamento aprovado exigem validação antes da implementação.

Fontes: requisitos originais, arquitetura v2, conversa exportada do Claude e decisões posteriores desta conversa. O ZIP v1 contém capturas, não código; não foram auditados repositório, dependências, AGENTS.md existentes, API ou marca original. Não se presume que as telas estejam implementadas. React Native + Expo + TypeScript é a stack declarada originalmente, a verificar no repositório.

## Fundação geográfica

Consulte [Mapa e geolocalização](mapa-e-geolocalizacao.md) para as decisões da Fase 7.1 e a integração cartográfica da Fase 7.2.
