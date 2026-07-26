delete from public.meal_items where meal_id in (select id from public.meals where user_id='3556ab02-d87a-45d7-be99-5e4214e4318f');
delete from public.meals where user_id='3556ab02-d87a-45d7-be99-5e4214e4318f';
delete from public.daily_checks where user_id='3556ab02-d87a-45d7-be99-5e4214e4318f';
delete from public.coach_notes where member_id='3556ab02-d87a-45d7-be99-5e4214e4318f';
delete from public.profiles where id='3556ab02-d87a-45d7-be99-5e4214e4318f';