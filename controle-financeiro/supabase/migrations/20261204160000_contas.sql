-- Várias contas por usuário (banco, carteira, cartão...) e saldo por conta

create table if not exists public.contas (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome           text not null check (char_length(trim(nome)) between 1 and 60),
  tipo           text not null default 'corrente'
                   check (tipo in ('corrente', 'poupanca', 'carteira', 'cartao', 'investimento', 'outra')),
  saldo_inicial  numeric(14, 2) not null default 0,
  cor            text not null default '#2453d6',
  arquivada      boolean not null default false,
  created_at     timestamptz not null default now(),
  unique (user_id, nome)
);

create index if not exists contas_user_idx on public.contas (user_id);

alter table public.contas enable row level security;

create policy "contas_select_own" on public.contas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "contas_insert_own" on public.contas
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "contas_update_own" on public.contas
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "contas_delete_own" on public.contas
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Cada lançamento pertence a uma conta. Lançamentos antigos vão para "Conta principal".
alter table public.transacoes add column if not exists conta_id uuid references public.contas (id) on delete restrict;

insert into public.contas (user_id, nome, tipo)
select distinct user_id, 'Conta principal', 'corrente' from public.transacoes where conta_id is null
on conflict (user_id, nome) do nothing;

update public.transacoes t
set conta_id = c.id
from public.contas c
where t.conta_id is null and c.user_id = t.user_id and c.nome = 'Conta principal';

alter table public.transacoes alter column conta_id set not null;
create index if not exists transacoes_conta_idx on public.transacoes (conta_id);

-- Conta e categoria usadas num lançamento precisam ser do próprio usuário
drop policy if exists "transacoes_insert_own" on public.transacoes;
drop policy if exists "transacoes_update_own" on public.transacoes;

create policy "transacoes_insert_own" on public.transacoes
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.contas c where c.id = conta_id and c.user_id = (select auth.uid()))
    and (categoria_id is null or exists (
      select 1 from public.categorias c where c.id = categoria_id and c.user_id = (select auth.uid())
    ))
  );
create policy "transacoes_update_own" on public.transacoes
  for update to authenticated using ((select auth.uid()) = user_id) with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.contas c where c.id = conta_id and c.user_id = (select auth.uid()))
    and (categoria_id is null or exists (
      select 1 from public.categorias c where c.id = categoria_id and c.user_id = (select auth.uid())
    ))
  );

-- Saldo atual de cada conta (todo o histórico). security_invoker: respeita o RLS de quem consulta.
create or replace view public.saldos_contas with (security_invoker = true) as
select
  c.id as conta_id,
  c.saldo_inicial
    + coalesce(sum(case when t.tipo = 'entrada' then t.valor else -t.valor end), 0) as saldo_atual
from public.contas c
left join public.transacoes t on t.conta_id = c.id
group by c.id;

grant select on public.saldos_contas to authenticated;
