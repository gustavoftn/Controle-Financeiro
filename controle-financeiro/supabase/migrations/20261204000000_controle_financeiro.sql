-- Controle Financeiro: categorias e transações por usuário (RLS)

create table if not exists public.categorias (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome        text not null check (char_length(trim(nome)) between 1 and 60),
  tipo        text not null check (tipo in ('entrada', 'saida')),
  cor         text not null default '#64748b',
  created_at  timestamptz not null default now(),
  unique (user_id, nome, tipo)
);

create table if not exists public.transacoes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  descricao     text not null check (char_length(trim(descricao)) between 1 and 120),
  valor         numeric(14, 2) not null check (valor > 0),
  tipo          text not null check (tipo in ('entrada', 'saida')),
  categoria_id  uuid references public.categorias (id) on delete set null,
  data          date not null default current_date,
  observacao    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists categorias_user_idx on public.categorias (user_id);
create index if not exists transacoes_user_data_idx on public.transacoes (user_id, data desc);
create index if not exists transacoes_categoria_idx on public.transacoes (categoria_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists transacoes_updated_at on public.transacoes;
create trigger transacoes_updated_at
  before update on public.transacoes
  for each row execute function public.set_updated_at();

-- Row Level Security: cada usuário só enxerga e altera os próprios dados
alter table public.categorias enable row level security;
alter table public.transacoes enable row level security;

create policy "categorias_select_own" on public.categorias
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "categorias_insert_own" on public.categorias
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "categorias_update_own" on public.categorias
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "categorias_delete_own" on public.categorias
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "transacoes_select_own" on public.transacoes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "transacoes_insert_own" on public.transacoes
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and (categoria_id is null or exists (
      select 1 from public.categorias c where c.id = categoria_id and c.user_id = (select auth.uid())
    ))
  );
create policy "transacoes_update_own" on public.transacoes
  for update to authenticated using ((select auth.uid()) = user_id) with check (
    (select auth.uid()) = user_id
    and (categoria_id is null or exists (
      select 1 from public.categorias c where c.id = categoria_id and c.user_id = (select auth.uid())
    ))
  );
create policy "transacoes_delete_own" on public.transacoes
  for delete to authenticated using ((select auth.uid()) = user_id);
