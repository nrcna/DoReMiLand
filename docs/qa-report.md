# DoReMiLand ön baxış sınaqları

| Yoxlama | Nəticə |
|---|---|
| TypeScript və Vite yığımı | Keçdi |
| 8 ictimai səhifənin birbaşa açılması, 360 / 390 / 768 / 1024 / 1440 piksel | Keçdi, 40 ölçü və səhifə kombinasiyasında üfüqi daşma qeydə alınmadı |
| Ana səhifə, mobil menyu və macəra düyməsi | Keçdi |
| Ana səhifədən rezervasiya düyməsi, bütün menyu linklərinin klik sınağı | Bu mərhələdə ayrıca test edilməyib |
| Milli alətlər filtri və alət önseçimi | Keçdi |
| Müəllim keçidi və yalnız uyğun alətlər | Keçdi |
| Altı rezervasiya addımı, uyğun müəllim və sınaq vaxtı, 5 yaşın rədd edilməsi, sınaq yekunu | Keçdi |
| Melodiya düymələri, səsi susdurma, nişan və ada keçidi | Keçdi |
| Fiziki klaviaturada 1–8 qısayolları və faktiki eşidilən səs | Bu mərhələdə ayrıca test edilməyib |
| Üç sehrli notanın toplanması, yeniləmədən sonra diplom, çap çağırışı | Keçdi |
| FAQ, 404, oflayn HTML açılışı, şrift və marşrutlar | Keçdi |
| Bütün şəkillərin və linklərin xarici auditi | Bu mərhələdə ayrıca test edilməyib |
| Supabase qeydi, təkrar rezervasiya, RLS və icazə sınaqları | Test edilməyib, server inteqrasiyası növbəti mərhələdədir |
| Admin girişi, dəyişikliklərin əks olunması və çıxış | Test edilməyib, admin mərhələsi gözləyir |
| Netlify saytı, birbaşa keçidlər və yayımdakı mobil görünüş | Test edilməyib, yayımlama təsdiqdən sonradır |

## İllüstrasiya və şrift yeniləməsi

- Nunito WOFF2 fayllarında Azərbaycan əlifbasının 14 xüsusi böyük və kiçik hərf forması yoxlanıldı.
- Brauzerdə on alət illüstrasiyası və üç portret açıldı. Müəllim adlarının və alətlərin uyğunluğu yoxlanıldı.
- Oflayn ön baxışda şrift, portretlər və alət illüstrasiyaları açıldı.
- Yeni müəllim siyahısı ilə rezervasiya, mobil görünüş və 40 səhifə və ekran eni kombinasiyası təkrar yoxlanıldı.

## Rezervasiya və Haqqımızda yeniləməsi

- Oflayn HTML-də 10 alətin hər biri üçün bütün altı rezervasiya addımı tamamlandı.
- Müəllim təqdim edilməyən alətlər açıq şəkildə sınaq müəllimi ilə göstərilir. Sınaq müraciətləri saxlanmır.
- Haqqımızda səhifəsi və Mimi macərasına keçid yoxlanıldı.
- Mobil menyu, filtrlər, müəllim və alət önseçimi, yaş yoxlaması, notalar, diplom, FAQ və 404 üzrə brauzer sınaqları təkrar keçdi.

## Loqo, şagirdlər və əlaqə keçidləri

Oflayn brauzer sınağında 11 şagirdin şəkli və fərqli demo müsabiqə, ölkə və şəhərləri, iki yeni komanda portreti, altı animasiyalı əlaqə səhifəsi, mobil görünüş və rezervasiyaya keçid yoxlanıldı.

## Admin və rezervasiya inteqrasiyası

Yerli PostgreSQL-də iki miqrasiya, giriş siyasətləri, anonim və adminsiz hesabın rezervasiya məlumatına çıxış məhdudiyyəti, admin status keçidləri, yaş yoxlaması, eyni rezervasiyanın təkrarlanması, üst-üstə düşən vaxtlar və ləğvdən sonra vaxtın açılması sınaqdan keçirilib. Uzaq Supabase hesabı və Netlify yayımlaması hələ sınaqdan keçirilməyib.

## Yayımdan əvvəl son yerli yoxlama

Supabase API-ni təqlid edən test mühitində brauzerdən rezervasiya göndərildi, e-poçt və şifrə ilə admin girişi simulyasiya edildi, müraciət paneldə açılıb təsdiqləndi və çıxışdan sonra şəxsi məlumat gizləndi. PostgreSQL sınağı bu API sınağından ayrıca icra olunub. Canlı layihədə giriş, rezervasiya və Netlify yayımlaması hələ yoxlanılmayıb.

Canlı Netlify yığımı üçün Supabase konfiqurasiya yoxlaması əlavə edilib. Konfiqurasiya olmadıqda və ya açar məxfi olduqda yığım dayanır. Sınaq konfiqurasiyası ilə yığım və brauzer inteqrasiya sınağı icra edilib.

## Canlı Supabase yoxlaması

DoReMiLand layihəsində hər iki miqrasiya tətbiq olundu. Canlı bazada anonim rol ilə rezervasiya yaradılması, vaxtın siyahıdan çıxması, təkrar müraciətin rədd edilməsi və şəxsi rezervasiya cədvəlinin oxunmasına icazə verilməməsi yoxlandı. Sınaq geri qaytarıldı. Bazada 10 alət və 3 müəllim var. Açıq API-dən kataloq oxunuşu və canlı konfiqurasiya ilə tətbiq yığımı keçdi. Admin hesabı və dərs saatları hələ təyin edilməyib.
