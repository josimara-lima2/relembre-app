# ReLembre

Aplicação web para sessões de foco com lembretes de hábitos saudáveis e acompanhamento de uma meta diária de consumo de água.

## Tecnologias

- React e Vite para a interface.
- Supabase Auth para cadastro e login.
- Supabase Database para a meta de água e as dicas de hábitos.
- Netlify ou Cloudflare Pages para hospedagem estática, dentro dos limites do plano gratuito.
- Sessões de foco e notificações executadas localmente no navegador, sem agendador de backend.

## Sessões de foco

O usuário inicia um bloco de 50 minutos, 90 minutos ou escolhe uma duração personalizada. Ao fim do bloco, o app mostra um lembrete e, se o navegador permitir, envia uma notificação. A permissão é solicitada ao iniciar a sessão.

O horário de término é salvo no armazenamento local para recuperar a contagem após uma atualização. Como o temporizador roda no navegador, mantenha o app aberto para receber o alerta no momento certo; não há garantia de notificação com a aba ou o navegador fechados. Esse fluxo não usa agendamento nem chamadas periódicas ao Supabase.

## Executar localmente

1. Crie um projeto no [Supabase](https://supabase.com/dashboard).
2. No SQL Editor do projeto, execute o conteúdo de `supabase/migrations/20261216000000_initial_schema.sql`.
3. Copie `.env.example` para `.env.local` e informe a URL do projeto e a chave publicável (anon) disponíveis nas configurações de API do Supabase:

   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-publicavel
   ```

4. Instale as dependências e inicie o servidor:

   ```sh
   npm install
   npm run dev
   ```

As variáveis `VITE_` são incluídas no código enviado ao navegador. Use somente a chave publicável/anon; nunca coloque a `service_role` ou outra chave secreta nelas.

## Publicar no Netlify ou Cloudflare Pages

1. Envie o repositório para o GitHub e importe-o no Netlify ou Cloudflare Pages.
2. Configure o comando de build como `npm run build` e a pasta de saída como `dist`.
3. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas variáveis de ambiente do serviço de hospedagem.
4. Em Supabase **Authentication → URL Configuration**, defina o endereço publicado como Site URL e permita os redirects do site e `http://localhost:5173/**` para confirmação de e-mail e recuperação de senha.
5. Faça um novo deploy após salvar as variáveis.

O arquivo `public/_redirects` configura o fallback das rotas do React Router para que `/meta-agua` também funcione ao abrir ou atualizar a página diretamente.

## Migração da AWS

O frontend já não usa Cognito nem API Gateway. As metas são guardadas na tabela `water_goals`, protegida por RLS para que cada usuário acesse somente a própria linha. As dicas iniciais são carregadas em `habit_tips` pela migração SQL e ficam disponíveis somente para usuários autenticados.

Como o projeto não inclui o backend AWS nem os dados exportados, as contas, metas e dicas personalizadas que existiam exclusivamente na AWS não são migradas. Usuários precisam criar uma nova conta; as dicas de `habit_tips` podem ser alteradas pelo SQL Editor do Supabase.

O registro do domínio é independente da hospedagem. O endereço `pages.dev` é fornecido sem custo pelo Cloudflare Pages; um domínio próprio, como `.com.br`, é registrado à parte.
