-- Yalnızca yeni bir laboratuvar projesinde bir kez çalıştırın.
create table public.finora_books (
 owner uuid primary key references auth.users(id) on delete cascade,
 rev integer not null check (rev>0),
 body jsonb not null check (jsonb_typeof(body)='object')
);
alter table public.finora_books enable row level security;
revoke all on public.finora_books from anon, authenticated;
grant select, insert, update on public.finora_books to authenticated;
create policy "read own" on public.finora_books for select
 to authenticated using ((select auth.uid())=owner);
create policy "insert own" on public.finora_books for insert
 to authenticated with check ((select auth.uid())=owner and rev=1);
create policy "update own" on public.finora_books for update
 to authenticated using ((select auth.uid())=owner)
 with check ((select auth.uid())=owner);
