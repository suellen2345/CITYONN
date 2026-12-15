# AGENTS.md — Front-end (React Native + Expo)

Instruções permanentes para o Codex neste repositório. Mantenha-o curto; detalhes específicos vão em skills (`.agents/skills/`).
Em caso de conflito, o pedido explícito da pessoa na tarefa prevalece sobre este arquivo.

## Contexto do projeto

- Aplicativo mobile (Android/iOS; Web como alvo secundário) em **React Native + Expo SDK 58**, TypeScript `strict`, **Expo Router** (rotas em `src/app/`).
- Este repositório é **somente o front-end**. O back-end vive em outro repositório independente (sem monorepo). O app consome uma API externa via HTTP; nunca crie servidores, banco de dados ou lógica de back-end aqui.
- Ainda **não há identidade visual definida**. Não invente cores, fontes ou estilos: use `src/theme/` e peça a definição quando faltar.

## Antes de mexer em APIs do Expo/React Native

O Expo muda a cada SDK; não confie na memória. Leia a versão de `expo` no `package.json` e consulte a doc **da mesma versão** (`https://docs.expo.dev/versions/v58.0.0/`) ou o índice `https://docs.expo.dev/llms.txt`.
Skills disponíveis em `.agents/skills/`: `expo-router` (navegação), `expo-data-fetching` (requisições/cache), `expo-design-system` (tokens e convenções de componentes). Use-as quando a tarefa se encaixar.

## Skills e conflitos de decisão

- `expo-overview` recomenda `npx @expo/agent-cli`, que é experimental. Não use sem minha autorização; use `npx expo` e `npx expo install`.
- Não aplique `expo-native-ui` nem `expo-ui` enquanto não houver design definido: não escolha cores, fontes ou estilos, nem instale `@expo/ui` por conta própria.
- Skills de acessibilidade e performance podem ser usadas em revisões, mas qualquer nova dependência exige minha aprovação.

## Comandos

```bash
npm start              # servidor de desenvolvimento (Expo)
npm run android|ios|web
npm run typecheck      # tsc --noEmit
npm run lint           # expo lint (ESLint flat config + Prettier)
npm run format         # prettier --write .
npm run test           # jest (jest-expo)
npm run check          # typecheck + lint + format:check + test
npm run deps:check     # expo install --check
```

Antes de dar uma tarefa por concluída, rode `npm run check` e informe o resultado real (inclusive falhas). Nunca declare que algo passou sem executar.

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
src/theme/        design tokens (valores ainda a definir)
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
- A URL vem **exclusivamente** de `src/config/env.ts` (`EXPO_PUBLIC_API_URL`). Nunca escreva URLs fixas nem leia `process.env` fora de `src/config/env.ts`. Em `process.env.EXPO_PUBLIC_*` o acesso precisa ser estático (nome literal).
- Variáveis `EXPO_PUBLIC_*` vão para o bundle e são públicas: **nunca** coloque segredos nelas. Documente toda variável nova em `.env.example`.
- Erros: o cliente lança `ApiError` (`kind`: `config | network | timeout | aborted | http | invalid-response`). Trate-os na borda da UI (mensagem ao usuário + estado de erro) e nunca engula exceções silenciosamente. O contrato de erro do back-end ainda não foi definido; não presuma um formato além do que `ApiError.body` expõe.
- Autenticação e armazenamento de tokens **ainda não existem**. Quando forem implementados, tokens ficam em armazenamento seguro (`expo-secure-store`), nunca em `AsyncStorage`/logs.

## Acessibilidade

Todo elemento interativo precisa de `accessibilityRole` e rótulo (`accessibilityLabel`) quando o texto não bastar; alvos de toque ≥ 44×44 pt; não transmitir informação só por cor; respeitar tamanho de fonte do sistema e `prefers-reduced-motion`; testar leitura por TalkBack/VoiceOver em fluxos novos.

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

Sem segredos no repositório (`.env*` exceto `.env.example` são ignorados). Não logue dados sensíveis. Valide e trate toda resposta externa como não confiável (`unknown` até validar). Abrir links externos apenas com `https`.

## Fora de escopo

Back-end, banco de dados, servidores locais e qualquer arquivo de configuração de outros agentes/ferramentas que não sejam do Codex.

## Produto e design

Os requisitos do produto est?o em `docs/requisitos.md` e a imagem de refer?ncia em `docs/design-8-telas.jpg`. Leia os dois antes de criar ou alterar qualquer tela. Em conflito entre a imagem e os requisitos, os requisitos vencem. Os requisitos descrevem o escopo **atual**, n?o um teto. Tela, fluxo ou integra??o novos s?o permitidos quando a tarefa pedir explicitamente; nesse caso, atualize `docs/requisitos.md` na mesma tarefa, registrando o que entrou, antes ou junto do c?digo. Item listado como fora do escopo ou futuro s? entra se a tarefa disser explicitamente que ele mudou de se??o.

Continuam valendo sempre: nenhum fluxo de compra dentro do app (carrinho, checkout, pedidos, carteira, cashback, premium), nenhum dado real inventado (empresa, pre?o ou avalia??o de exemplo ? seed fict?cio e deve estar registrado como seed nos requisitos), e nenhuma tela nova sem atualizar os requisitos.
