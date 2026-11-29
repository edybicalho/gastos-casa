# Gastos da Casa — notas

## Objetivo
App simples e bem visual para o Eduardo e a esposa controlarem os gastos da casa.
Ela não está acostumada com apps: botões grandes, ícones/emoji, pouco texto, nada escondido em menus.
Aparelhos: iPhone dela, Android dele e PC. Tudo no mesmo banco.

## Decisões (aprovadas pelo Eduardo em 29/11/2026)
- **Formato:** app web instalável (PWA). Um link; no iPhone: Safari → Compartilhar → "Adicionar à Tela de Início". Sem loja, grátis.
- **Banco:** Supabase (grátis, tempo real: o que um lança aparece no outro na hora).
- **Entrada:** cada um entra **uma vez por aparelho** com e-mail e senha. O dono optou por desligar **Confirm email**, pois o serviço padrão de e-mail do Supabase só envia para a equipe do projeto e personalizar o envio exigiria SMTP próprio. Depois o app abre direto. Na hora de lançar, toca na foto de quem pagou.
- **Primeira versão:** gasto em 2 toques; resumo do mês com gráfico; limite por categoria (barra verde/amarela/vermelha); contas fixas do mês (já paguei + vencimento).
- **Stack:** Vite + React (JavaScript) + supabase-js + Recharts + vite-plugin-pwa. Hospedagem: GitHub Pages (a decidir no publicar).
- Moeda R$, valores guardados em centavos (inteiro). Datas no fuso de São Paulo.

## Banco (tabelas)
- `membros`: user_id, nome, foto_url, cor — só quem está aqui vê/edita os dados (RLS).
- `categorias`: nome, emoji, cor, limite_mensal_centavos, ordem, ativa.
- `gastos`: valor_centavos, categoria_id, pago_por (membro), data, descricao.
- `contas_fixas`: nome, emoji, valor_previsto_centavos, dia_vencimento, ativa.
- `pagamentos_contas`: conta_id, mes ('AAAA-MM'), valor_centavos, pago_por, pago_em.
SQL em `supabase/schema.sql` (colar no SQL Editor do Supabase).

## Pronto
- PWA em português com lançamento, resumo do mês, limites e contas fixas.
- Modo demonstração com Eduardo e Esposa, dados de exemplo e atualização entre abas.
- Esquema do Supabase e instruções de entrada por e-mail e senha, com dados restritos aos membros.

- Supabase configurado (29/11/2026): schema rodado, 2 e-mails em emails_permitidos, "Confirm email" desligado. `.env` local (fora do git).
- Publicado em https://edybicalho.github.io/gastos-casa/ (repo público edybicalho/gastos-casa, branch gh-pages).
  Atualizar: `npm run publicar` (usa .env + .env.producao). Sem GitHub Actions: o login do gh não tem escopo `workflow`.

## Falta
1. Criar as 2 contas (Eduardo e Giovana) e conferir gasto aparecendo no outro aparelho na hora.
2. Instalar no iPhone (Safari → Compartilhar → Adicionar à Tela de Início), Android (Chrome → Instalar app) e PC.
