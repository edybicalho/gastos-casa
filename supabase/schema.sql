begin;

create table public.emails_permitidos (
  email text primary key check (email = lower(btrim(email)))
);

create table public.membros (
  user_id uuid primary key references auth.users(id),
  nome text not null check (length(btrim(nome)) > 0),
  foto_url text,
  cor text not null,
  created_at timestamptz not null default now()
);

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  emoji text not null,
  cor text not null,
  limite_mensal_centavos int check (limite_mensal_centavos > 0),
  ordem int not null,
  ativa boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.gastos (
  id uuid primary key default gen_random_uuid(),
  valor_centavos int not null check (valor_centavos > 0),
  categoria_id uuid not null references public.categorias(id),
  pago_por uuid not null references public.membros(user_id),
  data date not null default current_date,
  descricao text,
  criado_por uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.contas_fixas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(btrim(nome)) > 0),
  emoji text not null,
  valor_previsto_centavos int check (valor_previsto_centavos >= 0),
  dia_vencimento int not null check (dia_vencimento between 1 and 31),
  ativa boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.pagamentos_contas (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid not null references public.contas_fixas(id),
  mes text not null check (mes ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  valor_centavos int not null check (valor_centavos > 0),
  pago_por uuid not null references public.membros(user_id),
  pago_em timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (conta_id, mes)
);

create index gastos_por_data on public.gastos (data desc, created_at desc, id desc);
create index pagamentos_por_mes on public.pagamentos_contas (mes, id);

create function public.eh_membro() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.membros where user_id = (select auth.uid()));
$$;

create function public.email_permitido() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.emails_permitidos
    where email = lower((select auth.jwt()) ->> 'email')
  );
$$;

revoke all on function public.eh_membro(), public.email_permitido() from public;
grant execute on function public.eh_membro(), public.email_permitido() to authenticated;

alter table public.emails_permitidos enable row level security;
revoke all on public.emails_permitidos from anon, authenticated;
alter table public.membros enable row level security;
grant select, insert, update on public.membros to authenticated;

create policy membros_leem on public.membros for select to authenticated
  using ((select public.eh_membro()));
create policy proprio_perfil_insere on public.membros for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.email_permitido()));
create policy proprio_perfil_edita on public.membros for update to authenticated
  using (user_id = (select auth.uid()) and (select public.email_permitido()))
  with check (user_id = (select auth.uid()) and (select public.email_permitido()));

do $$
declare
  tabela text;
begin
  foreach tabela in array array['categorias', 'gastos', 'contas_fixas', 'pagamentos_contas'] loop
    execute format('alter table public.%I enable row level security', tabela);
    execute format('grant select, insert, update, delete on public.%I to authenticated', tabela);
    execute format(
      'create policy acesso_membros on public.%I for all to authenticated using ((select public.eh_membro())) with check ((select public.eh_membro()))',
      tabela
    );
  end loop;
end
$$;

insert into public.categorias (nome, emoji, cor, ordem) values
  ('Mercado', '🛒', '#258154', 1),
  ('Casa', '🏠', '#b8552e', 2),
  ('Luz', '💡', '#9a6b08', 3),
  ('Água', '💧', '#236bc1', 4),
  ('Internet', '📶', '#7052a2', 5),
  ('Transporte', '🚗', '#177780', 6),
  ('Farmácia', '💊', '#ac3e62', 7),
  ('Restaurante', '🍽️', '#a65d20', 8),
  ('Lazer', '🎉', '#ab4392', 9),
  ('Roupas', '👕', '#5363ae', 10),
  ('Pets', '🐶', '#7f623c', 11),
  ('Outros', '📦', '#546563', 12);

alter publication supabase_realtime add table public.gastos, public.pagamentos_contas;
commit;

-- Exemplo: troque pelos seus dois e-mails em letras minúsculas,
-- retire os dois traços desta linha e execute no SQL Editor:
-- insert into public.emails_permitidos (email) values ('primeiro@exemplo.com'), ('segundo@exemplo.com');
