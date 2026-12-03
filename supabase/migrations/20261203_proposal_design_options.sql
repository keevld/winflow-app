-- Opciones de diseño por propuesta: tema, movimiento (solo web) y formato (diapositivas / documento).
alter table public.proposals
  add column if not exists design_theme text,
  add column if not exists design_motion text not null default 'dynamic',
  add column if not exists design_format text not null default 'deck';
alter table public.proposals drop constraint if exists proposals_design_motion_chk;
alter table public.proposals add constraint proposals_design_motion_chk check (design_motion in ('serious','dynamic'));
alter table public.proposals drop constraint if exists proposals_design_format_chk;
alter table public.proposals add constraint proposals_design_format_chk check (design_format in ('deck','document'));
comment on column public.proposals.design_theme is 'Tema visual elegido (null = automático según marca/prospecto)';
