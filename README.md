# DoReMiLand

Bakıda 6–12 yaşlı uşaqlar üçün musiqi məktəbi konsepti. TRIPOD Agency.

## İşə salmaq

Node.js 20.19+ və ya 22.12+ ilə:

```sh
npm ci
npm run dev
```

`npm run build` TypeScript yoxlamasını aparır və `dist/` qovluğunu yaradır. `npm run preview` həmin yığımı yerli brauzerdə göstərir.

## Sınaq məlumatları

Alətlər, müəllim profilləri və vaxtlar `src/data.ts` faylındadır. Müəllim bölməsində komandanın təqdim etdiyi üç profil və onların illüstrasiya portretləri göstərilir. Hər 10 alət üçün rezervasiyanı sınamaq olar. Komandadan müəllimi göstərilməyən alətlər üçün formaya sınaq müəllimi əlavə edilib. Rezervasiya forması sınaq rejimindədir və daxil edilən məlumatı brauzer yaddaşında və ya serverdə saxlamır. Yalnız toplanan notalar və musiqi nişanı brauzerdə qalır.

Mimi təsviri müvəqqəti illüstrasiyadır. Təsdiqlənmiş təsvir və mətnlər təqdim ediləndə onları əvəz etmək mümkündür.

`PROJECT_STATE.md` cari mərhələni və növbəti təsdiq nöqtəsini qeyd edir.

## Admin və rezervasiya inteqrasiyası

Admin panelinin yolu `/idareetme`-dir. İcazə Supabase-də server tərəfli `doremiland_is_admin` funksiyası və cədvəl siyasətləri ilə yoxlanılır. Layihə sazlanana qədər panel bağlı qalır və form demo rejimindədir.

Miqrasiyalar `supabase/migrations` qovluğundadır. Birinci miqrasiya cədvəl, giriş siyasətləri və rezervasiya əməliyyatlarını, ikinci miqrasiya təqdim edilmiş alət və müəllim kataloqunu yaradır. İşlək rezervasiya üçün paneldən real dərs saatları əlavə edilir. `.env.example` yalnız layihənin URL-i və yayımlana bilən açarı üçündür. Admin icazəsi verilən hesab məxfi admin siyahısında ayrıca aktivləşdirilməlidir.

Canlı Netlify yığımı `npm run build:production` ilə hazırlanır. Bu əmr HTTPS Supabase ünvanı və yayımlana bilən açar tələb edir. Yayımlanan qovluq `dist`-dir. 
