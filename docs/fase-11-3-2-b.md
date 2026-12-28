# Fase 11.3.2-B — Catálogo demonstrativo persistente

Em 28/12/2026, a carga `cityonn-demo-passos-v1` foi publicada em `cityonn-dev`. O script confirmou o projeto, o vínculo local, a organização e a região antes de escrever. A carga reutilizou Passos–MG, seus UUIDs, as 12 categorias, as 49 subcategorias e a ordem existente da Home. A fonte é a mesma fábrica TypeScript usada pelo modo mock. [Diagnóstico da Fase 11.3.2-A](fase-11-3-2-a.md)

## Conteúdo

| Tipo                                    | Registros persistidos |
| --------------------------------------- | --------------------: |
| Anunciantes, com vínculo a Passos       |                    34 |
| Classificações de anunciantes           |                    96 |
| Unidades com endereço e coordenadas     |                     5 |
| Contatos fictícios                      |                    35 |
| Identidades canônicas de produto        |                    29 |
| Anúncios de produtos                    |                    73 |
| Anúncios de serviços                    |                    27 |
| Promoções                               |                    24 |
| Cupons                                  |                    11 |
| Eventos                                 |                    10 |
| Destaques editoriais                    |                     4 |
| Vínculos de classificação dos conteúdos |                   145 |
| Referências e objetos de mídia          |                    43 |

Foram reutilizados os perfis e relacionamentos originais, incluindo Mercado Santa Clara, Restaurante Panelinha, Conserto Rápido e outros. O catálogo preserva preços em centavos, variantes, ofertas, cupons com condições fictícias, eventos com modalidades de entrada e os casos de vigência, moderação e preços vencidos. A janela de cada conteúdo e as confirmações de preço foram ancoradas no instante da primeira carga, mantendo seus deslocamentos relativos. O anúncio de arroz já moderado manteve o bloqueio e foi vinculado como pendente, pois o índice de unicidade do schema reserva o par anunciante–produto até para anúncios moderados.

Os nomes de perfil recebem “Demonstração”. Os endereços são fictícios e os canais usam DDD 00 ou domínios `.invalid`. A carga não cria usuários, documentos ou perfis de administração. As fotos do [inventário local](../assets/images/catalog/README.md), incluindo o símbolo original do Mercado Santa Clara, foram associadas a perfis, anúncios, promoções e eventos conforme o slot suportado. A entrega pública usa o bucket privado e a Edge Function comerciais já existentes. As superfícies canônicas continuam sem imagem no contrato público atual. Horários e áreas de atendimento dos perfis foram preservados no texto descritivo onde não existe campo equivalente no DTO.

## Proteção de rotas e contatos

A migration `20261224063000_demo_catalog.sql` usa `core.advertisers.is_demo` com padrão `false` e expõe `is_demo: true` nas localizações e nos contatos dos anunciantes demonstrativos. O contrato dos demais anunciantes conserva o formato anterior. O frontend reconhece a indicação e reutiliza as proteções existentes para bloquear rotas externas e aberturas de contatos fictícios. Os pins mantêm seleção, resumo e navegação interna ao perfil.

A prévia transacional conferiu a ausência de grants de escrita para o papel autenticado sobre o novo campo e o manifesto privado. As RPCs comuns de anunciante não recebem esse campo. A curadoria demonstrativa vincula a autoria operacional ao lote, e os destaques normais continuam exigindo autoria administrativa. O histórico de migrations confirmou a aplicação exclusiva da versão `20261224063000`.

## Operação

Com a configuração já existente de `cityonn-dev`, rode no repositório de backend. O caminho abaixo supõe o frontend no diretório irmão `CITYONN`.

```powershell
node scripts/demo-catalog.cjs plan ../CITYONN
node scripts/demo-catalog.cjs load ../CITYONN
node scripts/demo-catalog.cjs refresh ../CITYONN
node scripts/demo-catalog.cjs remove ../CITYONN cityonn-demo-passos-v1
```

- `plan` resolve cidade e taxonomia e imprime as quantidades previstas em leitura.
- `load` testa a inserção com rollback, reserva o manifesto privado, envia as imagens e publica o lote em uma transação. Após uma interrupção, execute o mesmo comando com a mesma revisão dos mocks e imagens. Um upload existente só é aceito se os bytes corresponderem ao hash planejado. Um lote pronto retorna `already_loaded` e verifica as contagens, sem alterar a vigência.
- `refresh` reancora as datas e confirmações de preço do mesmo lote e conserva seus UUIDs. Use-o quando os períodos de demonstração precisarem ser renovados.
- `remove` é uma operação futura e exige o nome exato do lote. Exclui em ordem de dependência apenas as chaves registradas no manifesto e, depois, seus objetos de mídia. Se houver falha de Storage, repita o comando para retomar a etapa. Uma referência SQL de fora do lote que impeça a exclusão interrompe a transação. Execute a manutenção com um operador por vez.

Uma mudança de composição ou de bytes nos assets precisa de revisão explícita do manifesto. O carregador rejeita um manifesto divergente para o mesmo lote. A segunda execução retornou `already_loaded`, com as mesmas contagens por tipo. `refresh` e `remove` foram documentados para uso futuro e não foram executados nesta entrega.

## Validação pública e no aplicativo

- **Home.** Cinco categorias, quatro ofertas, três próximos eventos e três destaques. A API e a tela do app remoto exibiram conteúdo. [Home](fase-11-3-2-b-capturas/home.png)
- **Negócios, produtos e serviços.** Supermercados retornou negócios, produtos e ofertas. A categoria Serviços retornou prestadores e serviços. [Explorar](fase-11-3-2-b-capturas/explorar.png) · [Serviços](fase-11-3-2-b-capturas/servicos.png)
- **Campanhas e agenda.** As listas públicas retornaram 18 ofertas, nove cupons e nove eventos. [Ofertas](fase-11-3-2-b-capturas/ofertas.png) · [Cupons](fase-11-3-2-b-capturas/cupons.png) · [Eventos](fase-11-3-2-b-capturas/eventos.png)
- **Comparação.** O detalhe do leite retornou e exibiu quatro estabelecimentos com preço atualizado, com mínimo de R$ 4,99. A RPC de listagem geral `list_comparable_products_v1` retornou HTTP 500, código `57014`, em três tentativas com os parâmetros padrão. A revisão automática rejeitou a etapa proposta de uma migration adicional para a consulta por considerá-la fora do escopo autorizado desta fase. A mudança permaneceu fora do backend e a lista geral segue pendente. [Ranking do leite](fase-11-3-2-b-capturas/ranking.png)
- **Mapa.** Cinco localizações públicas, todas marcadas como demonstrativas. Na Web, um pin foi selecionado sobre a cartografia, exibiu o resumo e a ação “Ver perfil”, sem “Como chegar”. O mesmo comportamento foi conferido pela Lista. [Pin](fase-11-3-2-b-capturas/mapa-pin.png) · [Lista](fase-11-3-2-b-capturas/mapa-lista-selecao.png)
- **Perfil e mídia.** O perfil do Mercado Santa Clara retornou três contatos demonstrativos. Telefone, site e WhatsApp apareceram sem ações externas. A Edge respondeu HTTP 200 com os tipos esperados para o logo PNG, a capa JPEG e uma imagem de oferta JPEG. [Perfil](fase-11-3-2-b-capturas/perfil.png)

As capturas são de uma execução Web em Edge a 400 × 861 px. O aceite nativo permanece pendente. Ícones repetidos e paridade das fotos canônicas seguem no escopo da Fase 11.3.2-C.

`npm.cmd run check` passou no frontend com 154 testes em 35 suítes. O backend passou a checagem de sintaxe dos dois scripts, os dois testes do transporte público e a prévia da migration. O lote permaneceu publicado. A conta reservada, a taxonomia, o Auth global e os secrets ficaram intactos.
