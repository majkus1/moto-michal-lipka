create extension if not exists pgcrypto;

create or replace function public.is_valid_tire_wheel(wheel jsonb)
returns boolean
language sql
immutable
as $$
  select case
    when jsonb_typeof(wheel) <> 'object' then false
    when char_length(trim(coalesce(wheel->>'brand', ''))) < 2 then false
    when coalesce(wheel->>'size', '') !~* '^\d{3}/\d{2}\s?R\d{2}$' then false
    when coalesce(wheel->>'dot', '') !~* '^[A-Z0-9]{0,8}(0[1-9]|[1-4][0-9]|5[0-3])\d{2}$' then false
    when coalesce(wheel->>'treadDepth', '') !~ '^\d+(\.\d+)?$' then false
    when (wheel->>'treadDepth')::numeric < 0 then false
    when (wheel->>'treadDepth')::numeric > 20 then false
    when coalesce(wheel->>'rating', '') !~ '^[1-5]$' then false
    when char_length(coalesce(wheel->>'notes', '')) > 300 then false
    else true
  end
$$;

create table if not exists public.tire_reports (
  id uuid primary key default gen_random_uuid(),
  vehicle_make text not null check (char_length(trim(vehicle_make)) >= 2),
  vehicle_model text not null check (char_length(trim(vehicle_model)) >= 1),
  vin text not null check (vin ~ '^[A-HJ-NPR-Z0-9]{17}$'),
  reporter_email text null check (reporter_email is null or reporter_email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  tires jsonb not null,
  created_at timestamptz not null default now(),
  constraint tires_shape_check check (
    tires ? 'front_left'
    and tires ? 'front_right'
    and tires ? 'rear_left'
    and tires ? 'rear_right'
  ),
  constraint tires_content_check check (
    public.is_valid_tire_wheel(tires->'front_left')
    and public.is_valid_tire_wheel(tires->'front_right')
    and public.is_valid_tire_wheel(tires->'rear_left')
    and public.is_valid_tire_wheel(tires->'rear_right')
  )
);

alter table public.tire_reports drop constraint if exists tires_content_check;
alter table public.tire_reports
add constraint tires_content_check check (
  public.is_valid_tire_wheel(tires->'front_left')
  and public.is_valid_tire_wheel(tires->'front_right')
  and public.is_valid_tire_wheel(tires->'rear_left')
  and public.is_valid_tire_wheel(tires->'rear_right')
);

alter table public.tire_reports enable row level security;

drop policy if exists "anon_insert_tire_reports" on public.tire_reports;
create policy "anon_insert_tire_reports"
on public.tire_reports
for insert
to anon
with check (true);

revoke all on public.tire_reports from anon;
grant insert on public.tire_reports to anon;
