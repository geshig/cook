-- Нови снимки за 20 рецепти от книгата + оправени разменени снимки на №104 и №106.
-- Пусни веднъж в Supabase → SQL Editor. Безопасно е да се пусне пак.
-- Снимките са в public/recipes/ (трябва първо да е deploy-нат PR-ът).

update recipes set photo_url = '/recipes/caramelized-onion-chicken-pasta-v2.jpg' where id = 4 and title = 'Паста с пиле и карамелизиран лук';
update recipes set photo_url = '/recipes/sweet-chilli-chicken-rice-v2.jpg' where id = 27 and title = 'Сладко-лют пилешки гърди с ориз';
update recipes set photo_url = '/recipes/chicken-alfredo-rolls-v2.jpg' where id = 28 and title = 'Рулца с пиле Алфредо и сирене';
update recipes set photo_url = '/recipes/beef-lasagna-rolls-v2.jpg' where id = 34 and title = 'Телешки лазаня рулца';
update recipes set photo_url = '/recipes/pork-donburi-v2.jpg' where id = 37 and title = 'Донбури със свинско филе, глазиран сос и жълтък';
update recipes set photo_url = '/recipes/pork-kavarma-v2.jpg' where id = 38 and title = 'Кавърма със свинско и гъби';
update recipes set photo_url = '/recipes/chickpea-edamame-mozzarella-salad-v2.jpg' where id = 46 and title = 'Салата с нахут, едамаме и моцарела без маруля';
update recipes set photo_url = '/recipes/bbq-caramelized-onion-sauce-v2.jpg' where id = 61 and title = 'BBQ сос с карамелизиран лук';
update recipes set photo_url = '/recipes/light-ranch-v2.jpg' where id = 62 and title = 'Лек рънч сос';
update recipes set photo_url = '/recipes/no-bake-brownie-cheesecake-bars-v2.jpg' where id = 70 and title = 'Брауни чийзкейк барове без печене';
update recipes set photo_url = '/recipes/breakfast-bagel-meal-prep-v2.jpg' where id = 77 and title = 'Закуска-бейгъл с яйца, пуешко и сирене';
update recipes set photo_url = '/recipes/quick-mish-mash-v2.jpg' where id = 81 and title = 'Бърз миш-маш с яйца и извара';
update recipes set photo_url = '/recipes/pepperoni-calzone-v2.jpg' where id = 83 and title = 'Калцоне с пеперони и сирене';
update recipes set photo_url = '/recipes/sweet-potato-tortillas-v2.jpg' where id = 86 and title = 'Тортили от сладък картоф';
update recipes set photo_url = '/recipes/chickpea-tahini-crisps-v2.jpg' where id = 92 and title = 'Хрупкав снакс от нахут и тахан';
update recipes set photo_url = '/recipes/chia-date-pudding-v2.jpg' where id = 93 and title = 'Шоколадов пудинг с чиа и фурми';
update recipes set photo_url = '/recipes/protein-swiss-roll-v2.jpg' where id = 94 and title = 'Протеинов ролан с ягоди';
update recipes set photo_url = '/recipes/cottage-cheese-cinnamon-toast-v2.jpg' where id = 95 and title = 'Тост с котидж чийз и канела';
update recipes set photo_url = '/recipes/protein-cheesecake-bowls-v2.jpg' where id = 96 and title = 'Протеинови чийзкейк купички с горски плодове';
update recipes set photo_url = '/recipes/overnight-oats-v2.jpg' where id = 97 and title = 'Протеинов овес за през нощта (5 вкуса)';
update recipes set photo_url = '/recipes/teleshko-pecheno-v-garne-v2.jpg' where id = 104 and title = 'Телешко печено в гърне с моркови и пюре с печен чесън';
update recipes set photo_url = '/recipes/bbq-kartofki-pileshka-kayma-v2.jpg' where id = 106 and title = 'Картофки с BBQ пилешка кайма и сос с кисело мляко';

-- Проверка: трябва да излязат 22 реда с „-v2“.
select id, title, photo_url from recipes where photo_url like '/recipes/%-v2.jpg' and id in (4,27,28,34,37,38,46,61,62,70,77,81,83,86,92,93,94,95,96,97,104,106) order by id;
