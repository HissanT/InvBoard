do $$
declare
  demo_user uuid;
  demo_board uuid := gen_random_uuid();
  mara uuid := gen_random_uuid();
  jon uuid := gen_random_uuid();
  north_gate uuid := gen_random_uuid();
begin
  select id into demo_user from auth.users order by created_at asc limit 1;

  if demo_user is null then
    raise notice 'No auth user found. Create a Supabase user, then rerun this seed for fake spoiler-free demo data.';
    return;
  end if;

  insert into public.profiles (id, email, display_name)
  select id, email, coalesce(split_part(email, '@', 1), 'Investigator')
  from auth.users
  where id = demo_user
  on conflict (id) do nothing;

  insert into public.boards (
    id,
    owner_id,
    title,
    show_title,
    current_season,
    current_episode,
    description,
    spoiler_settings
  )
  values (
    demo_board,
    demo_user,
    'Winden Case Notes',
    'Fictional Loop',
    1,
    4,
    'Spoiler-free demo board using fake characters and invented relationships.',
    jsonb_build_object(
      'allowedYears', jsonb_build_array('1953', '1986', '2019'),
      'blockedKeywords', jsonb_build_array('death', 'father', 'mother', 'son', 'daughter', 'wife', 'husband', 'twist', 'reveal', 'ending', 'family tree', 'explained', 'wiki', 'spoiler'),
      'spoilerSafeMode', true
    )
  );

  insert into public.nodes (id, board_id, type, name, actor_name, year_era, notes, tags, color, position_x, position_y)
  values
    (mara, demo_board, 'character', 'Mara Adler', 'R. Vale', '2019', 'Keeps appearing near the station. Connection to the missing notebook is unknown.', array['lead','station'], '#d9a441', 110, 110),
    (jon, demo_board, 'character', 'Jon Bell', 'T. Kline', '1986', 'Photo found in old archive. Same scar pattern as a current witness.', array['archive','uncertain'], '#60a5fa', 520, 180),
    (north_gate, demo_board, 'place', 'North Gate', null, '1953', 'The earliest dated reference in the notebook.', array['location'], '#22c55e', 330, 430);

  insert into public.edges (board_id, source_node_id, target_node_id, relationship_type, label, color, line_style, confidence)
  values
    (demo_board, mara, jon, 'same person?', 'same person?', '#8b5cf6', 'dashed', 'theory'),
    (demo_board, jon, north_gate, 'mystery', 'seen near', '#d9a441', 'solid', 'unknown');

  insert into public.board_views (board_id, name, type)
  values
    (demo_board, 'Freeform', 'freeform'),
    (demo_board, 'Timeline', 'timeline'),
    (demo_board, 'Theory Tree', 'theory_tree');
end $$;
