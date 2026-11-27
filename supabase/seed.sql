-- ReservaFácil — dados de exemplo
-- 1) Crie os usuários no Dashboard > Authentication > Users:
--    admin@reservafacil.app  / Admin123!
--    aluno@reservafacil.app  / Aluno123!
--    (marque "Auto Confirm User")
-- 2) Execute este arquivo no SQL Editor

-- Promove o admin
update public.profiles
set role = 'admin', full_name = 'Administrador ReservaFácil'
where id = (select id from auth.users where email = 'admin@reservafacil.app');

update public.profiles
set full_name = 'Aluno Teste'
where id = (select id from auth.users where email = 'aluno@reservafacil.app');

-- Recursos de exemplo
insert into public.resources (name, description, location, capacity, active)
select * from (values
  (
    'Laboratório de Informática A',
    '30 computadores com IDEs e suite office',
    'Bloco B — Sala 201',
    30,
    true
  ),
  (
    'Sala de Reunião 1',
    'Mesa para 8 pessoas, TV e quadro branco',
    'Bloco A — Sala 105',
    8,
    true
  ),
  (
    'Auditório Principal',
    'Projetor 4K, som e 120 assentos',
    'Bloco C — Térreo',
    120,
    true
  ),
  (
    'Kit Projetor Portátil',
    'Projetor + cabo HDMI + controle remoto',
    'Almoxarifado — Balcão',
    1,
    true
  ),
  (
    'Laboratório Maker',
    'Impressoras 3D e bancada de eletrônica',
    'Bloco D — Sala 010',
    12,
    true
  )
) as v(name, description, location, capacity, active)
where not exists (select 1 from public.resources limit 1);

-- Reserva pendente do aluno (para o admin aprovar no painel)
insert into public.reservations (resource_id, user_id, starts_at, ends_at, status, notes)
select
  r.id,
  u.id,
  (current_date + interval '1 day' + time '10:00') at time zone 'America/Sao_Paulo',
  (current_date + interval '1 day' + time '12:00') at time zone 'America/Sao_Paulo',
  'pending',
  'Reserva de teste para aprovação do admin'
from public.resources r
cross join auth.users u
where r.name = 'Sala de Reunião 1'
  and u.email = 'aluno@reservafacil.app'
  and not exists (
    select 1 from public.reservations res
    where res.user_id = u.id and res.notes like '%aprovação do admin%'
  )
limit 1;

insert into public.reservations (resource_id, user_id, starts_at, ends_at, status, notes)
select
  r.id,
  u.id,
  (current_date + interval '2 day' + time '14:00') at time zone 'America/Sao_Paulo',
  (current_date + interval '2 day' + time '16:00') at time zone 'America/Sao_Paulo',
  'pending',
  'Segunda reserva pendente de teste'
from public.resources r
cross join auth.users u
where r.name = 'Kit Projetor Portátil'
  and u.email = 'aluno@reservafacil.app'
  and not exists (
    select 1 from public.reservations res
    where res.user_id = u.id and res.notes like '%Segunda reserva%'
  )
limit 1;
