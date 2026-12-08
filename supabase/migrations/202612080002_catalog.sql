begin;
insert into public.instruments (id,name,category,description,image_url) values
  ('00000000-0000-4000-8000-000000000001','Tar','national','Azərbaycan musiqisinin tanış səsini simlərdə kəşf et.','/assets/instrument-tar.webp'),
  ('00000000-0000-4000-8000-000000000002','Kamança','national','Yayı simlər üzərindən çək və yeni bir melodiya tap.','/assets/instrument-kamancha.webp'),
  ('00000000-0000-4000-8000-000000000003','Nağara','national','Fərqli toxunuşlarla öz ritmini qur.','/assets/instrument-nagara.webp'),
  ('00000000-0000-4000-8000-000000000004','Qaval','national','Barmaqlarınla yüngül və şən ritmlər yarat.','/assets/instrument-qaval.webp'),
  ('00000000-0000-4000-8000-000000000005','Piano','modern','Ağ və qara dillərlə ilk melodiyanı çal.','/assets/instrument-piano.webp'),
  ('00000000-0000-4000-8000-000000000006','Gitara','modern','Altı simin hər birində fərqli bir səs tap.','/assets/instrument-guitar.webp'),
  ('00000000-0000-4000-8000-000000000007','Skripka','modern','Yayla incə və canlı səslər çıxarmağı sına.','/assets/instrument-violin.webp'),
  ('00000000-0000-4000-8000-000000000008','Baraban','modern','Zərbələri birləşdir və musiqiyə ritm ver.','/assets/instrument-drums.webp'),
  ('00000000-0000-4000-8000-000000000009','Fleyta','modern','Nəfəsinlə yüngül melodiyalar yarat.','/assets/instrument-flute.webp'),
  ('00000000-0000-4000-8000-000000000010','Vokal','vocal','Öz səsini kəşf et və sevdiyin notları oxu.','/assets/instrument-vocals.webp');
insert into public.teachers (id,full_name,bio,image_url) values
  ('00000000-0000-4000-8000-000000000101','Nurcan İsmayılova','','/assets/teacher-nurcan.webp'),
  ('00000000-0000-4000-8000-000000000102','Mehrin Mustafayeva','','/assets/teacher-mehrin.webp'),
  ('00000000-0000-4000-8000-000000000103','Laləzər Sərxanova','','/assets/teacher-lalezer.webp');
insert into public.teacher_instruments (teacher_id,instrument_id) values
  ('00000000-0000-4000-8000-000000000101','00000000-0000-4000-8000-000000000006'),
  ('00000000-0000-4000-8000-000000000102','00000000-0000-4000-8000-000000000005'),
  ('00000000-0000-4000-8000-000000000103','00000000-0000-4000-8000-000000000007');
commit;
