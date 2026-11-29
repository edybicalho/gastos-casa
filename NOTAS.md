# Gastos da Casa — notas

## Objetivo
App simples e bem visual para o Eduardo e a esposa controlarem os gastos da casa.
Ela não está acostumada com apps: botões grandes, ícones/emoji, pouco texto, nada escondido em menus.
Aparelhos: iPhone dela, Android dele e PC. Tudo no mesmo banco.

## Decisões (aprovadas pelo Eduardo em 29/11/2026)
- **Formato:** app web instalável (PWA). Um link; no iPhone: Safari → Compartilhar → "Adicionar à Tela de Início". Sem loja, grátis.
- **Banco:** Supabase (grátis, tempo real: o que um lança aparece no outro na hora).
- **Entrada:** cada um entra **uma vez por aparelho** com o e-mail + **código de 6 números** que chega no e-mail (não link mágico: no iPhone o link abriria no Safari e não no app instalado). Depois o app abre direto. Na hora de lançar, toca na foto de quem pagou.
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
- Esquema do Supabase e instruções de acesso por código, com dados restritos aos membros.

## Falta
1. Eduardo: configurar o projeto Supabase, cadastrar os dois e-mails e preencher o .env.
2. Validar no Supabase do casal o recebimento do código e a atualização em tempo real entre aparelhos.
3. Publicar e instalar nos três aparelhos.
