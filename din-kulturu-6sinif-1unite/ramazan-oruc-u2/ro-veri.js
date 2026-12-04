/* ======================================================================
   RAMAZAN VE ORUÇ — 6. sınıf 2. ünite konu etkinlikleri: İÇERİK (2026-12-04)
   Bütün bilgiler ünite anlatımından (unite2-konuyu-ogren.html) alınmıştır.
   Motor: ../ortak/kesif-oyunlari.js · Doğru cevap her zaman o[0] (ekranda karışır).
====================================================================== */
window.RO_VERI = {

  foto: {
    gece:  { src:'../din-kulturu-slayt-gorseller/optimized/nightsky1_orta.jpg', alt:'Yıldızlı gece gökyüzü', kredi:'Andy from Pittsburgh — CC BY 2.0, Wikimedia Commons' },
    kuran: { src:'../din-kulturu-slayt-gorseller/optimized/quran1_orta.jpg', alt:'Kur’an-ı Kerim’den bir sayfa', kredi:'Kamu malı (Public domain), Wikimedia Commons' },
    salon: { src:'../din-kulturu-slayt-gorseller/optimized/mosquehall1_orta.jpg', alt:'Geniş bir caminin namaz salonu', kredi:'Paul Livingstone — CC BY 2.0, Wikimedia Commons' },
    su:    { src:'../din-kulturu-slayt-gorseller/optimized/water1_orta.jpg', alt:'Yaprak üstünde su damlası', kredi:'José Manuel Suárez — CC BY 2.0, Wikimedia Commons' }
  },

  kavram: {
    ibadet:'İbadet', oruc:'Oruç', ramazan:'Ramazan', kadir:'Kadir Gecesi', kuranayi:'Kur’an ayı', takva:'Takva',
    sahur:'Sahur', imsak:'İmsak', iftar:'İftar', teravih:'Teravih', mukabele:'Mukabele', fitre:'Fitre', zekat:'Zekât',
    imsakiye:'İmsakiye', niyet:'Niyet', sartlar:'Orucun farz olma şartları', mazeret:'Mazeretler', kaza:'Kaza orucu',
    kefaret:'Kefaret orucu', fidye:'Fidye', adak:'Adak (nezir) orucu', sunnetoruc:'Sünnet oruçlar', cesit:'Oruç çeşitleri',
    bozan:'Orucu bozan durumlar', bozmayan:'Orucu bozmayan durumlar', ahlak:'Oruç ve güzel ahlak', sabir:'Sabır',
    sukur:'Şükür', empati:'Empati', irade:'İrade', paylasma:'Paylaşma ve dayanışma', saglik:'Oruç ve sağlık',
    tovbe:'Tövbe', iftarduasi:'İftar duası', sahuradabi:'Sahur ve iftar adabı'
  },

  /* ─────────── RİSKLİ TUR (kolay z1 · orta z2 · zor z3) ─────────── */
  riskli: [
    { z:1, k:'oruc', s:'Allah’ın rızası için tan yerinin ağarmasından güneş batıncaya kadar yeme içmeden uzak durmaya ne denir?', o:['Oruç','Fitre','Mukabele','Teravih'], a:'Bu ibadetin adı oruçtur.' },
    { z:1, k:'ramazan', s:'Ramazan, hicri takvimin kaçıncı ayıdır?', o:['Dokuzuncu','Birinci','Üçüncü','On ikinci'], a:'Ramazan hicri takvimin dokuzuncu ayıdır.' },
    { z:1, k:'sahur', s:'Oruç tutmak için imsaktan önce yenilen yemeğe ne denir?', o:['Sahur','İftar','Fitre','Teravih'], a:'İmsaktan önce yenilen yemek sahurdur.' },
    { z:1, k:'imsak', s:'Oruca başlama vaktine ne denir?', o:['İmsak','İftar','Sahur','Kadir'], a:'İmsak, oruca başlama vaktidir.' },
    { z:1, k:'iftar', s:'Oruç tutan kişinin akşam ezanı vaktinde yiyip içmeye başlamasına ne denir?', o:['İftar','İmsak','Sahur','Mukabele'], a:'Bu, iftardır.' },
    { z:1, k:'kadir', s:'Kur’an’a göre “bin aydan daha hayırlı” olan gece hangisidir?', o:['Kadir Gecesi','Bayram gecesi','Yılbaşı gecesi','Cuma gecesi'], a:'Kadir Gecesi bin aydan daha hayırlıdır ve Ramazan ayındadır.' },
    { z:1, k:'teravih', s:'Ramazanda yatsı namazından sonra kılınan sünnet namaz hangisidir?', o:['Teravih','Bayram namazı','Cenaze namazı','Cuma namazı'], a:'Teravih, ramazanda yatsıdan sonra kılınır (genellikle 20 rekât).' },
    { z:1, k:'fitre', s:'Ramazan ayında verilmesi vacip olan sadakaya ne denir?', o:['Fitre','Fidye','Kefaret','İmsakiye'], a:'Ramazanda verilmesi vacip olan sadaka fitredir.' },
    { z:2, k:'mukabele', s:'Bir kişinin Kur’an okuması, diğerlerinin onu takip etmesine ne denir?', o:['Mukabele','Teravih','İmsakiye','Fitre'], a:'Bu okuma biçimine mukabele denir.' },
    { z:2, k:'imsakiye', s:'Oruca başlama, iftar ve namaz vakitlerini gösteren çizelgeye ne denir?', o:['İmsakiye','Takvim yaprağı','Mukabele','Hutbe'], a:'Bu çizelgenin adı imsakiyedir.' },
    { z:2, k:'bozmayan', s:'Ali oruçlu olduğunu unutup su içti. Orucu ne olur?', o:['Bozulmaz, orucuna devam eder','Bozulur, kefaret gerekir','Bozulur, fidye verir','Bozulur, ertesi gün iki gün tutar'], a:'Unutarak yiyip içmek orucu bozmaz.' },
    { z:2, k:'bozan', s:'Hangisi orucu bozar?', o:['Bilerek yiyip içmek','Banyo yapmak','Ağzı çalkalamak','Koku sürmek'], a:'Bilerek yiyip içmek orucu bozar; diğerleri bozmaz.' },
    { z:2, k:'kuranayi', s:'Ramazana neden “Kur’an ayı” da denir?', o:['Kur’an bu ayda indirilmeye başlandığı ve bu ayda daha çok okunduğu için','Kur’an yalnızca bu ayda okunabildiği için','Bu ayda Kur’an kursları açıldığı için','Kur’an’ın son ayeti bu ayda indiği için'], a:'Kur’an Kadir Gecesi indirilmeye başlamıştır; Hz. Peygamber ramazanda Kur’an’ı daha çok okumuştur.' },
    { z:2, k:'mazeret', s:'Hangisi oruç tutmaya geçici olarak engel olan bir mazerettir?', o:['Yolcu olmak','Ders çalışmak','Spor yapmak','Misafir ağırlamak'], a:'Yolculuk ve hastalık geçici mazeretlerdendir; tutulamayan oruç sonra kaza edilir.' },
    { z:2, k:'sabir', s:'Hz. Peygamber oruç için ne buyurmuştur?', o:['Oruç sabrın yarısıdır.','Oruç sadece açlıktır.','Oruç yalnızca yaşlılar içindir.','Oruç namazdan önce gelir.'], a:'“Oruç sabrın yarısıdır.”' },
    { z:2, k:'sahuradabi', s:'Hz. Peygamber iftarı nasıl açmayı tavsiye etmiştir?', o:['Vaktinde, hurma veya suyla','Vakitten önce, tatlıyla','Vakit geçtikten çok sonra','Yalnızca kalabalık sofrada'], a:'İftarı vaktinde, hurma veya suyla açmak tavsiye edilmiştir.' },
    { z:3, k:'kaza', s:'Hastalığı yüzünden ramazanda üç gün oruç tutamayan kişi ne yapar?', o:['İyileşince o günlerin orucunu kaza eder','Kefaret orucu tutar','Hiçbir şey yapmaz','Fitreyi iki kat verir'], a:'Hastalık veya yolculukla tutulamayan oruç sonra kaza edilir.' },
    { z:3, k:'kefaret', s:'Ramazan orucunu mazeretsiz bozan kişinin tutması gereken oruç hangisidir?', o:['Kefaret orucu','Kaza orucu','Sünnet oruç','Adak orucu'], a:'Mazeretsiz bozulan oruç için kefaret orucu tutulur.' },
    { z:3, k:'fidye', s:'İyileşme ümidi olmayan bir hasta oruç tutamıyorsa ne yapar?', o:['Fidye verir','Kefaret orucu tutar','Teravih kılar','Mukabele okur'], a:'İyileşemeyecek hastalar için fidye verilir.' },
    { z:3, k:'adak', s:'Vacip oruç hangisidir?', o:['Adak (nezir) orucu','Ramazan orucu','Şevval orucu','Muharrem orucu'], a:'Adak orucu vaciptir; ramazan orucu farz, şevval ve muharrem oruçları sünnettir.' },
    { z:3, k:'zekat', s:'Fitreyi zekâttan ayıran özellik hangisidir?', o:['Fitrede malın üzerinden bir yıl geçmesi şartı aranmaz','Fitre yalnızca zenginlere verilir','Fitre her ay verilir','Fitre ile zekât aynı ibadettir'], a:'Zekâtta malın üzerinden bir yıl geçmesi gerekir; fitrede bu şart aranmaz.' },
    { z:3, k:'bozan', s:'Hangisi orucu bozan durumlardandır?', o:['Güneşin battığını zannederek iftar etmek','Unutarak bir şey yemek','Banyo yapmak','Koku sürmek'], a:'Güneşin battığını zannederek erken iftar etmek orucu bozar.' },
    { z:3, k:'takva', s:'Bakara suresi 183. ayete göre orucun amacı nedir?', o:['İnsanı kötülüklerden sakınma bilincine (takvaya) ulaştırmak','Sadece kilo vermek','Yalnızca aç kalmak','İnsanları yarıştırmak'], a:'Ayet, orucun amacının takva olduğunu hatırlatır.' },
    { z:3, k:'sartlar', s:'Hangisi orucun farz olma şartlarından biri DEĞİLDİR?', o:['Zengin olmak','Müslüman olmak','Ergenlik çağına ulaşmak','Akıl sağlığının yerinde olması'], a:'Şartlar: Müslüman olmak, akıllı olmak, ergenlik çağına ulaşmak ve bedence oruca elverişli olmak.' }
  ],

  /* ─────────── KART SIRASI ─────────── */
  sira: [
    { id:'gun', baslik:'Bir oruç günü', ikon:'🌙', foto:'gece',
      kartlar:['Akşamdan imsakiyeye bakıp vakitleri öğrenmek','Sahura kalkıp yemek','İmsak vakti: yeme içmeyi bırakmak','Gün boyu yeme-içmeden ve kötü sözden uzak durmak','Akşam ezanıyla iftar etmek','Yatsıdan sonra teravih namazı kılmak'],
      neden:{ s:'Bu sırada sahur neden imsaktan önce gelir?', o:['Sahur, oruca başlamadan önce yenen yemektir; imsakla oruç başlar','Sahur iftarın başka bir adıdır','İmsak geçtikten sonra da yemek yenebilir','Sahurun vakti yoktur'], k:'sahur', a:'Sahur imsaktan önce yenir; imsak, oruca başlama vaktidir.' } },
    { id:'dua', baslik:'İftar duasının sırası', ikon:'🤲',
      not:'İftar duasının bölümlerini anlamlarıyla birlikte sırala.',
      kartlar:['Allâhümme leke sumtü — Allah’ım! Senin rızan için oruç tuttum,','ve bike âmentü — sana inandım,','ve aleyke tevekkeltü — sana güvendim,','ve alâ rızkıke eftartü — senin rızkınla orucumu açtım.'],
      neden:{ s:'İftar duası neden “orucumu açtım” sözüyle biter?', o:['Dua oruç açılırken okunur; orucun Allah’ın verdiği rızıkla açıldığı dile getirilir','Dua sahurda okunduğu için','Dua oruca başlarken okunduğu için','Sıranın bir önemi olmadığı için'], k:'iftarduasi', a:'İftar duası oruç açılırken okunur; inanç, güven ve şükür dile getirilir.' } }
  ],

  /* ─────────── TAKIM YAPBOZU ─────────── */
  yapboz: [
    { k:'oruc', ad:'Oruç', aciklama:'Tan yerinin ağarmasından güneş batıncaya kadar yeme içmeden uzak durmak', simge:'🍽️', zorluk:1 },
    { k:'ramazan', ad:'Ramazan', aciklama:'Hicri takvimin dokuzuncu ayı; oruç bu ayda farzdır', svg:'hilal', zorluk:1 },
    { k:'kadir', ad:'Kadir Gecesi', aciklama:'Kur’an’ın indirilmeye başlandığı, bin aydan hayırlı gece', foto:'gece', zorluk:1 },
    { k:'sahur', ad:'Sahur', aciklama:'İmsaktan önce yenilen yemek', simge:'🥣', zorluk:1 },
    { k:'imsak', ad:'İmsak', aciklama:'Oruca başlama vakti', svg:'saat', zorluk:1 },
    { k:'iftar', ad:'İftar', aciklama:'Akşam ezanı vaktinde orucu açmak', svg:'sofra', zorluk:1 },
    { k:'teravih', ad:'Teravih', aciklama:'Ramazanda yatsıdan sonra kılınan sünnet namaz', foto:'salon', zorluk:2 },
    { k:'mukabele', ad:'Mukabele', aciklama:'Bir kişinin Kur’an okuması, diğerlerinin takip etmesi', foto:'kuran', zorluk:2 },
    { k:'fitre', ad:'Fitre', aciklama:'Ramazanda verilmesi vacip olan sadaka', simge:'🤝', zorluk:2 },
    { k:'imsakiye', ad:'İmsakiye', aciklama:'Oruca başlama, iftar ve namaz vakitlerini gösteren çizelge', svg:'cizelge', zorluk:2 },
    { k:'niyet', ad:'Niyet', aciklama:'Oruca başlamadan önce kalben karar vermek', simge:'💭', zorluk:2 },
    { k:'sabir', ad:'Sabır', aciklama:'Zorluğa dayanmak; oruç onun yarısıdır', simge:'⏳', zorluk:2 },
    { k:'sukur', ad:'Şükür', aciklama:'Nimetin değerini bilmek', simge:'🙏', zorluk:2 },
    { k:'kaza', ad:'Kaza orucu', aciklama:'Hastalık ya da yolculukla tutulamayan orucu sonra tutmak', simge:'📅', zorluk:3 },
    { k:'kefaret', ad:'Kefaret orucu', aciklama:'Mazeretsiz bozulan ramazan orucu için tutulan oruç', simge:'⚖️', zorluk:3 },
    { k:'fidye', ad:'Fidye', aciklama:'İyileşemeyecek hastaların oruç yerine verdiği bedel', simge:'💊', zorluk:3 },
    { k:'takva', ad:'Takva', aciklama:'Kötülüklerden sakınma bilinci; orucun amacı', simge:'🛡️', zorluk:3 },
    { k:'adak', ad:'Adak orucu', aciklama:'Kişinin adadığı için tutması vacip olan oruç', simge:'📝', zorluk:3 }
  ],

  /* ─────────── GİZLİ GÖREV ─────────── */
  gizli: [
    { k:'sahur', ad:'Sahur', zorluk:1, ipucu:'Sabah erken saatte yenen yemekten söz et.', ornek:'“Annem bizi imsaktan önce sahura kaldırdı.”',
      kontrol:{ s:'“Sahur” hangi cümlede doğru kullanılmıştır?', o:['İmsaktan önce kalkıp sahur yaptık.','Akşam ezanı okununca sahur yaptık.','Sahurda teravih kıldık.','Sahur, ramazanda verilen sadakadır.'], a:'Sahur, imsaktan önce yenilen yemektir.' } },
    { k:'iftar', ad:'İftar', zorluk:1, ipucu:'Akşam sofrasından söz et.', ornek:'“Ezan okununca hurmayla iftar ettik.”',
      kontrol:{ s:'“İftar” hangi cümlede doğru kullanılmıştır?', o:['Akşam ezanı okununca iftar ettik.','İmsak vaktinde iftar ettik.','İftar, oruca başlama vaktidir.','Öğle ezanıyla iftar açılır.'], a:'İftar, akşam ezanı vaktinde orucu açmaktır.' } },
    { k:'imsak', ad:'İmsak', zorluk:1, ipucu:'Orucun başladığı andan söz et.', ornek:'“İmsak vakti gelince su içmeyi bıraktım.”',
      kontrol:{ s:'“İmsak” hangi cümlede doğru kullanılmıştır?', o:['İmsak vakti girince yeme içmeyi bıraktık.','İmsakta orucumu açtım.','İmsak, ramazanda verilen sadakadır.','İmsakta teravih kılınır.'], a:'İmsak, oruca başlama vaktidir.' } },
    { k:'ramazan', ad:'Ramazan', zorluk:1, ipucu:'Oruç tutulan aydan söz et.', ornek:'“Ramazan gelince evimizde iftar sofraları kuruldu.”',
      kontrol:{ s:'“Ramazan” hangi cümlede doğru kullanılmıştır?', o:['Ramazan ayında oruç tutmak farzdır.','Ramazan, yatsıdan sonra kılınan namazdır.','Ramazan, oruca başlama vaktidir.','Ramazan hicri takvimin ilk ayıdır.'], a:'Ramazan hicri takvimin dokuzuncu ayıdır; oruç bu ayda farzdır.' } },
    { k:'kadir', ad:'Kadir Gecesi', zorluk:1, ipucu:'Ramazandaki çok değerli bir geceden söz et.', ornek:'“Kadir Gecesi ailece dua edip Kur’an okuduk.”',
      kontrol:{ s:'“Kadir Gecesi” hangi cümlede doğru kullanılmıştır?', o:['Kur’an’ın indirilmeye başlandığı Kadir Gecesi’ni ibadetle geçirdik.','Kadir Gecesi, ramazandan sonraki aydadır.','Kadir Gecesi sahur yemeğinin adıdır.','Kadir Gecesi her hafta tekrar eder.'], a:'Kadir Gecesi Ramazan ayındadır ve bin aydan hayırlıdır.' } },
    { k:'teravih', ad:'Teravih', zorluk:2, ipucu:'Ramazan akşamlarında camide yapılan bir ibadetten söz et.', ornek:'“Yatsıdan sonra babamla teravihe gittik.”',
      kontrol:{ s:'“Teravih” hangi cümlede doğru kullanılmıştır?', o:['Ramazanda yatsıdan sonra teravih namazı kıldık.','Sahurdan önce teravih yedik.','Teravih, ramazanda verilen sadakadır.','Teravih sabah namazından önce kılınır.'], a:'Teravih, ramazanda yatsıdan sonra kılınan sünnet namazdır.' } },
    { k:'fitre', ad:'Fitre', zorluk:2, ipucu:'Ramazanda ihtiyaç sahiplerine yapılan bir yardımdan söz et.', ornek:'“Bayram gelmeden fitremizi ihtiyaç sahibi bir aileye verdik.”',
      kontrol:{ s:'“Fitre” hangi cümlede doğru kullanılmıştır?', o:['Ramazanda fitremizi ihtiyaç sahibine verdik.','Fitre, oruca başlama vaktidir.','Fitreyi yatsıdan sonra kıldık.','Fitre, Kur’an’ı karşılıklı okumaktır.'], a:'Fitre, ramazanda verilmesi vacip olan sadakadır.' } },
    { k:'mukabele', ad:'Mukabele', zorluk:2, ipucu:'Camide Kur’an dinlemekten söz et.', ornek:'“Camide hoca okurken biz de mukabeleyi takip ettik.”',
      kontrol:{ s:'“Mukabele” hangi cümlede doğru kullanılmıştır?', o:['Biri Kur’an okurken diğerleri takip ederek mukabele yaptık.','Mukabeleyi sahurda yedik.','Mukabele, iftar vaktidir.','Mukabele, ramazanda verilen sadakadır.'], a:'Mukabele, bir kişinin Kur’an okuması, diğerlerinin takip etmesidir.' } },
    { k:'imsakiye', ad:'İmsakiye', zorluk:2, ipucu:'Vakitlere nereden baktığını anlat.', ornek:'“Buzdolabının üstündeki imsakiyeden iftar saatine baktık.”',
      kontrol:{ s:'“İmsakiye” hangi cümlede doğru kullanılmıştır?', o:['İftar vaktini öğrenmek için imsakiyeye baktık.','İmsakiyeyi sahurda içtik.','İmsakiye, Kadir Gecesi’nin diğer adıdır.','İmsakiye kılınan bir namazdır.'], a:'İmsakiye, oruç ve namaz vakitlerini gösteren çizelgedir.' } },
    { k:'sabir', ad:'Sabır', zorluk:2, ipucu:'Oruçluyken zorlandığın bir anı anlat.', ornek:'“Çok acıkmıştım ama sabredip iftarı bekledim.”',
      kontrol:{ s:'Hangi cümle orucun kazandırdığı “sabır”ı anlatır?', o:['Oruçluyken kardeşime kızmadım, sakin kalmaya çalıştım.','Acıkınca hemen gizlice yemek yedim.','Sabır, ramazanda verilen sadakadır.','Sabır, iftar çizelgesidir.'], a:'Hz. Peygamber “Oruç sabrın yarısıdır.” buyurmuştur.' } },
    { k:'kaza', ad:'Kaza orucu', zorluk:3, ipucu:'Hastalık yüzünden tutulamayan oruçlardan söz et.', ornek:'“Dedem hastalandığı günlerin orucunu iyileşince kaza etti.”',
      kontrol:{ s:'“Kaza orucu” hangi cümlede doğru kullanılmıştır?', o:['Yolculuk yüzünden tutamadığı orucu sonra kaza etti.','Unutarak su içince kaza orucu bozuldu.','Kaza orucu bayram namazıdır.','Kaza orucu sahur yemeğidir.'], a:'Hastalık veya yolculukla tutulamayan oruç sonra kaza edilir.' } },
    { k:'empati', ad:'Empati', zorluk:3, ipucu:'Oruç tutarken ihtiyaç sahiplerini düşündüğün bir anı anlat.', ornek:'“Acıkınca, her gün aç kalan çocukların neler hissettiğini düşündüm.”',
      kontrol:{ s:'Hangi cümle orucun kazandırdığı empatiyi anlatır?', o:['Oruçluyken açların hâlini daha iyi anladım.','Oruçluyken kimseyi düşünmedim.','Empati, oruca başlama vaktidir.','Empati, iftar duasının adıdır.'], a:'Bir gün aç kalan, her gün aç kalanın ne hissettiğini daha iyi anlar.' } },
    { k:'paylasma', ad:'Paylaşma', zorluk:3, ipucu:'Ramazanda komşularla yaşadığın bir anıyı anlat.', ornek:'“İftar sofrasına yalnız yaşayan komşumuzu da çağırdık.”',
      kontrol:{ s:'Hangi cümle Ramazan’ın paylaşma yönünü anlatır?', o:['İftar yemeğimizi komşumuzla paylaştık.','İftarı herkesten gizli yaptık.','Paylaşma, oruca başlama vaktidir.','Paylaşma, teravihin başka adıdır.'], a:'İftar sofrasını paylaşmak, orucun dayanışma boyutunun örneğidir.' } },
    { k:'sukur', ad:'Şükür', zorluk:3, ipucu:'İftarda hissettiğin duygudan söz et.', ornek:'“İlk yudum suyu içerken bu nimet için Allah’a şükrettim.”',
      kontrol:{ s:'Hangi cümle “şükür”ü anlatır?', o:['İftarda nimetlerin değerini anlayıp Allah’a teşekkür ettim.','Yemeği beğenmeyip söylendim.','Şükür, imsak vaktidir.','Şükür, fitrenin diğer adıdır.'], a:'Şükür, nimetin değerini bilmektir; iftar duasında da dile getirilir.' } }
  ],

  /* ─────────── KOŞARAK YAZ ─────────── */
  kosarak: [
    { k:'oruc', zorluk:1, bilgi:'Oruç imsakla başlar, iftarla biter. Ramazan ayında oruç tutmak farzdır.', soru:{ s:'Oruç ne ile başlar, ne ile biter?', o:['İmsakla başlar, iftarla biter','İftarla başlar, imsakla biter','Sahurla başlar, teravihle biter'], a:'Oruç imsakla başlar, iftarla biter.' } },
    { k:'ramazan', zorluk:1, bilgi:'Ramazan hicri takvimin 9. ayıdır. Kur’an bu ayda indirilmeye başlanmıştır.', soru:{ s:'Ramazan hicri takvimin kaçıncı ayıdır?', o:['9.','1.','12.'], a:'Ramazan hicri takvimin 9. ayıdır.' } },
    { k:'sahur', zorluk:1, bilgi:'Sahur, imsaktan önce yenen yemektir. İmsake yakın kalkmak tavsiye edilir.', soru:{ s:'Sahur ne zaman yapılır?', o:['İmsaktan önce','İftardan sonra','Öğle vakti'], a:'Sahur imsaktan önce yapılır.' } },
    { k:'kadir', zorluk:1, bilgi:'Kadir Gecesi Ramazan ayındadır. Bin aydan daha hayırlıdır.', soru:{ s:'Kadir Gecesi hangi aydadır?', o:['Ramazan','Şevval','Muharrem'], a:'Kadir Gecesi Ramazan ayındadır.' } },
    { k:'bozmayan', zorluk:2, bilgi:'Unutarak yiyip içmek, banyo yapmak, koku sürmek ve ağız çalkalamak orucu bozmaz.', soru:{ s:'Hangisi orucu bozmaz?', o:['Banyo yapmak','Bilerek su içmek','İsteyerek kusmak','Yağmur yutmak'], a:'Banyo yapmak orucu bozmaz.' } },
    { k:'teravih', zorluk:2, bilgi:'Teravih, ramazanda yatsıdan sonra kılınan sünnet namazdır; genellikle 20 rekâttır.', soru:{ s:'Teravih ne zaman kılınır?', o:['Ramazanda yatsıdan sonra','Sabahtan önce','İkindiden sonra','Bayram sabahı'], a:'Teravih yatsıdan sonra kılınır.' } },
    { k:'fitre', zorluk:2, bilgi:'Fitre ramazanda verilmesi vacip olan sadakadır. Malın üzerinden bir yıl geçmesi gerekmez.', soru:{ s:'Fitre için hangisi doğrudur?', o:['Ramazanda verilmesi vacip olan sadakadır','Her ay verilir','Yalnızca zekâtla aynı gün verilir','Bir namaz türüdür'], a:'Fitre ramazanda verilmesi vacip olan sadakadır.' } },
    { k:'sabir', zorluk:2, bilgi:'Hz. Peygamber “Oruç sabrın yarısıdır.” buyurmuştur. Oruç iradeyi güçlendirir.', soru:{ s:'Peygamberimize göre oruç neyin yarısıdır?', o:['Sabrın','İmanın','Bayramın','Namazın'], a:'“Oruç sabrın yarısıdır.”' } },
    { k:'kaza', zorluk:3, bilgi:'Hastalık ya da yolculukla tutulamayan oruç sonra kaza edilir. Mazeretsiz bozulursa kefaret gerekir.', soru:{ s:'Mazeretsiz bozulan ramazan orucu için ne gerekir?', o:['Kefaret orucu','Kaza orucu','Fidye','Sünnet oruç'], a:'Mazeretsiz bozulan oruç için kefaret orucu tutulur.' } },
    { k:'cesit', zorluk:3, bilgi:'Ramazan orucu farz, adak orucu vacip; Muharrem ve şevval oruçları sünnettir.', soru:{ s:'Şevval orucu hangi çeşit oruçtur?', o:['Sünnet','Farz','Vacip','Kefaret'], a:'Muharrem ve şevval oruçları sünnet oruçlardır.' } },
    { k:'ahlak', zorluk:3, bilgi:'Yalandan ve kötü sözden kaçınmayanın orucu sadece açlık-susuzluktan ibaret kalır.', soru:{ s:'Bu bilgi bize ne anlatır?', o:['Oruç davranışları da kapsayan bütünsel bir ibadettir','Oruçta yalnız yemek önemlidir','Oruçluyken kötü söz serbesttir','Oruç sadece bedeni etkiler'], a:'Oruç yalnızca aç kalmak değildir; güzel ahlakı da kapsar.' } },
    { k:'iftarduasi', zorluk:3, bilgi:'İftar duasında Allah’a inanç, güven ve bağlılık dile getirilir; nimete şükredilir.', soru:{ s:'İftar duası ne zaman okunur?', o:['Oruç açılırken','Sahurda','İmsak vaktinde','Teravihten önce'], a:'Oruç açılırken dua etmek sünnettir.' } }
  ],

  /* ─────────── DOĞRU MU YANLIŞ MI? ─────────── */
  dy: [
    { z:1, d:true, k:'oruc', i:'Oruç imsakla başlar, iftarla biter.', a:'Oruç imsak vaktinde başlar, akşam ezanıyla iftar edilerek tamamlanır.' },
    { z:1, d:false, k:'ramazan', i:'Ramazan hicri takvimin ilk ayıdır.', a:'Ramazan hicri takvimin dokuzuncu ayıdır.' },
    { z:1, d:true, k:'kadir', i:'Kadir Gecesi Ramazan ayındadır.', a:'Kur’an’ın indirilmeye başlandığı Kadir Gecesi Ramazan ayındadır.' },
    { z:1, d:false, k:'sahur', i:'Sahur, akşam ezanıyla yenen yemektir.', a:'Akşam ezanıyla oruç açılır; buna iftar denir. Sahur imsaktan önce yenir.' },
    { z:1, d:true, k:'fitre', i:'Fitre Ramazan ayında verilen bir sadakadır.', a:'Fitre, ramazanda verilmesi vacip olan sadakadır.' },
    { z:1, d:false, k:'ahlak', i:'Oruç yalnızca aç kalmaktan ibarettir.', a:'Oruçlu, yalandan ve kötü söz/davranıştan da kaçınır; oruç bütünsel bir ibadettir.' },
    { z:1, d:true, k:'teravih', i:'Teravih ramazanda yatsıdan sonra kılınır.', a:'Teravih, ramazanda yatsıdan sonra kılınan sünnet namazdır.' },
    { z:1, d:false, k:'imsak', i:'İmsak, orucun açılma vaktidir.', a:'İmsak oruca başlama vaktidir; oruç iftarda açılır.' },
    { z:2, d:false, k:'bozmayan', i:'Unutarak bir şey yemek orucu bozar.', a:'Unutarak yiyip içmek orucu bozmaz; kişi hatırlayınca orucuna devam eder.' },
    { z:2, d:true, k:'bozan', i:'İsteyerek kusmak orucu bozar.', a:'İsteyerek kusmak orucu bozan durumlardandır.' },
    { z:2, d:false, k:'bozmayan', i:'Banyo yapmak orucu bozar.', a:'Banyo yapmak, koku sürmek ve ağız çalkalamak orucu bozmaz.' },
    { z:2, d:true, k:'mukabele', i:'Mukabelede bir kişi Kur’an okur, diğerleri takip eder.', a:'Mukabelenin tanımı budur.' },
    { z:2, d:true, k:'imsakiye', i:'İmsakiye, oruç ve namaz vakitlerini gösteren çizelgedir.', a:'İmsakiye; imsak, iftar ve namaz vakitlerini gösterir.' },
    { z:2, d:false, k:'niyet', i:'Oruç için niyet etmeye gerek yoktur.', a:'Oruca başlamadan önce niyet etmek gerekir.' },
    { z:2, d:true, k:'sabir', i:'Hz. Peygamber “Oruç sabrın yarısıdır.” buyurmuştur.', a:'Oruç sabrı ve iradeyi güçlendirir.' },
    { z:2, d:false, k:'sahuradabi', i:'İftarı vakti geçtikten çok sonra açmak tavsiye edilir.', a:'Hz. Peygamber iftarı vaktinde, hurma veya suyla açmayı tavsiye etmiştir.' },
    { z:3, d:false, k:'kaza', i:'Yolculuk yüzünden tutulamayan oruç için kefaret orucu tutulur.', a:'Mazeretle tutulamayan oruç kaza edilir; kefaret, mazeretsiz bozulan oruç içindir.' },
    { z:3, d:true, k:'fidye', i:'İyileşme ümidi olmayan hastalar için fidye verilir.', a:'İyileşemeyecek hastalar oruç yerine fidye verir.' },
    { z:3, d:false, k:'zekat', i:'Fitre vermek için malın üzerinden bir yıl geçmesi gerekir.', a:'Bir yıl şartı zekâtta aranır; fitrede aranmaz.' },
    { z:3, d:true, k:'adak', i:'Adak (nezir) orucu vacip bir oruçtur.', a:'Adak orucu vaciptir.' },
    { z:3, d:false, k:'cesit', i:'Şevval ayında tutulan oruç farzdır.', a:'Şevval ve Muharrem (9-10-11) oruçları sünnettir; ramazan orucu farzdır.' },
    { z:3, d:true, k:'bozan', i:'Güneşin battığını zannederek erken iftar etmek orucu bozar.', a:'Bu durum orucu bozanlar arasında sayılmıştır.' },
    { z:3, d:false, k:'sartlar', i:'Ergenlik çağına gelmemiş bir çocuğa oruç farzdır.', a:'Orucun farz olması için ergenlik çağına ulaşmış olmak gerekir.' },
    { z:3, d:true, k:'saglik', i:'Oruç, hücrelerin yenilenmesine katkı sağlayarak sağlığa da faydalıdır.', a:'Konu anlatımında orucun sağlık faydası böyle açıklanır.' }
  ],

  /* ─────────── HAZİNE AVI ─────────── */
  hazine: {
    asamalar: [
      { ad:'Ramazan ayı', ikon:'🌙', ipucu:'İlk sandık, hicri takvimin dokuzuncu ayında saklı. Bu ayın en değerli gecesini bul.',
        soru:{ s:'Bin aydan daha hayırlı olan gece hangisidir?', o:['Kadir Gecesi','Bayram gecesi','Cuma gecesi','Ramazanın ilk gecesi'], k:'kadir', a:'Kadir Gecesi bin aydan daha hayırlıdır.' },
        yazili:['kadir','kadir gecesi'], yaziliSoru:'Kur’an’ın indirilmeye başlandığı, bin aydan hayırlı gecenin adını yaz.' },
      { ad:'Oruç vakitleri', ikon:'⏰', ipucu:'İkinci sandık, sabah karanlığında yemek yenen sofranın altında. O yemekten sonra oruç başlar.',
        soru:{ s:'Oruca başlama vaktine ne denir?', o:['İmsak','İftar','Sahur','Teravih'], k:'imsak', a:'İmsak, oruca başlama vaktidir.' },
        yazili:['imsak'], yaziliSoru:'Oruca başlama vaktinin adını yaz.' },
      { ad:'Bozan ve bozmayan', ikon:'💧', ipucu:'Üçüncü sandık, oruçlu olduğunu unutup su içen bir çocuğun yanında.',
        soru:{ s:'Unutarak su içen oruçlu ne yapar?', o:['Orucuna devam eder; orucu bozulmaz','Orucunu açar','Kefaret orucu tutar','Fidye verir'], k:'bozmayan', a:'Unutarak yiyip içmek orucu bozmaz.' },
        yazili:['bozmaz','bozulmaz','devam'], yaziliSoru:'Unutarak su içmek orucu bozar mı? Tek kelimeyle yaz (bozar / bozmaz).' },
      { ad:'Fitre ve paylaşma', ikon:'🤝', ipucu:'Dördüncü sandık, ramazanda ihtiyaç sahiplerine uzatılan elde.',
        soru:{ s:'Ramazan ayında verilmesi vacip olan sadaka hangisidir?', o:['Fitre','Fidye','Kefaret','Adak'], k:'fitre', a:'Ramazanda verilmesi vacip olan sadaka fitredir.' },
        yazili:['fitre'], yaziliSoru:'Ramazanda verilmesi vacip olan sadakanın adını yaz.' },
      { ad:'Orucun kazandırdıkları', ikon:'🌿', ipucu:'Son sandık, acıktığı hâlde kızmayan ve sakin kalan bir öğrencinin kalbinde.',
        soru:{ s:'Hz. Peygamber’e göre oruç neyin yarısıdır?', o:['Sabrın','Bayramın','Namazın','Sağlığın'], k:'sabir', a:'“Oruç sabrın yarısıdır.”' },
        yazili:['sabır','sabir','sabrın','sabrin'], yaziliSoru:'Peygamberimize göre oruç neyin yarısıdır? Tek kelimeyle yaz.' }
    ],
    sonGorev:{ baslik:'Hazine: Paylaşma görevi', metin:'Hazineyi buldun! Son görev: Bu hafta ailenle birlikte bir iftar sofrası ya da bir öğün yemek hazırladığını düşün. Bu sofrayı kimlerle paylaşırdın ve neden? Orucun sana öğrettiklerini de ekleyerek yaz.',
      sorular:['Sofrana kimleri davet ederdin?','Oruç sana hangi değeri (sabır, şükür, empati, paylaşma) öğretti?'] }
  },

  /* ─────────── İSTASYON ─────────── */
  istasyon: {
    adlar: ['Kavramları Tanı', 'Orucu Bozan mı, Bozmayan mı?', 'Bir Oruç Günü', 'Orucun Hayatımızdaki Yeri'],
    s1: {
      kartlar:['sahur','imsak','iftar','teravih','mukabele','fitre'],
      tanim:{ sahur:'İmsaktan önce yenilen yemek', imsak:'Oruca başlama vakti', iftar:'Akşam ezanı vaktinde orucu açmak', teravih:'Ramazanda yatsıdan sonra kılınan sünnet namaz', mukabele:'Bir kişinin Kur’an okuması, diğerlerinin takip etmesi', fitre:'Ramazanda verilmesi vacip olan sadaka' },
      test:[
        { s:'“Ramazanda yatsıdan sonra kılınan sünnet namaz” hangisidir?', o:['Teravih','Mukabele','Sahur','İmsak'], k:'teravih', a:'Bu tanım teravihin tanımıdır.' },
        { s:'Hangisi bir vakti bildirir?', o:['İmsak','Fitre','Mukabele','Teravih'], k:'imsak', a:'İmsak, oruca başlama vaktidir.' },
        { s:'Camide Kur’an’ı takip ederek dinlemeye ne denir?', o:['Mukabele','Fitre','Sahur','İftar'], k:'mukabele', a:'Mukabele, okunan Kur’an’ı takip etmektir.' }
      ] },
    s2: {
      kutular:['Orucu BOZAR','Orucu BOZMAZ'],
      ogeler:[ ['Bilerek yiyip içmek',0,'bozan'],['Güneş battı sanıp erken iftar etmek',0,'bozan'],['Yağmur ya da kar yutmak',0,'bozan'],['İsteyerek kusmak',0,'bozan'],
               ['Unutarak yiyip içmek',1,'bozmayan','Hatırlayınca orucuna devam eder.'],['Banyo yapmak',1,'bozmayan'],['Koku sürmek',1,'bozmayan'],['Ağzı çalkalamak',1,'bozmayan'] ],
      test:[
        { s:'Zeynep oruçluyken abdest alırken ağzını çalkaladı. Orucu ne olur?', o:['Bozulmaz','Bozulur, kaza eder','Bozulur, kefaret gerekir','Bozulur, fidye verir'], k:'bozmayan', a:'Ağız çalkalamak orucu bozmaz.' },
        { s:'Emir saatini yanlış okuyup güneş batmadan iftar etti. Orucu ne olur?', o:['Bozulur','Bozulmaz','Sünnet oruca dönüşür','Ertesi güne kalır'], k:'bozan', a:'Güneşin battığını zannederek iftar etmek orucu bozar.' }
      ] },
    s3: {
      siraId:'gun',
      test:[
        { s:'Oruç tutacak kişi oruca başlamadan önce ne yapmalıdır?', o:['Niyet etmeli','Teravih kılmalı','Fitre vermeli','İftar etmeli'], k:'niyet', a:'Oruca başlamadan önce niyet etmek gerekir.' },
        { s:'Hangisi Hz. Peygamber’in tavsiye ettiği bir davranıştır?', o:['Sahura imsake yakın bir saatte kalkmak','Sahuru gece yarısından önce bitirmek','İftarı geciktirmek','İftarı yalnız yapmak'], k:'sahuradabi', a:'Sahura imsake yakın kalkmak ve iftarı vaktinde açmak tavsiye edilmiştir.' }
      ] },
    s4: {
      senaryo:[
        { s:'Oruçlu olan Kerem’le arkadaşı tartışmaya başladı. Kerem ne yapmalı?', o:['Sakin kalıp kötü söz söylemekten kaçınmalı','Bağırıp kavga etmeli','Orucunu bozup tartışmalı','Arkadaşına küsmeli'], k:'ahlak', a:'Oruçlu, yalandan ve kötü söz/davranıştan kaçınmalıdır.' },
        { s:'Elif iftara yakın çok acıktı ve “Her gün aç kalanlar ne hissediyor?” diye düşündü. Bu hangi kazanımdır?', o:['Empati','İmsak','Mukabele','Kefaret'], k:'empati', a:'Oruç, açların hâlini anlamamıza yardım eder.' },
        { s:'Bir aile iftar sofrasına yalnız yaşayan komşusunu davet etti. Bu davranış neyi gösterir?', o:['Paylaşma ve dayanışmayı','Gösteriş yapmayı','Yarışmayı','İsrafı'], k:'paylasma', a:'İftar sofrasını paylaşmak, orucun dayanışma boyutunun somut örneğidir.' },
        { s:'Oruç tutan bir arkadaşının yanında yemek yemen gerekiyor. En uygun davranış hangisi?', o:['Ona saygı göstererek uygun bir yerde yemek','Yemeği ona göstererek yemek','Onunla alay etmek','Oruç tuttuğu için onu dışlamak'], k:'ahlak', a:'Oruç tutanlara saygı göstermek güzel ahlakın gereğidir.' }
      ],
      dusun:'Oruç senin hayatına en çok neyi katabilir? Bir cümleyle yaz.' }
  }
};
