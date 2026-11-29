# Configurar o Supabase

1. No projeto do Supabase, abra **SQL Editor → New query**. Copie todo o conteúdo de [schema.sql](schema.sql), cole no editor e clique em **Run**. Faça isso uma vez em um projeto novo.
2. Abra outra consulta. Copie a última linha do SQL, retire os dois traços do começo e troque os dois e-mails de exemplo pelos seus e-mails, em letras minúsculas. Clique em **Run**.
3. Em **Authentication → Email Templates**, abra **Magic Link**. Troque o texto pelo modelo abaixo e salve. Aplique o mesmo modelo em **Confirm signup** para que o primeiro acesso também receba o código.

   ```html
   <h2>Entre no Gastos da Casa</h2>
   <p>Digite este código no app: <strong>{{ .Token }}</strong></p>
   ```
4. Em **Authentication → Sign In / Providers → Email**, confira se o código tem 6 números. Para enviar a endereços fora da equipe do projeto, configure um serviço de e-mail em **Authentication → SMTP Settings**. O serviço padrão do Supabase só envia para endereços da equipe.
5. Copie a URL do projeto e a chave pública **anon** para o `.env`, conforme o [README](../README.md). Abra o app e entre com cada e-mail permitido para cadastrar os dois nomes.

[Documentação de entrada por código](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Envio de e-mails](https://supabase.com/docs/guides/auth/auth-smtp)
