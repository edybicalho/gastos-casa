# Gastos da Casa v0.1

A PWA abre em **Lançar** e mantém as três telas na barra inferior. O lançamento usa teclado próprio, escolha de pagador, data e descrição opcional. O resumo reúne o total do mês, o gráfico por categoria, os valores por pessoa e os limites. Em **Contas**, é possível cadastrar, editar, desativar, marcar como paga e desfazer o pagamento.

O modo demonstração começa com Eduardo e Esposa e abre com a sessão de Eduardo. Ele guarda os dados no navegador e atualiza as outras abas. Com as duas variáveis do Supabase, o app usa entrada por e-mail e senha, sessão persistente, cadastro de perfil e atualização em tempo real de gastos e pagamentos. Se o dia de vencimento configurado não existir em um mês, a conta vence no último dia daquele mês.

## Verificação local

`npm install`

```text
up to date, audited 407 packages in 2s

found 0 vulnerabilities
```

`npm test`

```text
 Test Files  1 passed (1)
      Tests  26 passed (26)
```

`npm run build`

```text
✓ built in 481ms

PWA v2.0.0
mode      generateSW
precache  11 entries (787.96 KiB)
files generated
  dist/sw.js
  dist/workbox-9c191d2f.js
```

`npm run preview` serviu a página com HTTP 200. O build também foi verificado com `VITE_BASE_PATH=/gastos-casa/`. O SQL rodou em PostgreSQL local com papéis e dados de sessão simulados. Foram conferidos o cadastro do próprio perfil, a restrição a membros, as 12 categorias, o pagamento único por conta e mês e a publicação dos gastos e pagamentos.

No navegador, foram conferidos o lançamento com o teclado na tela, a confirmação ao apagar, a navegação no resumo mensal, a alteração e remoção de limites e o cadastro, edição, pagamento, desfazer pagamento e desativação de contas. Um gasto e um pagamento atualizados em uma aba apareceram na outra. Na tela de entrada atual, foram verificados os botões **Entrar** e **Primeira vez? Criar minha senha**, a alternância de visibilidade da senha e a sessão após recarregar. A demonstração foi executada com variáveis vazias no processo de build e o arquivo `.env` real foi preservado.

## Capturas do modo demonstração

Viewport de 375 × 812 no navegador Orca.

- [Entrar](capturas/entrar.png)
- [Lançar](capturas/lancar.png)
- [Mês](capturas/mes.png)
- [Contas](capturas/contas.png)

## Falta validar

A criação das contas com senha, as sessões reais e o Realtime entre aparelhos dependem da configuração do projeto do casal. A instalação no iPhone e no Android depende de um endereço publicado. O [README](../README.md) ensina a rodar e o [guia do Supabase](../supabase/LEIA-ME.md) descreve como preparar o banco e a entrada do casal.
