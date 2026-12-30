-- 포자 포격전 플레이 횟수 세기 (Spore Siege play counter)
-- Supabase > SQL Editor 에 통째로 붙여 넣고 Run. 이미 쓰는 프로젝트에 넣어도 돼요 (표 이름 spore_events).
-- 공개 키(anon)로는 한 줄 넣기만 돼요. 읽기·고치기·지우기는 막혀 있고, 합계는 spore_counts() 함수로만 봐요.
-- 개인 정보는 받지 않아요: 이벤트 이름, 스테이지 번호, 광고 이름, 들어온 경로, 플랫폼만 저장해요.

create table if not exists public.spore_events (
  id         bigint generated always as identity primary key,
  day        date        not null default ((now() at time zone 'Asia/Seoul')::date),
  event      text        not null check (event in ('play_start','stage_clear','sky_ad_view','sky_ad_click')),
  stage      smallint    check (stage between 1 and 12),
  ad         text        check (ad in ('aicostdesk','yecheukpan')),
  source     text        not null check (source in ('youtube','itch.io','direct','other')),
  platform   text        not null check (platform in ('web','itch')),
  created_at timestamptz not null default now()
);

alter table public.spore_events enable row level security;

revoke all on public.spore_events from anon, authenticated;
grant insert (event, stage, ad, source, platform) on public.spore_events to anon;

drop policy if exists spore_events_insert_only on public.spore_events;
create policy spore_events_insert_only on public.spore_events
  for insert to anon with check (true);
-- select / update / delete 정책은 일부러 만들지 않아요.

create index if not exists spore_events_day_idx on public.spore_events (day, event);

-- 합계만 돌려주는 함수 (개별 줄은 안 보여요). tools/counts.js 와 GitHub Actions 가 이걸 불러요.
create or replace function public.spore_counts()
returns table (day date, event text, stage smallint, ad text, source text, platform text, n bigint)
language sql security definer set search_path = public stable as $$
  select day, event, stage, ad, source, platform, count(*)::bigint
  from public.spore_events
  group by day, event, stage, ad, source, platform
  order by day, event;
$$;
revoke all on function public.spore_counts() from public;
grant execute on function public.spore_counts() to anon;
