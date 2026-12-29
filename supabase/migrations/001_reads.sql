-- Gunluk okuma siniri. Fotograf veya fis icerigi tutulmaz; kullanici kimligi ozet (hash) olarak durur.
create table if not exists public.reads(user_hash text not null, day date not null default (now() at time zone 'utc')::date, n int not null default 0, primary key(user_hash,day));
alter table public.reads enable row level security;
revoke all on public.reads from anon, authenticated;
create or replace function public.take_read(p_user text,p_max int) returns boolean language plpgsql security definer set search_path='' as $$
declare c int; h text:=encode(sha256(convert_to(p_user,'utf8')),'hex');
begin delete from public.reads where day<(now() at time zone 'utc')::date-7;
insert into public.reads as r(user_hash,n) values(h,1) on conflict(user_hash,day) do update set n=r.n+1 where r.n<p_max returning n into c; return c is not null; end $$;
revoke all on function public.take_read(text,int) from public, anon, authenticated; grant execute on function public.take_read(text,int) to service_role;
