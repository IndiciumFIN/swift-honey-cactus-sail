set search_path to tap, public;

select plan(3);

select ok(
  coalesce((select convalidated from pg_constraint where conrelid = 'public.screen_dest'::regclass and conname = 'screen_dest_shape_check' and contype = 'c'), false),
  'screen_dest shape constraint exists and validates historical rows'
);

select is(
  (select count(*)::integer from public.screen_dest where kind = 'page' and page_to = '/carreira' and hash in ('estudo','pesquisa','sbar')),
  3,
  'three career tool destinations preserved'
);

select throws_ok(
  $sql$insert into public.screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id)
    values ('pgtap-invalid-destination', 'page', null, null, 'invalid-test-hash', '/carreira', '')$sql$,
  23514,
  'new row for relation "screen_dest" violates check constraint "screen_dest_shape_check"',
  'invalid career destination remains rejected'
);

select * from finish();
