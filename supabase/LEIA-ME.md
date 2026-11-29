# Configurar o Supabase

1. No projeto do Supabase, abra **SQL Editor → New query**. Copie todo o conteúdo de [schema.sql](schema.sql), cole no editor e clique em **Run**. Faça isso uma vez em um projeto novo.
2. Abra outra consulta. Copie a última linha do SQL, retire os dois traços do começo e troque os dois e-mails de exemplo pelos seus e-mails, em letras minúsculas. Clique em **Run**.
3. Em **Authentication → Sign In / Providers → Email**, desligue **Confirm email** e clique em **Save**.
4. Copie a URL do projeto e a chave pública **anon** para o `.env`, conforme o [README](../README.md). Abra o app e use **Primeira vez? Criar minha senha** com cada e-mail permitido para cadastrar os dois perfis.

Cadastre as duas contas antes de compartilhar o endereço do app. Com **Confirm email** desligado, o Supabase aceita o cadastro sem verificar quem controla o e-mail. Depois de criar as duas contas, desligue **Allow new users to sign up** para manter a entrada restrita às contas já cadastradas. [Configurações de autenticação do Supabase](https://supabase.com/docs/guides/auth/general-configuration)
