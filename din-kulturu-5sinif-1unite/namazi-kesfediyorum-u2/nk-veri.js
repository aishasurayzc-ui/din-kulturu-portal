/* ======================================================================
   NAMAZI KEŞFEDİYORUM — 5. sınıf 2. ünite oyunları: İÇERİK (2026-12-03)
   Bütün bilgiler ünite anlatımından (unite2-konuyu-ogren.html) alınmıştır.
   Soru alanları: s = soru, o = seçenekler (doğru cevap HER ZAMAN o[0];
   ekranda karıştırılır), k = kavram kimliği (kat2-veri.js ile aynı), a = açıklama.
   Seviye: kolay → 3 seçenek, orta/zor → 4 seçenek.
====================================================================== */
window.NK_VERI = {

  /* Fotoğraflar (sitede zaten bulunan Wikimedia Commons görselleri) */
  foto: {
    su:    { src:'../din-kulturu-slayt-gorseller/optimized/water1_orta.jpg', alt:'Yaprak üstünde su damlası', kredi:'José Manuel Suárez — CC BY 2.0, Wikimedia Commons' },
    kabe:  { src:'../din-kulturu-slayt-gorseller/optimized/kaaba1_orta.jpg', alt:'Mekke’de Kâbe', kredi:'Farazbinyusuf — CC0, Wikimedia Commons' },
    cami:  { src:'../din-kulturu-slayt-gorseller/optimized/suleymaniye1_orta.jpg', alt:'İstanbul Süleymaniye Camii', kredi:'Mattias Hill — CC BY-SA 4.0, Wikimedia Commons' },
    salon: { src:'../din-kulturu-slayt-gorseller/optimized/mosquehall1_orta.jpg', alt:'Geniş bir caminin namaz salonu', kredi:'Paul Livingstone — CC BY 2.0, Wikimedia Commons' },
    gece:  { src:'../din-kulturu-slayt-gorseller/optimized/nightsky1_orta.jpg', alt:'Yıldızlı gece gökyüzü', kredi:'Andy from Pittsburgh — CC BY 2.0, Wikimedia Commons' },
    kuran: { src:'../din-kulturu-slayt-gorseller/optimized/quran1_orta.jpg', alt:'Kur’an-ı Kerim’den bir sayfa', kredi:'Kamu malı (Public domain), Wikimedia Commons' }
  },

  /* Kavram adları ve kısa tanımlar (rapor için; kat2-veri.js yüklenmemişse yedek) */
  kavram: {
    namaz:'Namaz', abdest:'Abdest', mesh:'Mesh', gusul:'Gusül', teyemmum:'Teyemmüm', hadesten:'Hadesten taharet',
    necasetten:'Necasetten taharet', setriavret:'Setriavret', vakit:'Vakit', kible:'Kıble', niyet:'Niyet',
    iftitah:'İftitah tekbiri', kiyam:'Kıyam', kiraat:'Kıraat', ruku:'Rükû', secde:'Secde', kade:'Son oturuş',
    rekat:'Rekât', selam:'Selam', ezan:'Ezan', kamet:'Kamet', cemaat:'Cemaat', imam:'İmam', cami:'Cami',
    camiadabi:'Cami adabı', tahiyyat:'Tahiyyat duası', sehadet:'Kelime-i şehadet', farz:'Farz', vacip:'Vacip',
    nafile:'Nafile (sünnet)', duzen:'Düzen', huzur:'Huzur', kulluk:'Kulluk bilinci', kardeslik:'Kardeşlik',
    sorumluluk:'Sorumluluk', hazirlik:'Namazın hazırlık şartları', cenaze:'Cenaze namazı', vitir:'Vitir namazı', minber:'Minber', sabah:'Sabah namazı', ogle:'Öğle namazı', ikindi:'İkindi namazı', aksam:'Akşam namazı', yatsi:'Yatsı namazı'
  },

  /* ─────────── 1) HİKÂYEYİ TAMAMLA ─────────── */
  hikaye: {
    baslik: 'Emre’nin Öğle Namazı',
    bolumler: [
      { ikon:'📢', metin:'Cumartesi öğle vakti. Emre odasında kitap okurken yakındaki camiden ezan sesi yükseldi. Emre kitabını kapattı.',
        devam:'Emre vaktin girdiğini anladı ve namaza hazırlanmaya karar verdi.',
        kolay:{ s:'Ezan ne için okunur?', o:['Namaz vaktinin girdiğini duyurmak için','Namazı bitirmek için','Hutbeye başlamak için','Ders zili yerine'], k:'ezan', a:'Ezan, namaz vaktinin girdiğini herkese duyurmak için okunur.' },
        orta:{ s:'Emre öğle namazını ne zaman kılabilir?', o:['Öğle vakti girdikten sonra','Güneş doğmadan önce','Öğle vakti girmeden bir saat önce','Gece yarısı'], k:'vakit', a:'Her namazın belirli bir vakti vardır; namaz için vaktin girmiş olması gerekir.' },
        zor:{ s:'Kardeşi “Ezan okunmadan önce kılsan da olur.” dedi. Emre ona ne demeli?', o:['Vakit girmeden namaz kılınmaz; vakit namazın hazırlık şartlarındandır.','Haklısın, namazın vakti yoktur.','Ezan okunduysa vakit geçmiş demektir.','Namaz yalnızca camide kılınır.'], k:'vakit', a:'Vakit, namazın hazırlık şartlarındandır. Namaz, vakti girmeden kılınmaz.' } },
      { ikon:'💧', metin:'Emre lavaboya gitti. Abdest almak için kollarını sıvadı.',
        devam:'Emre abdestini sırasıyla, acele etmeden aldı.',
        kolay:{ s:'Namazdan önce belirli organları yıkayarak yapılan temizliğe ne denir?', o:['Abdest','Kıble','Ezan','Rekât'], k:'abdest', a:'Belirli organları yıkayarak yapılan bu dinî temizliğe abdest denir.' },
        orta:{ s:'Abdeste başlarken ilk olarak ne yapılır?', o:['Niyet edilir','Ayaklar yıkanır','Baş meshedilir','Yüz yıkanır'], k:'abdest', a:'Abdest niyetle başlar; sonra eller, ağız, burun, yüz yıkanır.' },
        zor:{ s:'Emre sağ ve sol kolunu dirseklerle birlikte yıkadı. Sırada ne var?', o:['Başı meshetmek','Ayakları yıkamak','Ağzı yıkamak','Elleri yıkamak'], k:'mesh', a:'Kollardan sonra ıslak elle baş meshedilir; ardından kulaklar ve boyun meshedilir, en son ayaklar yıkanır.' } },
      { ikon:'🧺', metin:'Abdest aldıktan sonra Emre seccadesini serdi ve tişörtünde leke olup olmadığına baktı.',
        devam:'Yer de elbisesi de tertemizdi.',
        kolay:{ s:'Emre neden yerin ve elbisesinin temiz olmasına dikkat ediyor?', o:['Çünkü namaz için beden, elbise ve yer temiz olmalıdır','Çünkü misafir gelecek','Çünkü namaz kirli yerde daha kolay kılınır','Çünkü ezan okunuyor'], k:'necasetten', a:'Namaz kılınacak yerin, bedenin ve elbisenin temiz olması namazın hazırlık şartlarındandır.' },
        orta:{ s:'Beden, elbise ve namaz kılınacak yerin temiz olması şartına ne ad verilir?', o:['Necasetten taharet','Hadesten taharet','Setriavret','İstikbalikıble'], k:'necasetten', a:'Beden, elbise ve yer temizliği necasetten taharettir.' },
        zor:{ s:'Emre abdest aldı ve yerin temiz olmasına da dikkat etti. Bu iki şart hangileridir?', o:['Hadesten taharet ve necasetten taharet','Setriavret ve vakit','Kıble ve niyet','İftitah tekbiri ve kıyam'], k:'hadesten', a:'Abdest/gusül almak hadesten taharet; beden, elbise ve yer temizliği necasetten tahârettir.' } },
      { ikon:'👕', metin:'Emre namaz için uygun, vücudunu örten kıyafetlerini giydi.',
        devam:'Artık namaz için uygun şekilde giyinmişti.',
        kolay:{ s:'Emre namaz kılarken nasıl giyinmelidir?', o:['Vücudun örtülmesi gereken yerlerini örten uygun kıyafetle','Mayoyla','Fark etmez','Yalnızca pijamayla'], k:'setriavret', a:'Namazda vücudun örtülmesi gereken yerleri örtülür.' },
        orta:{ s:'Namazda vücudun örtülmesi gereken yerlerini örtmeye ne denir?', o:['Setriavret','Niyet','Kıraat','Mesh'], k:'setriavret', a:'Bu şartın adı setriavrettir.' },
        zor:{ s:'Hangisi setriavret ile ilgilidir?', o:['Namaz için uygun kıyafet giymek','Abdest almak','Kâbe’ye yönelmek','Ezanı dinlemek'], k:'setriavret', a:'Setriavret örtünmedir; abdest hadesten taharet, Kâbe’ye yönelmek kıbledir.' } },
      { ikon:'🧭', metin:'Emre’nin ailesi yeni bir eve taşınmıştı. Emre hangi yöne döneceğini düşündü.',
        devam:'Annesinin yardımıyla Kâbe’nin bulunduğu yönü buldu ve o yöne döndü.',
        kolay:{ s:'Namaz kılarken yöneldiğimiz yöne ne denir?', o:['Kıble','Minber','Kamet','Rükû'], k:'kible', a:'Namazda yöneldiğimiz, Kâbe’nin bulunduğu yöne kıble denir.' },
        orta:{ s:'Kıble hangi yapının bulunduğu yöndür?', o:['Kâbe','Süleymaniye Camii','Okul','Evimizin kapısı'], k:'kible', a:'Kıble, Kâbe’nin bulunduğu yöndür.' },
        zor:{ s:'Dünyanın her yerindeki Müslümanların aynı yöne dönmesi neyi gösterir?', o:['Bütün Müslümanların ortak bir merkezde birleştiğini','Herkesin aynı şehirde yaşadığını','Yönün önemli olmadığını','Namazın yalnızca Mekke’de kılındığını'], k:'kible', a:'Ortak kıble, bütün Müslümanları tek bir merkez etrafında birleştirir.' } },
      { ikon:'💭', metin:'Emre seccadenin üzerinde ayakta durdu. Hangi namazı kılacağını düşündü.',
        devam:'Kalbinden “Bugünün öğle namazının farzını kılmaya” diye geçirdi.',
        kolay:{ s:'Hangi namazı kılacağını kalben bilmeye ve istemeye ne denir?', o:['Niyet','Selam','Ezan','Secde'], k:'niyet', a:'Hangi namazı kılacağını kalben bilmek ve istemek niyettir.' },
        orta:{ s:'Niyet ne zaman yapılır?', o:['Namaza başlamadan hemen önce','Namaz bittikten sonra','Rükûdayken','Abdestten bir gün önce'], k:'niyet', a:'Niyet, namaza başlamadan hemen önce yapılır; namaz da iftitah tekbiriyle başlar.' },
        zor:{ s:'Niyet ile iftitah tekbiri arasındaki fark nedir?', o:['Niyet kalpte karar vermektir, iftitah tekbiri “Allahu ekber” diyerek namaza başlamaktır','İkisi aynı şeydir','Niyet namazı bitirir, tekbir başlatır','Tekbir abdestte söylenir'], k:'niyet', a:'Niyet kalben yapılır; namaz “Allahu ekber” diyerek alınan iftitah tekbiriyle başlar.' } },
      { ikon:'🙌', metin:'Emre ellerini kaldırdı ve namaza başladı. Ayakta durup Sübhaneke’yi ve Fatiha’yı okudu, sonra eğildi ve secdeye vardı.',
        devam:'Emre rekâtları birer birer tamamladı.',
        kolay:{ s:'Namaz hangi sözle başlar?', o:['“Allahu ekber” (iftitah tekbiri)','“Esselâmü aleyküm”','Kelime-i şehadet','Kamet'], k:'iftitah', a:'Namaz “Allahu ekber” denerek alınan iftitah tekbiriyle başlar.' },
        orta:{ s:'Emre ayakta dururken Fatiha’yı okudu. Namazda ayakta iken Kur’an okumaya ne denir?', o:['Kıraat','Kıyam','Rükû','Kamet'], k:'kiraat', a:'Ayakta durmak kıyam, ayakta iken Kur’an okumak kıraattir.' },
        zor:{ s:'Öğle namazının farzı 4 rekâttır. Emre bu farzda toplam kaç secde yapar?', o:['8','4','6','12'], k:'rekat', a:'Her rekâtta iki secde vardır: 4 × 2 = 8 secde.' } },
      { ikon:'👋', metin:'Son rekâtın secdelerinden sonra Emre oturdu ve bir dua okudu. Sonra başını önce sağa, sonra sola çevirdi.',
        devam:'Emre namazını tamamlamıştı.',
        kolay:{ s:'Namaz nasıl biter?', o:['Başı önce sağa sonra sola çevirerek selam verilir','Ayağa kalkılır','Secdede beklenir','Ezan okunur'], k:'selam', a:'Namaz tekbirle başlar, selamla biter.' },
        orta:{ s:'Emre son oturuşta hangi duayı okudu?', o:['Tahiyyat duası','Ezan','Kamet','Hutbe'], k:'tahiyyat', a:'Namazdaki oturuşta Tahiyyat duası okunur.' },
        zor:{ s:'Tahiyyat duası ne ile biter?', o:['Kelime-i şehadet ile','Sübhaneke ile','Ezan ile','Selam ile'], k:'sehadet', a:'Tahiyyat duası kelime-i şehadet ile biter.' } },
      { ikon:'🌿', metin:'Namazdan sonra Emre kendini sakin ve mutlu hissetti. Akşam için ödev ve oyun saatlerini de planladı.',
        devam:'Emre, namazın yalnızca bir görev değil, hayatına düzen ve huzur katan bir ibadet olduğunu fark etti.',
        kolay:{ s:'Kur’an-ı Kerim’e göre namaz insanı nelerden alıkoyar?', o:['Hayâsızlıktan ve kötülükten','Çalışmaktan','Oyun oynamaktan','Arkadaşlarından'], k:'kulluk', a:'“…namaz, hayâsızlıktan ve kötülükten alıkoyar…” (Ankebût suresi, 45. ayet)' },
        orta:{ s:'Emre namazdan sonra sakinleşti. Namazın kalbe verdiği bu iç rahatlığına ne denir?', o:['Huzur','Teyemmüm','Kamet','Rekât'], k:'huzur', a:'Namaz Allah’ın huzurunda bulunmaktır; kalbe huzur verir.' },
        zor:{ s:'Emre ödev ve oyun saatlerini namaz vakitlerine göre planladı. Namaz ona en çok ne kazandırdı?', o:['Zamanı planlama ve düzenli yaşama alışkanlığı','Ertelemeyi','Her işi son ana bırakmayı','Acele etmeyi'], k:'duzen', a:'Belirli vakitlerde kılınan namaz, günü planlamayı ve zamanı düzenli kullanmayı öğretir.' } }
    ],
    aciklamaSorulari: ['Emre namazdan önce hangi hazırlıkları yaptı?','Kıble ve niyet neden önemlidir?','Namaz Emre’nin hayatına ne kattı? Sen de kendi hayatından bir örnek ver.'],
    anahtarlar: [['abdest'],['vakit','ezan'],['kıble','kible','kâbe','kabe'],['niyet'],['temiz'],['huzur','düzen','duzen','sorumluluk','kulluk','kötülük']]
  },

  /* ─────────── 2) KART SIRASI ─────────── */
  sira: [
    { id:'abdest', baslik:'Abdestin alınış sırası', ikon:'💧', renk:'#0369a1', foto:'su',
      kartlar:['Niyet etmek','Elleri yıkamak','Ağzı üç kez yıkamak','Burnu üç kez yıkamak','Yüzü üç kez yıkamak','Sağ ve sol kolu dirseklerle yıkamak','Başı meshetmek','Kulakların içini ve arkasını meshetmek','Boynu meshetmek','Sağ ve sol ayağı topuklarla yıkamak'],
      neden:{ s:'Bu sırada neden başı meshetmek kolları yıkamaktan sonra gelir?', o:['Abdestin belirli bir sırası vardır; kollardan sonra ıslak elle baş meshedilir','Çünkü baş en kirli yerdir','Çünkü mesh abdestin dışındadır','Sıranın hiçbir önemi yoktur'], k:'mesh', a:'Abdest niyetle başlar; eller, ağız, burun, yüz, kollar yıkanır; sonra baş, kulaklar, boyun meshedilir; en son ayaklar yıkanır.' } },
    { id:'kilinis', baslik:'Namazın kılınış aşamaları', ikon:'🧎', renk:'#7c3aed', foto:'salon',
      not:'Rekâtlar tekrar eder; burada bir namazın başından sonuna kadar olan aşamaları sırala.',
      kartlar:['İftitah tekbiri (“Allahu ekber”)','Kıyam (ayakta durmak)','Kıraat (ayakta Kur’an okumak)','Rükû (eğilmek)','Secde (yere kapanmak)','Son oturuş (Tahiyyat okumak)','Selam (başı sağa ve sola çevirmek)'],
      neden:{ s:'Namaz neden selamla biter de tekbirle başlar?', o:['Namaz tekbirle başlayıp selamla biten bir ibadettir; selam namazı tamamlar','Çünkü selam en kolay harekettir','Çünkü tekbir namazın sonunda söylenir','Sıra öğrencinin isteğine bağlıdır'], k:'selam', a:'Namaz iftitah tekbiriyle başlar, son oturuştan sonra verilen selamla biter.' } },
    { id:'hazirlik', baslik:'Namazın hazırlık şartları', ikon:'🧰', renk:'#0f766e', foto:'cami',
      not:'Bu şartların hepsi namazdan önce tamamlanır. Konu anlatımındaki hazırlık şemasının sırasını izle.',
      kartlar:['Vakit: Namaz vakti girmiş olmalı','Temizlik: Abdest ve temiz yer','Örtünme: Uygun kıyafet','Kıble: Kâbe yönüne dönmek','Niyet: Hangi namazı kılacağını bilmek'],
      neden:{ s:'Niyet neden hazırlığın en son adımıdır?', o:['Çünkü niyet, namaza başlamadan hemen önce hangi namazı kılacağını kalben belirlemektir','Çünkü niyet abdestten önce yapılamaz diye bir kural yoktur','Çünkü niyet namazdan sonra yapılır','Çünkü niyetin önemi azdır'], k:'niyet', a:'Diğer hazırlıklar tamamlanınca, namaza başlamadan hemen önce niyet edilir; ardından iftitah tekbiri alınır.' } },
    { id:'vakitler', baslik:'Günlük beş vakit namaz', ikon:'🕰️', renk:'#c2410c', foto:'gece',
      kartlar:['Sabah namazı (güneş doğmadan önce)','Öğle namazı (güneş en yüksek noktayı geçince)','İkindi namazı (öğleden sonra, güneş batmadan)','Akşam namazı (güneş battıktan hemen sonra)','Yatsı namazı (hava tamamen kararınca)'],
      neden:{ s:'Beş vakit namazın sırası neye göre belirlenir?', o:['Gün içinde güneşin hareketine göre','Namazların uzunluğuna göre','Rekât sayısının alfabetik sırasına göre','Haftanın günlerine göre'], k:'vakit', a:'Vakitler güneşin doğuşuna, yükselişine ve batışına göre sıralanır: sabah, öğle, ikindi, akşam, yatsı.' } },
    { id:'tahiyyat', baslik:'Tahiyyat duasının sırası', ikon:'🤲', renk:'#be185d',
      not:'Tahiyyat duasının bölümlerini anlamlarıyla birlikte sırala.',
      kartlar:['Ettehiyyâtü lillâhi vessalavâtü vettayyibât — Selam, rahmet ve bütün güzellikler Allah içindir.',
               'Esselâmü aleyke eyyühennebiyyü ve rahmetullâhi ve berekâtuh — Ey Peygamber! Allah’ın rahmeti, bereketi ve selamı senin üzerine olsun.',
               'Esselâmu aleynâ ve alâ ibâdillâhissâlihîn — Selam, bize ve Allah’ın iyi kullarının üzerine olsun.',
               'Eşhedü ellâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh — Tanıklık ederim ki Allah’tan başka ilah yoktur; Muhammed O’nun kulu ve elçisidir.'],
      neden:{ s:'Tahiyyat duasının sırası için hangisi doğrudur?', o:['Allah’a selam ve övgüyle başlar, Peygamber’e selamla devam eder, kelime-i şehadetle biter','Kelime-i şehadetle başlar, Allah’a övgüyle biter','Peygamber’e selamla başlar ve selamla biter','Duanın bölümleri istenilen sırayla okunabilir'], k:'tahiyyat', a:'Tahiyyat, Allah’a selam ve övgü ile başlar, Hz. Peygamber’e rahmet ve bereket dileğiyle devam eder ve kelime-i şehadet ile biter.' } }
  ],

  /* ─────────── 3) TAKIM YAPBOZU (kavram – açıklama – görsel) ─────────── */
  yapboz: [
    { k:'kible', ad:'Kıble', aciklama:'Namaz kılarken yönelinen, Kâbe’nin bulunduğu yön', foto:'kabe', zorluk:1 },
    { k:'secde', ad:'Secde', aciklama:'Alnı, burnu ve avuçları yere koyarak kapanmak', svg:'secde', zorluk:1 },
    { k:'rekat', ad:'Rekât', aciklama:'Kıyam, kıraat, rükû ve iki secdeden oluşan bölüm', simge:'🔢', zorluk:2 },
    { k:'niyet', ad:'Niyet', aciklama:'Kılınacak namazı kalben bilmek ve ona karar vermek', simge:'💭', zorluk:1 },
    { k:'abdest', ad:'Abdest', aciklama:'Belirli organları yıkayarak yapılan dinî temizlik', foto:'su', zorluk:1 },
    { k:'kiyam', ad:'Kıyam', aciklama:'Namazda ayakta durmak', svg:'kiyam', zorluk:1 },
    { k:'ruku', ad:'Rükû', aciklama:'Elleri dizlere koyarak öne eğilmek', svg:'ruku', zorluk:1 },
    { k:'kade', ad:'Son oturuş', aciklama:'Namazın sonunda Tahiyyat okuyacak kadar oturmak', svg:'kade', zorluk:2 },
    { k:'ezan', ad:'Ezan', aciklama:'Namaz vaktinin girdiğini herkese duyuran çağrı', svg:'ezan', zorluk:1 },
    { k:'cemaat', ad:'Cemaat', aciklama:'İmama uyarak birlikte namaz kılan topluluk', foto:'salon', zorluk:1 },
    { k:'kiraat', ad:'Kıraat', aciklama:'Namazda ayakta iken Kur’an okumak', foto:'kuran', zorluk:2 },
    { k:'cami', ad:'Cami', aciklama:'Allah’a ibadet etmek için bir araya geldiğimiz ortak mekân', foto:'cami', zorluk:1 },
    { k:'teyemmum', ad:'Teyemmüm', aciklama:'Su bulunmadığında temiz toprakla alınan abdest', simge:'🪨', zorluk:2 },
    { k:'setriavret', ad:'Setriavret', aciklama:'Namazda vücudun örtülmesi gereken yerlerini örtmek', simge:'👕', zorluk:3 },
    { k:'necasetten', ad:'Necasetten taharet', aciklama:'Beden, elbise ve namaz kılınacak yerin temizliği', simge:'🧺', zorluk:3 },
    { k:'hadesten', ad:'Hadesten taharet', aciklama:'Abdest ya da gusül alarak temiz hâle gelmek', simge:'🫧', zorluk:3 },
    { k:'minber', ad:'Minber', aciklama:'İmamın hutbe okumak için çıktığı basamaklı yer', svg:'minber', zorluk:2 },
    { k:'yatsi', ad:'Yatsı namazı', aciklama:'Hava tamamen karardıktan sonra kılınan, günün son vakit namazı', foto:'gece', zorluk:2 },
    { k:'selam', ad:'Selam', aciklama:'Başı sağa ve sola çevirerek namazı bitirmek', simge:'👋', zorluk:2 },
    { k:'iftitah', ad:'İftitah tekbiri', aciklama:'“Allahu ekber” diyerek namaza başlamak', simge:'🙌', zorluk:2 }
  ],

  /* ─────────── 4) GİZLİ GÖREV ─────────── */
  gizli: [
    { k:'abdest', ad:'Abdest', zorluk:1, ipucu:'Namazdan önceki temizlikten söz eden bir cümle kur.', ornek:'“Namaza durmadan önce abdest alıp ellerimi, yüzümü, kollarımı yıkadım.”',
      kontrol:{ s:'“Abdest” hangi cümlede doğru kullanılmıştır?', o:['Namazdan önce abdest alıp belirli organlarımı yıkadım.','Abdest, namazın sonunda başı sağa çevirmektir.','Camiye girerken abdest okundu.','Abdest, Kâbe’nin bulunduğu yöndür.'], a:'Abdest, belirli organları yıkayarak yapılan dinî temizliktir.' } },
    { k:'kible', ad:'Kıble', zorluk:1, ipucu:'Namazda dönülen yönden söz eden bir cümle kur.', ornek:'“Yeni evimizde pusulayla kıbleyi bulduk.”',
      kontrol:{ s:'“Kıble” hangi cümlede doğru kullanılmıştır?', o:['Otelde namaz kılmadan önce kıbleyi bulmak için pusulaya baktık.','Kıble okununca cemaat ayağa kalktı.','Kıbleyi yıkayıp abdest aldım.','Kıble, namazın bir rekâtıdır.'], a:'Kıble, namazda yönelinen, Kâbe’nin bulunduğu yöndür.' } },
    { k:'ezan', ad:'Ezan', zorluk:1, ipucu:'Namaz vaktinin girdiğini anladığın bir anı anlat.', ornek:'“Ezanı duyunca öğle vaktinin girdiğini anladım.”',
      kontrol:{ s:'“Ezan” hangi cümlede doğru kullanılmıştır?', o:['Ezanı duyunca vaktin girdiğini anladım.','Ezanı giyip namaza durdum.','Ezan, namazın son oturuşudur.','Ezanla ellerimi yıkadım.'], a:'Ezan, namaz vaktinin girdiğini duyurmak için okunur.' } },
    { k:'niyet', ad:'Niyet', zorluk:1, ipucu:'Namaza başlamadan önce içinden geçirdiğin kararı anlat.', ornek:'“Namaza durmadan önce hangi namazı kılacağıma kalben karar verdim.”',
      kontrol:{ s:'“Niyet” hangi cümlede doğru kullanılmıştır?', o:['Namaza başlamadan önce öğle namazını kılmaya niyet ettim.','Niyeti suyla yıkadım.','Niyet, camide hutbe okunan yerdir.','Niyet ederek başımı sola çevirdim ve namazı bitirdim.'], a:'Niyet, hangi namazı kılacağını kalben bilmek ve istemektir.' } },
    { k:'cemaat', ad:'Cemaat', zorluk:1, ipucu:'Camide birlikte namaz kılmaktan söz et.', ornek:'“Bayram sabahı camide cemaatle namaz kıldık.”',
      kontrol:{ s:'“Cemaat” hangi cümlede doğru kullanılmıştır?', o:['Camide imamın arkasında cemaatle namaz kıldık.','Cemaati toprakla yaptım.','Cemaat, abdestte başı meshetmektir.','Cemaat tek başına kılınan namazdır.'], a:'Cemaat, imama uyarak birlikte namaz kılan topluluktur.' } },
    { k:'secde', ad:'Secde', zorluk:2, ipucu:'Namazda Allah’a en yakın olunan andan söz et.', ornek:'“Secdede alnımı ve burnumu yere koydum.”',
      kontrol:{ s:'“Secde” hangi cümlede doğru kullanılmıştır?', o:['Secdede alnımı, burnumu ve avuçlarımı yere koydum.','Secdede dimdik ayakta durdum.','Secde, namaz vaktini duyuran çağrıdır.','Secdeyi abdestte yaparız.'], a:'Secde, alnı, burnu ve avuçları yere koyarak kapanmaktır.' } },
    { k:'rekat', ad:'Rekât', zorluk:2, ipucu:'Bir namazın kaç bölümden oluştuğunu anlatan bir cümle kur.', ornek:'“Sabah namazının farzı iki rekâttır.”',
      kontrol:{ s:'“Rekât” hangi cümlede doğru kullanılmıştır?', o:['Akşam namazının farzı üç rekâttır.','Rekât, abdestte ayakları yıkamaktır.','Rekâtı duyunca camiye gittim.','Rekât, Kâbe’nin yönüdür.'], a:'Rekât, kıyam, kıraat, rükû ve iki secdeden oluşan bölümdür.' } },
    { k:'kamet', ad:'Kamet', zorluk:2, ipucu:'Camide namazın hemen başlayacağını anladığın anı anlat.', ornek:'“Kamet okununca herkes ayağa kalkıp saf tuttu.”',
      kontrol:{ s:'“Kamet” hangi cümlede doğru kullanılmıştır?', o:['Kamet okununca cemaat ayağa kalkıp saf tuttu.','Kamet, vakit girince minareden okunan ilk çağrıdır.','Kameti suyla aldım.','Kamet, namazı bitiren selamdır.'], a:'Kamet, farz namazdan hemen önce okunur; ezan ise vaktin girdiğini duyurur.' } },
    { k:'teyemmum', ad:'Teyemmüm', zorluk:2, ipucu:'Su bulunmayan bir yerde namaza nasıl hazırlanılacağını anlat.', ornek:'“Kampta hiç su yoktu, temiz toprakla teyemmüm ettik.”',
      kontrol:{ s:'“Teyemmüm” hangi cümlede doğru kullanılmıştır?', o:['Çölde su bulamayınca temiz toprakla teyemmüm etti.','Musluktan bol su akarken teyemmüm etti.','Teyemmüm, namazda ayakta Kur’an okumaktır.','Teyemmüm okununca namaza durduk.'], a:'Teyemmüm, su bulunmadığında ya da kullanılamadığında yapılır.' } },
    { k:'tahiyyat', ad:'Tahiyyat duası', zorluk:2, ipucu:'Namazdaki oturuşta okunan duadan söz et.', ornek:'“Son oturuşta Tahiyyat duasını okudum.”',
      kontrol:{ s:'“Tahiyyat” hangi cümlede doğru kullanılmıştır?', o:['Namazın oturuşunda Tahiyyat duasını okudum.','Tahiyyatı ayakta, namaza başlamadan okurum.','Tahiyyat, abdestte boynu meshetmektir.','Tahiyyat, cuma hutbesinin adıdır.'], a:'Tahiyyat, oturuşta okunur ve kelime-i şehadetle biter.' } },
    { k:'setriavret', ad:'Setriavret', zorluk:3, ipucu:'Namaz için nasıl giyinileceğinden söz et.', ornek:'“Namaz için vücudumu örten uygun kıyafetler giydim.”',
      kontrol:{ s:'Hangi davranış setriavret ile ilgilidir?', o:['Namaz için vücudu örten uygun kıyafet giymek','Ezanı dinlemek','Kıbleyi bulmak','Ayakları yıkamak'], a:'Setriavret, vücudun örtülmesi gereken yerlerini örtmektir.' } },
    { k:'necasetten', ad:'Necasetten taharet', zorluk:3, ipucu:'Namaz kılınacak yerin ve elbisenin temizliğinden söz et.', ornek:'“Seccademin ve elbisemin temiz olduğundan emin oldum.”',
      kontrol:{ s:'Hangi davranış necasetten taharet ile ilgilidir?', o:['Namaz kılınacak yerin ve elbisenin temiz olmasına dikkat etmek','Abdest almak','Niyet etmek','Selam vermek'], a:'Beden, elbise ve yer temizliği necasetten tahârettir; abdest ise hadesten taharettir.' } },
    { k:'huzur', ad:'Huzur', zorluk:3, ipucu:'Namazdan sonra hissettiğin duygudan söz et.', ornek:'“Sınavdan önce çok heyecanlıydım; namazdan sonra içim rahatladı.”',
      kontrol:{ s:'Hangi cümle namazın kazandırdığı “huzur”u anlatır?', o:['Namazdan sonra kalbim sakinleşti ve rahatladım.','Namazı hızlı kılıp oyuna koştum.','Huzur, abdestte ağzı yıkamaktır.','Huzur, namaz vaktini duyuran çağrıdır.'], a:'Allah’ın huzurunda bulunmak kalbe sakinlik verir.' } },
    { k:'duzen', ad:'Düzen', zorluk:3, ipucu:'Günlük programını namaz vakitlerine göre planlamaktan söz et.', ornek:'“Ödevimi öğle ile ikindi arasında bitirmeyi planladım.”',
      kontrol:{ s:'Hangi cümle namazın kazandırdığı “düzen”i anlatır?', o:['Ödev ve oyun saatlerimi namaz vakitlerine göre planladım.','Her işimi son ana bıraktım.','Düzen, rükûda eğilmektir.','Düzen, Kâbe’nin bulunduğu yöndür.'], a:'Belirli vakitlerde kılınan namaz zamanı planlamayı öğretir.' } }
  ],

  /* ─────────── 5) KOŞARAK YAZ — kısa bilgi kartları ─────────── */
  kosarak: [
    { k:'namaz', zorluk:1, bilgi:'Namaz tekbirle başlar, selamla biter. Günde beş vakit kılınır.', soru:{ s:'Namaz nasıl başlar ve nasıl biter?', o:['Tekbirle başlar, selamla biter','Selamla başlar, tekbirle biter','Secdeyle başlar, kıyamla biter'], a:'Namaz tekbirle başlar, selamla biter.' } },
    { k:'abdest', zorluk:1, bilgi:'Abdest niyetle başlar. En son ayaklar topuklarla birlikte yıkanır.', soru:{ s:'Abdestte en son ne yapılır?', o:['Ayaklar yıkanır','Eller yıkanır','Niyet edilir'], a:'Abdest niyetle başlar, ayakların yıkanmasıyla biter.' } },
    { k:'kible', zorluk:1, bilgi:'Kıble, Kâbe’nin bulunduğu yöndür. Bütün Müslümanlar namazda bu yöne döner.', soru:{ s:'Müslümanlar namazda hangi yöne döner?', o:['Kâbe’nin bulunduğu yöne','Güneşin doğduğu yöne','Evin kapısına'], a:'Namazda Kâbe’nin bulunduğu yöne, yani kıbleye dönülür.' } },
    { k:'vakit', zorluk:1, bilgi:'Beş vakit: sabah, öğle, ikindi, akşam, yatsı. Akşam namazı güneş batınca kılınır.', soru:{ s:'Güneş battıktan hemen sonra hangi namaz kılınır?', o:['Akşam namazı','Sabah namazı','Öğle namazı'], a:'Akşam namazı güneş battıktan hemen sonra kılınır.' } },
    { k:'ezan', zorluk:1, bilgi:'Ezan vaktin girdiğini duyurur. Kamet ise farz namazdan hemen önce okunur.', soru:{ s:'Farz namaz başlamadan hemen önce okunan çağrı hangisidir?', o:['Kamet','Ezan','Hutbe'], a:'Ezan vakti duyurur; kamet namazın hemen başlayacağını haber verir.' } },
    { k:'teyemmum', zorluk:2, bilgi:'Su bulunmadığında ya da kullanılamadığında temiz toprakla teyemmüm edilir.', soru:{ s:'Teyemmüm ne zaman yapılır?', o:['Su bulunmadığında ya da kullanılamadığında','Her namazdan önce','Yalnızca bayramlarda','Abdest aldıktan sonra'], a:'Teyemmüm, su yoksa ya da kullanılamıyorsa yapılır.' } },
    { k:'rekat', zorluk:2, bilgi:'Rekât; kıyam, kıraat, rükû ve iki secdeden oluşur. Sabahın farzı 2 rekâttır.', soru:{ s:'Bir rekâtta kaç secde vardır?', o:['İki','Bir','Dört','Üç'], a:'Her rekâtta iki secde vardır.' } },
    { k:'kade', zorluk:2, bilgi:'Namazın sonunda oturulur ve Tahiyyat duası okunur. Tahiyyat kelime-i şehadetle biter.', soru:{ s:'Son oturuşta hangi dua okunur?', o:['Tahiyyat duası','Sübhaneke','Kamet','Ezan'], a:'Son oturuşta Tahiyyat duası okunur.' } },
    { k:'cemaat', zorluk:2, bilgi:'Cemaatle kılınan namaz, tek başına kılınan namazdan 27 kat daha faziletlidir.', soru:{ s:'Cemaatle kılınan namaz kaç kat daha faziletlidir?', o:['27','5','10','2'], a:'Hz. Peygamber cemaatle kılınan namazın 27 kat daha faziletli olduğunu bildirmiştir.' } },
    { k:'hadesten', zorluk:3, bilgi:'Abdest ve gusül “hadesten taharet”tir. Beden, elbise ve yer temizliği “necasetten taharet”tir.', soru:{ s:'Elbisenin temiz olması hangi şarttır?', o:['Necasetten taharet','Hadesten taharet','Setriavret','Niyet'], a:'Beden, elbise ve yer temizliği necasetten tahârettir.' } },
    { k:'farz', zorluk:3, bilgi:'Cuma ve cenaze namazı farzdır. Vitir ve bayram namazları vaciptir.', soru:{ s:'Hangisi vacip bir namazdır?', o:['Vitir namazı','Cuma namazı','Cenaze namazı','Öğle namazının farzı'], a:'Vitir ve bayram namazları vacip; cuma ve cenaze namazı farzdır.' } },
    { k:'kulluk', zorluk:3, bilgi:'Namaz kulluk bilincini canlı tutar. Kur’an’a göre insanı kötülükten alıkoyar.', soru:{ s:'Kur’an’a göre namaz insanı nelerden alıkoyar?', o:['Hayâsızlıktan ve kötülükten','Çalışmaktan','Arkadaşlıktan','Spordan'], a:'“…namaz, hayâsızlıktan ve kötülükten alıkoyar…” (Ankebût, 45)' } }
  ],

  /* ─────────── 6) DOĞRU MU YANLIŞ MI? ─────────── */
  dy: [
    { i:'Namaz tekbirle başlar, selamla biter.', d:true, k:'namaz', a:'Namaz iftitah tekbiriyle başlar, selamla biter.', z:1 },
    { i:'Abdest alırken en son eller yıkanır.', d:false, k:'abdest', a:'Abdestte eller başta yıkanır; en son ayaklar topuklarla birlikte yıkanır.', z:1 },
    { i:'Kıble, Kâbe’nin bulunduğu yöndür.', d:true, k:'kible', a:'Namazda yöneldiğimiz Kâbe yönüne kıble denir.', z:1 },
    { i:'Ezan, namazın bittiğini haber verir.', d:false, k:'ezan', a:'Ezan namazın bittiğini değil, namaz vaktinin girdiğini duyurur.', z:1 },
    { i:'Namaz günde beş vakit kılınır.', d:true, k:'vakit', a:'Sabah, öğle, ikindi, akşam ve yatsı olmak üzere beş vakittir.', z:1 },
    { i:'Secdede ayakta dimdik durulur.', d:false, k:'secde', a:'Ayakta durmak kıyamdır. Secdede alın, burun ve avuçlar yere konur.', z:1 },
    { i:'Akşam namazı güneş doğmadan önce kılınır.', d:false, k:'aksam', a:'Güneş doğmadan önce sabah namazı kılınır; akşam namazı güneş battıktan hemen sonra kılınır.', z:1 },
    { i:'Niyet, hangi namazı kılacağını kalben bilmek ve istemektir.', d:true, k:'niyet', a:'Niyet kalpte yapılan bir karardır.', z:1 },
    { i:'Su varken ve kullanılabilirken teyemmüm edilir.', d:false, k:'teyemmum', a:'Teyemmüm yalnızca su bulunmadığında ya da kullanılamadığında yapılır; su varsa abdest alınır.', z:2 },
    { i:'Her rekâtta iki secde vardır.', d:true, k:'rekat', a:'Rekât; kıyam, kıraat, rükû ve iki secdeden oluşur.', z:2 },
    { i:'Kamet, vakit girer girmez herkese duyurmak için okunur.', d:false, k:'kamet', a:'Vakit girince okunan ezandır. Kamet, farz namazdan hemen önce cemaate okunur.', z:2 },
    { i:'Tahiyyat duası namazın oturuşunda okunur.', d:true, k:'tahiyyat', a:'Tahiyyat oturuşta okunur ve kelime-i şehadetle biter.', z:2 },
    { i:'Kıraat, namazda ayakta durmanın adıdır.', d:false, k:'kiraat', a:'Ayakta durmak kıyamdır; kıraat ayakta iken Kur’an okumaktır.', z:2 },
    { i:'Gusül, bütün bedenin yıkanmasıdır.', d:true, k:'gusul', a:'Gusülde vücutta kuru yer kalmayacak şekilde bütün beden yıkanır (boy abdesti).', z:2 },
    { i:'Rükûda alın yere konur.', d:false, k:'ruku', a:'Rükûda eller dizlere konup öne eğilinir; alın secdede yere konur.', z:2 },
    { i:'Cemaatle kılınan namaz, tek başına kılınandan 27 kat daha faziletlidir.', d:true, k:'cemaat', a:'Hz. Peygamber böyle bildirmiştir (Buhârî, Müslim).', z:2 },
    { i:'Abdest almak “necasetten taharet”tir.', d:false, k:'hadesten', a:'Abdest ve gusül hadesten taharettir. Necasetten taharet beden, elbise ve yer temizliğidir.', z:3 },
    { i:'Setriavret, namazda vücudun örtülmesi gereken yerlerini örtmektir.', d:true, k:'setriavret', a:'Setriavret namazın hazırlık şartlarındandır.', z:3 },
    { i:'Abdestte baş, kulaklar ve boyun yıkanır.', d:false, k:'mesh', a:'Baş, kulaklar ve boyun yıkanmaz; ıslak elle meshedilir.', z:3 },
    { i:'Cenaze namazında rükû ve secde yapılır.', d:false, k:'cenaze', a:'Cenaze namazı rükû ve secde yapılmadan, yalnızca ayakta durularak kılınır.', z:3 },
    { i:'Vitir namazı yatsı namazından sonra kılınan vacip bir namazdır.', d:true, k:'vitir', a:'Vitir, yatsıdan sonra kılınan vacip namazdır (ders kitabındaki anlatım).', z:3 },
    { i:'Vacip namazlar farz namazlar kadar kesin olarak emredilmiştir.', d:false, k:'vacip', a:'Vacip, farz kadar kesin değildir ama kılınması gerekir.', z:3 },
    { i:'Belirli vakitlerde kılınan namaz, zamanı planlamayı öğretir.', d:true, k:'duzen', a:'Namaz vakitleri günü düzenli kullanmayı öğretir.', z:3 },
    { i:'Namaz yalnızca bir zorunluluktur; insana hiçbir şey kazandırmaz.', d:false, k:'kulluk', a:'Namaz kulluk bilincini canlı tutar, kötülükten alıkoyar, düzen ve huzur kazandırır.', z:3 }
  ],

  /* ─────────── 7) HAZİNE AVI ─────────── */
  hazine: {
    asamalar: [
      { ad:'Namaz öncesi hazırlık', ikon:'🧰', ipucu:'İlk sandık, namazdan önce tamamlanması gereken şartların yanında saklı. Bu şartlardan biri olmadan namaz başlamaz.',
        soru:{ s:'Hangisi namazın hazırlık şartlarından biri DEĞİLDİR?', o:['Rükû','Vakit','Kıble','Niyet'], k:'hazirlik', a:'Rükû namazın içinde yapılan bir harekettir; vakit, kıble ve niyet hazırlık şartlarıdır.' },
        yazili:['rükû','ruku','rüku'] , yaziliSoru:'Namazın içinde yapılan, hazırlık şartı olmayan eğilme hareketinin adını yaz.' },
      { ad:'Abdest', ikon:'💧', ipucu:'İkinci sandık suyun yanında. Bu temizlik niyetle başlar, ayaklarla biter.',
        soru:{ s:'Abdestte baş, kulaklar ve boyun için ne yapılır?', o:['Islak elle meshedilir','Üç kez yıkanır','Hiçbir şey yapılmaz','Toprakla silinir'], k:'mesh', a:'Baş, kulaklar ve boyun ıslak elle meshedilir.' },
        yazili:['mesh','meshedilir','meshetmek'], yaziliSoru:'Abdestte ıslak eli başın üzerinde gezdirmeye ne denir? Yaz.' },
      { ad:'Kıble', ikon:'🧭', ipucu:'Üçüncü sandık, dünyanın her yerindeki Müslümanların döndüğü yönü gösteren pusulanın altında.',
        soru:{ s:'Kıble hangi yapının bulunduğu yöndür?', o:['Kâbe','Minber','Minare','Okul'], k:'kible', a:'Kıble, Kâbe’nin bulunduğu yöndür.' },
        yazili:['kâbe','kabe'], yaziliSoru:'Namazda yöneldiğimiz yönde bulunan yapının adını yaz.' },
      { ad:'Namazın kılınışı', ikon:'🧎', ipucu:'Dördüncü sandık, namazın tekbirle başlayıp selamla bittiği yerde. Arada kıyam, rükû ve secde var.',
        soru:{ s:'Sabah namazının farzı 2 rekâttır. Bu farzda toplam kaç secde yapılır?', o:['4','2','6','8'], k:'rekat', a:'Her rekâtta iki secde vardır: 2 × 2 = 4.' },
        yazili:['4','dört','dort'], yaziliSoru:'Sabah namazının 2 rekâtlık farzında toplam kaç secde yapılır? Sayıyla ya da yazıyla yaz.' },
      { ad:'Namazın kazandırdıkları', ikon:'🌿', ipucu:'Son sandık, namazın insanın hayatına kattıklarının içinde saklı.',
        soru:{ s:'Camide ırk, renk ve dil ayrımı olmadan yan yana durmak hangi duyguyu geliştirir?', o:['Kardeşlik','Kıskançlık','Yalnızlık','Acelecilik'], k:'kardeslik', a:'Camide yan yana durmak kardeşlik, yardımlaşma ve dayanışmayı geliştirir.' },
        yazili:['kardeşlik','kardeslik'], yaziliSoru:'Camide herkesin yan yana durması hangi bilinci geliştirir? Tek kelimeyle yaz.' }
    ],
    sonGorev:{ baslik:'Hazine: Düşünme görevi', metin:'Hazineyi buldun! Son görev: Yarın namaz vakitlerini düşünerek kendine bir günlük plan yap. Ödev, oyun, dinlenme ve aile zamanını hangi vakitler arasına yerleştirirdin? Planını yaz ya da arkadaşlarınla konuş.',
      sorular:['Planında hangi vakitleri kullandın?','Namaz vakitleri gününü düzenlemene nasıl yardım etti?'] }
  },

  /* ─────────── 8) İSTASYON ─────────── */
  istasyon: {
    adlar: ['Kavramları Tanı', 'Namaza Hazırlan', 'Namazın Kılınışını Öğren', 'Namazın Hayatımızdaki Yeri'],
    s1: { /* Kavramları Tanı: kartları çevir + mini test */
      kartlar:['abdest','kible','niyet','rekat','secde','ezan'],
      tanim:{ abdest:'Belirli organları yıkayarak yapılan dinî temizlik', kible:'Namazda yönelinen, Kâbe’nin bulunduğu yön', niyet:'Hangi namazı kılacağını kalben bilmek ve istemek', rekat:'Kıyam, kıraat, rükû ve iki secdeden oluşan bölüm', secde:'Alnı, burnu ve avuçları yere koyarak kapanmak', ezan:'Namaz vaktinin girdiğini duyuran çağrı' },
      test:[
        { s:'“Namazın kıyam, kıraat, rükû ve iki secdeden oluşan her bir bölümü” hangisidir?', o:['Rekât','Secde','Kıble','Ezan'], k:'rekat', a:'Bu tanım rekâtın tanımıdır.' },
        { s:'Hangisi kalpte yapılır?', o:['Niyet','Ezan','Abdest','Secde'], k:'niyet', a:'Niyet kalben yapılır.' },
        { s:'Namaz vaktinin girdiğini hangisi duyurur?', o:['Ezan','Kıble','Rekât','Niyet'], k:'ezan', a:'Ezan vaktin girdiğini duyurur.' }
      ] },
    s2: { /* Namaza Hazırlan: iki kutuya ayır */
      kutular:['Namazdan ÖNCE (hazırlık şartı)','Namazın İÇİNDE (kılınış)'],
      ogeler:[ ['Vaktin girmesi',0,'vakit'],['Abdest almak',0,'hadesten'],['Temiz elbise ve yer',0,'necasetten'],['Uygun kıyafetle örtünmek',0,'setriavret'],['Kıbleye yönelmek',0,'kible'],['Niyet etmek',0,'niyet'],
               ['İftitah tekbiri',1,'iftitah'],['Kıyam',1,'kiyam'],['Kıraat',1,'kiraat'],['Rükû',1,'ruku'],['Secde',1,'secde'],['Son oturuş',1,'kade'] ],
      test:[
        { s:'Ali namaz kılacağı odanın temiz olmasına dikkat etti. Hangi şartı yerine getirdi?', o:['Necasetten taharet','Setriavret','Kıraat','Kıyam'], k:'necasetten', a:'Yer temizliği necasetten tahârettir.' },
        { s:'Kampta su bulamayan Zeynep namaz için ne yapmalı?', o:['Teyemmüm etmeli','Namazı kılmamalı','Gusül almalı','Sadece niyet etmeli'], k:'teyemmum', a:'Su bulunmadığında temiz toprakla teyemmüm edilir.' }
      ] },
    s3: { /* Kılınışı Öğren: sıralama (veri: sira[1]) + mini test */
      siraId:'kilinis',
      test:[
        { s:'Namazda “Sübhâne Rabbiye’l-azîm” hangi harekette söylenir?', o:['Rükû','Secde','Kıyam','Selam'], k:'ruku', a:'Rükûda 3 kez “Sübhâne Rabbiye’l-azîm”, secdede 3 kez “Sübhâne Rabbiye’l-a’lâ” denir.' },
        { s:'Akşam namazının farzı kaç rekâttır?', o:['3','2','4','5'], k:'aksam', a:'Akşam namazının farzı 3 rekâttır.' }
      ] },
    s4: { /* Hayatımızdaki Yeri: senaryolar */
      senaryo:[
        { s:'Mert oyunun en heyecanlı yerinde ezanı duydu. Ne yapması en doğrudur?', o:['Oyununu uygun bir yerde bırakıp namaza hazırlanmak','Ezanı duymazdan gelip vakti geçirmek','Namazı hiç düşünmemek','Kardeşine kızmak'], k:'sorumluluk', a:'Namazı vaktinde kılmak sorumluluk bilincini geliştirir.' },
        { s:'Ayşe sınav öncesi çok heyecanlıydı; namaz kıldıktan sonra sakinleşti. Bu, namazın hangi kazanımıdır?', o:['Huzur','Düzen','Teyemmüm','Kamet'], k:'huzur', a:'Namaz kalbe huzur verir.' },
        { s:'Bayram namazında farklı ülkelerden insanlar yan yana saf tuttu. Bu durum neyi güçlendirir?', o:['Kardeşlik ve dayanışmayı','Ayrımcılığı','Yarışmayı','Kıskançlığı'], k:'kardeslik', a:'Camide herkesin yan yana durması kardeşlik bilincini geliştirir.' },
        { s:'Camiye giren Elif’in yapması gereken hangisidir?', o:['Ayakkabılarını yerine koyup sessiz ve saygılı olmak','Namaz kılanların önünden koşmak','Yüksek sesle konuşmak','Ayakkabıyla halıya basmak'], k:'camiadabi', a:'Cami adabı: temiz, düzenli, sessiz ve saygılı olmak.' }
      ],
      dusun:'Namaz senin hayatına en çok neyi katabilir? Bir cümleyle yaz.' }
  }
};
