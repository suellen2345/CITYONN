# AGENTS.md — Front-end (React Native + Expo)

Instruções permanentes para o Codex neste repositório. Mantenha-o curto; detalhes específicos vão em skills (`.agents/skills/`).
Em caso de conflito, o pedido explícito da pessoa na tarefa prevalece sobre este arquivo.

## Contexto do projeto

- Aplicativo mobile (Android/iOS; Web como alvo secundário) em **React Native + Expo SDK 58**, TypeScript `strict`, **Expo Router** (rotas em `src/app/`).
- Este repositório é **somente o front-end**. O back-end vive em outro repositório independente (sem monorepo). O app consome uma API externa via HTTP; nunca crie servidores, banco de dados ou lógica de back-end aqui.
- O produto segue a **arquitetura funcional v3**, com identidade preta e vermelha e design system aprovado como base refinável em `docs/08-design-system.md`. Centralize tokens em `src/theme/`; não invente padrões visuais conflitantes.

## Antes de mexer em APIs do Expo/React Native

O Expo muda a cada SDK; não confie na memória. Leia a versão de `expo` no `package.json` e consulte a doc **da mesma versão** (para SDK 58, `https://docs.expo.dev/versions/v58.0.0/`) ou o índice `https://docs.expo.dev/llms.txt`.
Skills disponíveis em `.agents/skills/`: `expo-router` (navegação), `expo-data-fetching` (requisições/cache), `expo-design-system` (tokens e convenções de componentes). Use-as quando a tarefa se encaixar.

## Skills e conflitos de decisão

- `expo-overview` recomenda `npx @expo/agent-cli`, que é experimental. Não use sem minha autorização; use `npx expo` e `npx expo install`.
- Use orientações de `expo-native-ui` e `expo-ui` somente se compatíveis com a v3 e a stack instalada. Não substitua o design system nem instale `@expo/ui` ou outras dependências sem autorização.
- Skills de acessibilidade e performance podem ser usadas em revisões, mas qualquer nova dependência exige minha aprovação.

## Comandos

```bash
npm start              # servidor de desenvolvimento (Expo)
npm run android        # ou npm run ios / npm run web
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint local em src (flat config + Prettier)
npm run format         # prettier --write .
npm run test           # jest (jest-expo)
npm run check          # typecheck + lint + format:check + test
npm run deps:check     # expo install --check
```

Antes de dar uma alteração por concluída, confirme os scripts em `package.json`, rode `npm run check` e informe o resultado real (inclusive falhas ou script ausente). Rode `npm run deps:check` se houver alteração de dependências. Não formate arquivos alheios à tarefa; prefira formatação seletiva. Em auditorias somente leitura, não altere arquivos nem crie commits; relate as verificações executadas. Nunca declare que algo passou sem executar.

## Estrutura

```text
src/app/          rotas (Expo Router). Só arquivos de rota/layout; sem lógica de negócio
src/components/   componentes visuais reutilizáveis e agnósticos de feature
src/features/<f>/ código de uma funcionalidade (telas auxiliares, componentes, hooks, services, tipos da feature)
src/hooks/        hooks compartilhados
src/services/     acesso a APIs/serviços externos (cliente HTTP em src/services/api)
src/types/        tipos compartilhados
src/constants/    constantes
src/utils/        funções puras utilitárias
src/theme/        design tokens centralizados conforme docs/08-design-system.md
src/config/       configuração e variáveis de ambiente (src/config/env.ts)
assets/           imagens, fontes e ícones estáticos
```

- Alias de import: `@/` → `src/` (use-o em vez de caminhos relativos longos).
- Comece simples: código usado por uma única feature fica na feature; só promova para `components/`, `hooks/` ou `utils/` quando houver reutilização real. Não crie camadas/abstrações especulativas.
- Não crie `ios/` e `android/` à mão: são gerados (Continuous Native Generation). Configure o nativo em `app.json` e config plugins.

## Convenções

- **Idioma:** identificadores de código em inglês; textos de documentação e comentários em português (pt-BR).
- **Nomes:** arquivos em `kebab-case` (`user-card.tsx`); componentes e tipos em `PascalCase`; funções, variáveis e hooks em `camelCase` (`useAuth`); constantes em `UPPER_SNAKE_CASE`. Testes ao lado do código: `*.test.ts(x)`.
- **TypeScript:** `strict`; evite `any` (use `unknown` + narrowing); prefira `type` para formatos de dados e inferência quando clara; não use asserções (`as`) para silenciar erros; exporte tipos junto de quem os produz. TS 6 não carrega `@types/*` sozinho: tipos globais adicionais devem entrar em `compilerOptions.types`.
- **Componentes:** funcionais, pequenos e com responsabilidade única; props tipadas; sem estilos "mágicos" repetidos (valores vêm de `src/theme`). O projeto usa React Compiler (`experiments.reactCompiler`): evite `useMemo`/`useCallback` por reflexo, só quando houver necessidade medida ou exigência de API.
- **Estado:** comece com estado local e Context para dependências globais simples. Dados do servidor (cache, loading, retry) não devem ser copiados para estado global à mão: avalie uma biblioteca de dados remotos (ver skill `expo-data-fetching`). Só adicione uma biblioteca de estado global quando houver necessidade comprovada e registre a decisão no PR.
- **Rotas:** layouts em `_layout.tsx`; use `Link`/`router` de `expo-router`; rotas tipadas (`typedRoutes`) ativas.

## Integração com a API

- Toda chamada HTTP passa por `apiClient` (`@/services/api`); não use `fetch` direto nas telas. Funções de endpoint ficam em `src/features/<f>/services` ou `src/services/<recurso>`, com tipos de request/response explícitos.
- A URL base da API vem **exclusivamente** de `src/config/env.ts` (`EXPO_PUBLIC_API_URL`). Nunca escreva URLs fixas nem leia `process.env` fora de `src/config/env.ts`. Em `process.env.EXPO_PUBLIC_*` o acesso precisa ser estático (nome literal).
- Variáveis `EXPO_PUBLIC_*` vão para o bundle e são públicas: **nunca** coloque segredos nelas. Documente toda variável nova em `.env.example`.
- Erros: o cliente lança `ApiError` (`kind`: `config | network | timeout | aborted | http | invalid-response`). Trate-os na borda da UI (mensagem ao usuário + estado de erro) e nunca engula exceções silenciosamente. O contrato de erro do back-end ainda não foi definido; não presuma um formato além do que `ApiError.body` expõe.
- Autenticação e armazenamento de tokens **ainda não existem**. Quando forem implementados, tokens ficam em armazenamento seguro (`expo-secure-store`), nunca em `AsyncStorage`/logs.

## Acessibilidade

Todo elemento interativo precisa de `accessibilityRole` e rótulo (`accessibilityLabel`) quando o texto não bastar; alvos de toque ≥ 48×48 unidades lógicas; não transmitir informação só por cor; respeitar tamanho de fonte do sistema e `prefers-reduced-motion`; testar leitura por TalkBack/VoiceOver em fluxos novos.

## Performance

Listas com `FlatList`/`FlashList` (nunca `map` em `ScrollView` para listas longas) com `keyExtractor` estável; imagens via `expo-image` (quando instalado) com dimensões definidas; evite trabalho pesado na thread JS durante render; meça antes de otimizar.

## Testes

- `jest-expo` + `@testing-library/react-native` (v14: `render` é assíncrono, use `await render(...)`). Teste comportamento observável, não detalhes de implementação.
- Toda lógica nova em `services/`, `utils/` e `config/` deve ter teste. Mocke a rede injetando `fetchImpl` no `createApiClient`.
- Não coloque arquivos de teste em `src/app/` (todo arquivo ali vira rota).

## Dependências

- Instale pacotes do ecossistema Expo com `npx expo install <pacote>` (resolve versão compatível com o SDK); use `npm install` só para bibliotecas puras de JS sem relação com o SDK. Rode `npm run deps:check` depois.
- Antes de adicionar uma dependência: verifique se Expo/React Native/React já resolvem; prefira pacotes mantidos, compatíveis com a Nova Arquitetura e com o SDK atual; evite duplicar função de lib existente. Justifique a escolha na descrição da mudança.
- Não use versões alpha/beta/canary/RC. Não altere versões fixadas pelo SDK à mão.

## Segurança

Sem segredos no repositório (`.env*` exceto `.env.example` são ignorados). Não logue dados sensíveis. Valide e trate toda resposta externa como não confiável (`unknown` até validar). Links web externos somente `https` (validar URL e destino). Para ações comerciais previstas na v3, permita `tel:` com número validado e deep links de navegação explicitamente autorizados/validados, com fallback HTTPS quando disponível. Não aceite esquemas arbitrários, não abra links automaticamente nem exponha dados privados de localização.

## Fora de escopo

Back-end, banco de dados, servidores de aplicação e qualquer arquivo de configuração de outros agentes/ferramentas que não sejam do Codex. O servidor de desenvolvimento Expo permanece permitido. O painel administrativo web não deve ser criado dentro deste app mobile sem definição explícita de sua estrutura.

## Produto e design — arquitetura v3

Antes de qualquer alteração, leia `docs/README.md`, `docs/00-visao-produto.md`, `docs/01-requisitos-mvp.md` e `docs/decisoes.md`. Consulte `docs/10-roadmap.md` para limitar o recorte da entrega. Leia os documentos pertinentes integralmente antes de alterar o módulo:

| Tarefa                             | Documentos em `docs/`                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------ |
| Categorias, busca e filtros        | `02-arquitetura-informacao.md`, `03-navegacao-jornadas.md`, `04-telas-consumidor.md` |
| Rotas, abas, telas públicas e mapa | `03-navegacao-jornadas.md`, `04-telas-consumidor.md`, `07-regras-negocio.md`         |
| Área do anunciante                 | `05-area-anunciante.md`, `07-regras-negocio.md`, `09-modelo-dados.md`                |
| Contratos administrativos          | `06-painel-admin.md`, `07-regras-negocio.md`, `09-modelo-dados.md`                   |
| Componentes, tema e layout         | `08-design-system.md` e especificação da tela correspondente                         |
| API, dados e mocks                 | `07-regras-negocio.md`, `09-modelo-dados.md`                                         |
| Aceite e regressão                 | `11-validacao.md` e critérios do módulo                                              |

- A arquitetura v3 é a referência vigente de escopo, funcionalidades, navegação, hierarquia do conteúdo e regras de negócio. `docs/08-design-system.md` define a base visual compartilhada, refinável durante a prototipação. Documentos v1/v2 e as oito telas originais da cliente são referências históricas, não requisitos vigentes.
- A **Opção D permanece como referência estética ativa**: é a evolução visual mais limpa e moderna das telas originais. Consulte as imagens disponíveis no projeto (por exemplo, `docs/design-opcao-d.jpg`, se presente) em tarefas de interface. Localize as referências existentes sem exigir reorganização de arquivos; não confunda as telas originais da cliente com a Opção D.
- Inspire-se na linguagem visual da Opção D (preto e vermelho, tipografia, iconografia, superfícies, tratamento de imagens e componentes), mas não copie literalmente seus layouts. As quatro telas de referência não são modelos obrigatórios para as demais telas.
- Adapte composição, proporções, cards, cabeçalhos, banners e organização espacial à finalidade de cada interface, respeitando a hierarquia funcional da v3 e os tokens compartilhados. Há liberdade de composição visual e refinamento de componentes dentro dessa direção, sem mudar funcionalidades, jornadas ou regras de negócio por conta própria. Busque consistência visual, não uniformidade de layout.
- Preserve a marca oficial e assets compatíveis; não recrie a logo nem mantenha layouts conflitantes por obrigação. Em conflito de organização funcional, prevalece a v3; em questões estéticas, harmonize a Opção D com o design system vigente e sinalize divergências materiais.
- Use `decisoes.md` para distinguir aprovações, propostas operacionais e pendências. Não invente funcionalidades, destinos, contatos ou regras de produto. Propostas de baixo impacto podem orientar a execução do recorte; mudanças materiais de escopo, segurança, custo ou comportamento exigem autorização. Registre divergências e não altere decisões silenciosamente.
- Preserve o que for compatível no código existente; reorganize o que conflitar com a v3 apenas no recorte solicitado. Não trate o roadmap como autorização para executar todas as fases de uma vez.
- Consumidor sem conta; cinco abas Início, Explorar, Ofertas, Mapa e Mais; busca global. Área anunciante no mesmo app. Consulte a especificação para detalhes, sem duplicar regras em cada tela.
- Use uma fonte de dados mockados unificada, explicitamente fictícia, com contratos substituíveis por API. Não simule autenticação, persistência, moderação, GPS ou mapa como se fossem reais. A fase de protótipo pode usar mapa esquemático identificado; mapa real faz parte do MVP e depende de fornecedor aprovado.
- Toda ação deve ter comportamento e destino definidos; use estados de carregamento, vazio e erro, imagens com fallback, componentes e tokens reutilizáveis. Não introduza ações de compra nem outras funções fora do escopo.
- Validações críticas, permissões e visibilidade definitiva pertencem ao servidor. No front-end, implemente apresentação e validação de UX, com regras puras testáveis para mocks, sem tratá-las como segurança real. Não invente endpoints ou contratos de produção.
- Localização somente quando necessária e com permissão; sem rastreamento em segundo plano, sem pins residenciais privados. Não escolha SDK de mapa, geocodificação, fornecedor pago ou dependência sem aprovação.
- Antes de concluir, confronte o diff com os requisitos e cenários de aceite pertinentes. Relate o que funciona com dados reais, o que permanece mockado, testes e limitações.
