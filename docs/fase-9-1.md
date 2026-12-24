# Fase 9.1 — Acesso do anunciante

A aba Mais abre a área do anunciante. A conta usa Supabase Auth de `cityonn-dev`. O aplicativo confirma a identidade pelo contrato comercial, inicializa o perfil pessoal com o nome do titular e consulta os vínculos vigentes em `api.current_authority`. O contexto é escolhido por sessão de uso e cada leitura privada identifica o anunciante pelo UUID aceito pelo backend.

O cadastro comercial, o dashboard, o perfil e a central de conteúdos têm entradas protegidas com indicação de indisponibilidade. Configurações permite trocar de contexto quando há múltiplos vínculos e sair. O estado `rejected` do contrato cobre o indeferimento com possibilidade de correção. A consulta pública segue com o cliente anônimo do catálogo. Os links de Auth abrem mesmo quando a inicialização do catálogo público falha ou não encontra cidades ativas.

## Configuração de desenvolvimento

- Use as variáveis públicas do Supabase em `.env.example` para o projeto `cityonn-dev`.
- Rode o Web em `http://localhost:3000`. Os redirects exatos são `/auth/callback` e `/auth/reset-password` nessa origem. O host SPA deve carregar `index.html` para esses caminhos e enviar `Referrer-Policy: no-referrer` para evitar encaminhar a URL do callback. Use HTTPS em uma hospedagem remota e revise a origem permitida antes de publicar.
- No aplicativo nativo, use um build de desenvolvimento com SecureStore e o esquema existente `frontend`. Os redirects exatos `frontend:///auth/callback` e `frontend:///auth/reset-password` foram autorizados e verificados no Auth de desenvolvimento.
- Abra o e-mail no mesmo navegador e origem ou na mesma instalação que iniciou o fluxo. O SDK troca um código PKCE de uso único. A recuperação usa armazenamento em memória para a sessão transitória.
- A sessão comercial persiste no armazenamento seguro do sistema no nativo e no armazenamento local da origem Web. O build Web é uma SPA e seu armazenamento é acessível ao JavaScript da origem. A hospedagem precisa de proteção contra XSS, além de manter callbacks fora da telemetria. O logout revoga a sessão corrente e limpa os dados privados em memória. O token de acesso segue o vencimento do provedor.

## Validação

O Edge em viewport de 390 × 844 exibiu as cinco abas sem sessão e bloqueou o acesso direto a configurações sem login. A validação usou contas sintéticas de cityonn-dev com Mailtrap, confirmação por PKCE, inicialização do perfil, restauração e renovação de sessão, logout e redefinição de senha com novo login. Também abriu a entrada protegida de cadastro comercial. O bundle Web e o bundle Android foram exportados. A execução em dispositivo nativo e o ensaio integrado de troca entre anunciantes vinculados ficam pendentes.
