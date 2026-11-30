-- K4wards: cole TUDO isto no SQL Editor do Supabase e clique em Run.
-- Pode rodar quantas vezes quiser (cria o que falta e atualiza o resto).

create table if not exists nominees (
  id uuid primary key default gen_random_uuid(),
  cat text not null,
  name text not null,
  descr text default '',
  year text default '',
  img text default '',
  rating numeric,
  created_at timestamptz default now()
);

create table if not exists votes (
  voter text not null,
  cat text not null,
  nominee_id uuid not null references nominees(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (voter, cat)
);

-- Lista de categorias permitidas (as 11 do site).
alter table nominees drop constraint if exists nominees_cat_check;
alter table nominees add constraint nominees_cat_check check (cat in ('movie','mod','vip','pet','emote','gay','comando','traidor','live','engavetado','corno'));
alter table votes drop constraint if exists votes_cat_check;
alter table votes add constraint votes_cat_check check (cat in ('movie','mod','vip','pet','emote','gay','comando','traidor','live','engavetado','corno'));

create or replace view nominee_counts as
  select n.*, (select count(*) from votes v where v.nominee_id = n.id) as votes
  from nominees n;

-- Ninguém acessa direto pelo navegador: só o servidor do site (chave service_role).
alter table nominees enable row level security;
alter table votes enable row level security;
revoke all on nominees, votes, nominee_counts from anon, authenticated;
grant all on nominees, votes, nominee_counts to service_role;

-- Faz a API do Supabase enxergar as tabelas na hora (corrige o erro PGRST205).
notify pgrst, 'reload schema';
