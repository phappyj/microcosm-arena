-- MICROCOSM 군단 대결: 주간 리그 출전 명단
-- Supabase > SQL Editor 에 통째로 붙여 넣고 Run.
-- 이 표는 Worker(서비스 키)만 읽고 씁니다. 공개 키(anon)로는 읽기·쓰기 모두 막혀 있어요.

create table if not exists public.microcosm_league (
  id            bigint generated always as identity primary key,
  week          text        not null check (week ~ '^[0-9]{4}-W[0-9]{2}$'),
  license_hash  text        not null check (char_length(license_hash) = 64),
  colony_name   text        not null check (char_length(colony_name) between 1 and 16),
  species       text        not null check (species in ('lumi','bark','zip','moss')),
  color         text        not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  size          smallint    not null check (size between 1 and 10),
  body          smallint    not null check (body between 1 and 10),
  aggr          smallint    not null check (aggr between 1 and 10),
  wins          integer     not null default 0 check (wins between 0 and 99999),
  hidden        boolean     not null default false,   -- 부적절한 이름은 true 로 바꾸면 명단과 영상에서 빠져요
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint microcosm_league_one_per_week unique (week, license_hash),
  constraint microcosm_league_budget check (size + body + aggr <= 15)
);

alter table public.microcosm_league enable row level security;
-- 정책(policy)을 일부러 만들지 않습니다: anon/authenticated 는 접근 불가, service_role(Worker)만 가능.
-- 새 프로젝트에서는 service_role 권한이 자동으로 안 붙을 수 있어서 직접 줍니다:
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.microcosm_league to service_role;

create index if not exists microcosm_league_week_idx on public.microcosm_league (week, created_at);

-- 영상 만들 때 쓰는 이번 주 명단 (SQL Editor 에서 실행):
-- select colony_name, species, color, size, body, aggr, wins
-- from public.microcosm_league
-- where week = to_char(now() at time zone 'Asia/Seoul', 'IYYY-"W"IW') and hidden = false
-- order by created_at;
