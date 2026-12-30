# UX Anunciante 2

A entrada, a confirmação de e-mail e a recuperação usam a marca CITYONN e instruções para cada ação. Os campos de senha têm controle de visibilidade. É possível voltar ao aplicativo público a partir das telas de acesso.

O cadastro mantém seis etapas. O progresso usa os requisitos preenchidos no servidor. As etapas de identificação, atuação, unidades e contatos avançam após o salvamento quando há dados a registrar. A revisão reúne os dados salvos, indica pendências e permite voltar à seção correspondente. O perfil só segue para análise mediante envio.

**Meu perfil** abre a visão geral do negócio e permite consultar ou editar cada seção. A identidade aprovada continua visível enquanto mudanças de nome ou documento estão em análise. Cadastro em análise e cadastro suspenso permitem consulta. Unidades e contatos podem ser retirados de uso pela desativação prevista no contrato existente.

CPF, CNPJ e nome de verificação têm campos separados dos dados públicos. O formulário usa o serviço documental existente. O número integral fica na memória durante o preenchimento e o envio, e a projeção consultada pela interface usa apenas a máscara autorizada. Logo e capa usam o seletor Expo e o serviço de mídia comercial existente.

## Validação

Capturas Web de 390 × 844, feitas após o carregamento, com respostas interceptadas no navegador.

- Acesso, confirmação e recuperação — [Entrar](ux-anunciante-2-capturas/entrar.png), [Confirmar e-mail](ux-anunciante-2-capturas/confirmacao.png) e [Recuperar senha](ux-anunciante-2-capturas/recuperacao.png).
- Cadastro — [Atuação](ux-anunciante-2-capturas/atuacao.png), [Imagens](ux-anunciante-2-capturas/imagens.png) e [Revisão com pendência](ux-anunciante-2-capturas/revisao.png).
- Gestão — [Perfil aprovado com solicitação em análise](ux-anunciante-2-capturas/perfil.png).

Os cenários de navegador cobriram login, criação de conta, callbacks PKCE de confirmação e recuperação, troca de senha, retorno ao aplicativo público, formulários documentais dos três tipos, gravação e retomada dos dados, envio para análise, edição aprovada e consulta em suspensão. A sessão e os documentos usados eram fictícios. A validação de e-mail e das respostas do servidor foi simulada. O ADB não encontrou dispositivo Android, então o seletor nativo ficou sem validação.
