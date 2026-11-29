# Gastos da Casa

PWA para lançar os gastos do casal, acompanhar o resumo e os limites do mês e controlar as contas fixas.

## Rodar no computador

Use Node.js 22.12 ou mais recente e npm. Na pasta do projeto, execute:

```sh
npm install
npm run dev
```

Abra o endereço que aparecer no terminal. O modo demonstração abre com Eduardo, Esposa e alguns gastos de exemplo. As mudanças ficam neste navegador. Para experimentar a entrada, toque em **Sair** e depois em **Enviar código**. O código de teste é **123456**.

## Usar o Supabase

1. Siga o [passo a passo do Supabase](supabase/LEIA-ME.md) e execute o [schema.sql](supabase/schema.sql).
2. Copie `.env.example` para `.env`. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com a URL e a chave pública **anon** do projeto.
3. Reinicie o servidor local. Cada pessoa entra com seu e-mail e cadastra seu nome na primeira vez.

Para gerar a PWA, rode `npm run build`. Confira o resultado com `npm run preview`. Para um endereço em subpasta, defina `VITE_BASE_PATH` antes do build, por exemplo `/gastos-casa/`.

No iPhone, abra o endereço publicado no Safari e toque em **Compartilhar → Adicionar à Tela de Início**. No Android e no PC, use a opção de instalar do navegador quando estiver disponível.

Rode `npm test` para testar a lógica de valores, datas e vencimentos.
