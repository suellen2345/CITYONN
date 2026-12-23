# CITYONN — Front-end React Native + Expo

Aplicativo mobile (Android e iOS, com Web como alvo secundário) desenvolvido com **React Native** e **Expo**.
Este repositório contém **apenas o front-end**; o back-end (APIs, banco de dados, autenticação e regras de negócio) fica em um repositório independente. O app consome a API por HTTP, com a URL configurada por ambiente.

> Estado atual: infraestrutura pronta. Não há telas nem funcionalidades; `src/app/` contém só o layout raiz e uma rota vazia.

## Tecnologias

| Item                 | Versão                                                  |
| -------------------- | ------------------------------------------------------- |
| Expo SDK             | 58 (`expo ~58.1.3`)                                     |
| React Native / React | 0.88.2 / 19.3.0                                         |
| Expo Router          | ~58.1.0 (rotas em `src/app`, rotas tipadas)             |
| TypeScript           | ~6.0.3, modo `strict`                                   |
| ESLint / Prettier    | 9.x (flat config, `eslint-config-expo`) / 3.x           |
| Testes               | Jest 30 + `jest-expo` + React Native Testing Library 14 |

## Requisitos

- **Node.js** `22.13+` (linha 22), `24.3+` (linha 24) ou `26+`; versões ímpares (23, 25) não são suportadas pelo Expo SDK 58. O projeto foi validado com Node 22 (`.nvmrc`).
- npm 10+.
- Para rodar em dispositivo/emulador: Android Studio (emulador) e/ou Xcode (somente macOS), ou o aplicativo Expo Go / um development build.
  O Expo Go das lojas só roda a versão de SDK que ele suporta; se ele ainda não suportar o SDK 58, use um [development build](https://docs.expo.dev/develop/development-builds/introduction/) (`npx expo run:android` / `npx expo run:ios`).

## Instalação

```bash
npm install
cp .env.example .env.development   # e crie .env.production quando houver URL de produção
```

Preencha `EXPO_PUBLIC_API_URL` quando o back-end existir (veja `.env.example`). Sem ela o app abre normalmente; apenas chamadas HTTP falham com `ApiError` do tipo `config`.

## Como executar

```bash
npm start          # menu do Expo (QR code, a = Android, i = iOS, w = Web)
npm run android    # Android (emulador ou dispositivo)
npm run ios        # iOS (simulador; exige macOS)
npm run web        # Web (SPA; web.output = "single")
```

Após alterar variáveis de ambiente: `npx expo start --clear`.

## Scripts

| Script                           | O que faz                                                           |
| -------------------------------- | ------------------------------------------------------------------- |
| `start`, `android`, `ios`, `web` | Inicia o Expo / abre na plataforma                                  |
| `typecheck`                      | `tsc --noEmit`                                                      |
| `lint` / `lint:fix`              | ESLint local em `src` (inclui regras do Prettier)                   |
| `format` / `format:check`        | Prettier (escreve / apenas verifica)                                |
| `test` / `test:watch`            | Jest                                                                |
| `deps:check`                     | `expo install --check` (compatibilidade das dependências com o SDK) |
| `doctor`                         | `expo-doctor` (parte das checagens exige internet)                  |
| `check`                          | `typecheck` + `lint` + `format:check` + `test`                      |

## Estrutura

```text
.
├── src/
│   ├── app/            # rotas do Expo Router (_layout.tsx, index.tsx)
│   ├── components/     # componentes reutilizáveis
│   ├── features/       # código por funcionalidade
│   ├── hooks/
│   ├── services/       # api/ → cliente HTTP (apiClient, ApiError)
│   ├── types/          # tipos compartilhados (api.ts)
│   ├── constants/
│   ├── utils/
│   ├── theme/          # estrutura de design tokens (valores a definir)
│   └── config/         # env.ts → variáveis de ambiente validadas
├── assets/             # images/, fonts/, icons/
├── .agents/skills/     # skills do Codex (expo-router, expo-data-fetching, expo-design-system)
├── AGENTS.md           # instruções permanentes para o Codex
├── .env.example
├── app.json
└── eslint.config.js, .prettierrc, tsconfig.json
```

Alias de importação: `@/` aponta para `src/`.
As rotas ficam em `src/app/` (e não em `app/` na raiz) por ser o layout padrão atual do Expo, que mantém todo o código-fonte sob `src/`.

## Desenvolvimento

- Variáveis de ambiente: só `EXPO_PUBLIC_*`, lidas **apenas** em `src/config/env.ts`. São embutidas no bundle (públicas): nunca use segredos.
  `.env.development` vale em desenvolvimento; `.env.production` em `expo export` e builds de release.
- Chamadas HTTP: use `apiClient` de `@/services/api`. Ele aplica timeout, cancelamento via `AbortSignal` e converte falhas em `ApiError`.
- Instale dependências do ecossistema Expo com `npx expo install <pacote>`.
- Antes de abrir um PR: `npm run check`.
- Design: nenhum token tem valor ainda; defina-os em `src/theme/tokens.ts` antes de construir telas.

## Desenvolvendo com o OpenAI Codex

Abra a pasta deste repositório (`frontend/`) como raiz no Codex. Ele lê o `AGENTS.md` da raiz e descobre as skills em `.agents/skills/`. Reinicie o Codex se adicionar skills com ele já aberto.

## Catálogo público com Supabase

Preencha as duas variáveis Supabase de `.env.example` com a URL e a chave
publicável de `cityonn-dev`. O catálogo remoto é o modo padrão. Para rodar a
demonstração local, defina `EXPO_PUBLIC_CATALOG_SOURCE=mock`. Os testes
automatizados de interface usam essa fonte demonstrativa explicitamente pelo
ambiente de teste.

Para sincronizar o transporte, copie `contracts/public-v1.ts` e
`contracts/public-v1.cjs` de `CITYONN-SS` para
`src/services/catalog/transport/` e revise `public-v1.d.cts` quando mudarem as
assinaturas dos validadores. O cliente usa o schema `api` e imagens pelo caminho
público da Edge Function.

Exporte com `npx expo export --platform web`. Sirva `dist` como SPA e
configure o host para servir `index.html` nas rotas do aplicativo, mantendo os
arquivos estáticos com seus caminhos originais. Assim perfis e detalhes com
UUID são resolvidos no navegador, inclusive para registros criados após o build.
Uma URL direta pode incluir `?cityId=<uuid>` para abrir o registro no contexto
da cidade correspondente.
