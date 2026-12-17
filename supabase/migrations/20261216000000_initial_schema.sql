create table if not exists public.water_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  goal_ml integer not null check (goal_ml > 0),
  updated_at timestamptz not null default now()
);

alter table public.water_goals enable row level security;

create policy "Users manage their own water goal"
  on public.water_goals
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.water_goals to authenticated;

create table if not exists public.habit_tips (
  id bigint generated always as identity primary key,
  habit_key text not null check (
    habit_key in (
      'agua',
      'pausa',
      'alongamento',
      'respiracao',
      'postura',
      'desconectar',
      'alimentacao'
    )
  ),
  title text not null,
  body text not null,
  unique (habit_key, body)
);

alter table public.habit_tips enable row level security;

create policy "Authenticated users can read habit tips"
  on public.habit_tips
  for select
  to authenticated
  using (true);

grant select on public.habit_tips to authenticated;

insert into public.habit_tips (habit_key, title, body)
values
  ('agua', 'Hora de se hidratar', 'Faça uma pausa para beber um copo de água'),
  ('agua', 'Lembrete de hidratação', 'Beba água e acompanhe sua meta ao longo do dia'),
  ('pausa', 'Pausa ativa', 'Levante-se e caminhe um pouco antes de voltar às tarefas'),
  ('pausa', 'Pausa ativa', 'Descanse os olhos por alguns instantes olhando para longe'),
  ('alongamento', 'Alongamento', 'Alongue os braços e os ombros sem forçar os movimentos'),
  ('alongamento', 'Alongamento', 'Faça uma pausa para movimentar o pescoço com suavidade'),
  ('respiracao', 'Respiração', 'Faça algumas respirações lentas e confortáveis'),
  ('respiracao', 'Respiração', 'Pare por um instante e respire com calma'),
  ('postura', 'Postura', 'Ajuste sua posição e apoie os pés de forma confortável'),
  ('postura', 'Postura', 'Relaxe os ombros e ajuste a altura da tela'),
  ('desconectar', 'Desconectar', 'Afaste-se da tela por alguns minutos, se puder'),
  ('desconectar', 'Desconectar', 'Faça uma pequena pausa para renovar a atenção'),
  ('alimentacao', 'Alimentação', 'Lembre-se de fazer uma pausa para se alimentar'),
  ('alimentacao', 'Alimentação', 'Se for hora do lanche, escolha algo que combine com você')
on conflict (habit_key, body) do nothing;
