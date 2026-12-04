/* ======================================================================
   5. SINIF · 2. ÜNİTE — KAVRAM OYUNLARI İÇERİĞİ (2026-12-04)
   Hafıza Kartları · Kavram Dedektifi · Kavramı Bul · Kavramları Grupla ·
   Eksik Kavramı Tamamla · Kavram Çarkı  (motor: ../ortak/kesif-oyunlari.js)
   Yalnızca ünite anlatımındaki (unite2-konuyu-ogren.html) bilgiler.
   Alanlar: k, ad, kat (kategori sırası), tanim, ipucu[3] (genelden özele,
   kavramın adını içermez), cumle ("___" boşluk), ornek (günlük hayat)
====================================================================== */
(window.NK_VERI = window.NK_VERI || {}).kavramOyun = {
  kategoriler: [
    { ad:'Namaza hazırlık', ikon:'🧺', renk:'#0369a1' },
    { ad:'Namazın kılınışı', ikon:'🧎', renk:'#7c3aed' },
    { ad:'Namaz çeşitleri', ikon:'📿', renk:'#b45309' },
    { ad:'Cami ve cemaat', ikon:'🕌', renk:'#0f766e' }
  ],
  liste: [
    /* Namaza hazırlık */
    { k:'abdest', ad:'Abdest', kat:0, tanim:'Belirli organları yıkayarak yapılan, niyetle başlayıp ayakların yıkanmasıyla biten dinî temizlik.',
      ipucu:['Namazdan önce yapılan bir temizliktir.','Eller, ağız, burun, yüz ve kollar yıkanır.','Baş, kulaklar ve boyun meshedilir; en son ayaklar yıkanır.'],
      cumle:'Namaza durmadan önce niyet ederek ___ aldım ve ellerimi, yüzümü, kollarımı yıkadım.', ornek:'Öğle namazından önce lavaboda sırasıyla yıkanmak.' },
    { k:'gusul', ad:'Gusül', kat:0, tanim:'Vücutta kuru yer kalmayacak şekilde bütün bedenin yıkanması (boy abdesti).',
      ipucu:['Bir dinî temizlik çeşididir.','Yalnızca bazı organlar değil, daha fazlası yıkanır.','Halk arasında “boy abdesti” de denir.'],
      cumle:'Vücutta kuru yer kalmayacak şekilde bütün bedeni yıkamaya ___ denir.', ornek:'Bütün bedeni, kuru yer kalmayacak biçimde yıkamak.' },
    { k:'teyemmum', ad:'Teyemmüm', kat:0, tanim:'Suyun bulunmadığı ya da kullanılamadığı durumlarda temiz toprakla alınan abdest.',
      ipucu:['Namaz için yapılan bir temizlik çeşididir.','Su ile ilgili bir sorun olduğunda başvurulur.','Temiz toprak kullanılır.'],
      cumle:'Kampta hiç su bulamayınca temiz toprakla ___ ettik.', ornek:'Su olmayan bir yerde temiz toprakla namaza hazırlanmak.' },
    { k:'niyet', ad:'Niyet', kat:0, tanim:'Hangi namazı kılacağını kalben bilmek ve istemek.',
      ipucu:['Kalpte yapılır, eller ya da ayaklarla değil.','Namaza başlamadan hemen önce yapılır.','“Bugünün öğle namazının farzını kılmaya” diye içinden geçirmek.'],
      cumle:'Seccadeye durunca hangi namazı kılacağıma kalbimden ___ ettim.', ornek:'Namaza durmadan “Akşam namazının farzını kılacağım” diye düşünmek.' },
    { k:'kible', ad:'Kıble', kat:0, tanim:'Namaz kılarken yöneldiğimiz, Kâbe’nin bulunduğu yön.',
      ipucu:['Bir yöndür.','Dünyanın her yerindeki Müslümanlar namazda bu yöne döner.','Mekke’deki Kâbe’nin bulunduğu yöndür.'],
      cumle:'Yeni taşındığımız evde namaz kılmak için pusulayla ___ yönünü bulduk.', ornek:'Otel odasında namaz için Kâbe yönünü öğrenmek.' },
    { k:'setriavret', ad:'Setriavret', kat:0, tanim:'Namazda vücudun örtülmesi gereken yerlerini örtmek.',
      ipucu:['Namazın hazırlık şartlarındandır.','Giyim ile ilgilidir.','Vücudun örtülmesi gereken yerlerini örtmektir.'],
      cumle:'Namaz için vücudu örten uygun kıyafet giymek ___ şartını yerine getirmektir.', ornek:'Namazdan önce uygun, örtülü kıyafetler giymek.' },
    /* Namazın kılınışı */
    { k:'iftitah', ad:'İftitah tekbiri', kat:1, tanim:'“Allahu ekber” diyerek namaza başlamak.',
      ipucu:['Namazın ilk sözüdür.','Eller kaldırılarak söylenir.','“Allahu ekber” denir.'],
      cumle:'Namaz, “Allahu ekber” denerek alınan ___ ile başlar.', ornek:'Ellerini kaldırıp “Allahu ekber” diyerek namaza başlamak.' },
    { k:'kiyam', ad:'Kıyam', kat:1, tanim:'Namazda ayakta durmak.',
      ipucu:['Namazın bir hareketidir.','Bu hareketteyken Kur’an okunur.','Ayakta durmaktır.'],
      cumle:'Namazda ayakta durmaya ___ denir.', ornek:'Namazın başında ellerini bağlayıp ayakta durmak.' },
    { k:'kiraat', ad:'Kıraat', kat:1, tanim:'Namazda ayakta iken Kur’an okumak.',
      ipucu:['Namazda yapılan bir okumadır.','Ayakta dururken yapılır.','Fatiha ve Kur’an’dan ayetler okunur.'],
      cumle:'Namazda ayakta iken Fatiha’yı okumak ___ yapmaktır.', ornek:'Namazda ayaktayken Fatiha suresini okumak.' },
    { k:'ruku', ad:'Rükû', kat:1, tanim:'Elleri dizlere koyarak öne eğilmek; üç kez “Sübhâne Rabbiye’l-azîm” denir.',
      ipucu:['Namazda bir eğilme hareketidir.','Eller dizlere konur.','Üç kez “Sübhâne Rabbiye’l-azîm” denir.'],
      cumle:'Namazda ellerimi dizlerime koyup öne eğildim; buna ___ denir.', ornek:'Kıraatten sonra eğilip “Sübhâne Rabbiye’l-azîm” demek.' },
    { k:'secde', ad:'Secde', kat:1, tanim:'Alnı, burnu ve avuçları yere koyarak kapanmak; kulun Allah’a en yakın olduğu an.',
      ipucu:['Her rekâtta iki kez yapılır.','Alın ve burun yere değer.','Hz. Peygamber’e göre kulun Allah’a en yakın olduğu andır.'],
      cumle:'Hz. Peygamber’e göre ___, kulun Allah’a en yakın olduğu andır.', ornek:'Alnını ve burnunu yere koyup “Sübhâne Rabbiye’l-a’lâ” demek.' },
    { k:'rekat', ad:'Rekât', kat:1, tanim:'Namazın kıyam, kıraat, rükû ve iki secdeden oluşan her bir bölümü.',
      ipucu:['Namazın bir bölümüdür.','Sabah namazının farzında bundan iki tane vardır.','Kıyam, kıraat, rükû ve iki secdeden oluşur.'],
      cumle:'Akşam namazının farzı üç ___ olarak kılınır.', ornek:'Sabah namazının farzını iki bölüm olarak kılmak.' },
    /* Namaz çeşitleri */
    { k:'farz', ad:'Farz', kat:2, tanim:'Allah’ın kesin olarak emrettiği ibadet; beş vakit namazın farzları, cuma ve cenaze namazı farzdır.',
      ipucu:['Dinde bir hüküm adıdır.','Yerine getirilmesi kesin emirdir.','Cuma ve cenaze namazı da bu hükümdedir.'],
      cumle:'Beş vakit namazın farzları, cuma ve cenaze namazı ___ hükmünde olan namazlardır.', ornek:'Her gün beş vakit namazın farzlarını kılmak.' },
    { k:'vacip', ad:'Vacip', kat:2, tanim:'Farz kadar kesin olmamakla birlikte yapılması gereken ibadet; vitir ve bayram namazları vaciptir.',
      ipucu:['Dinde bir hüküm adıdır.','Farz kadar kesin değildir ama yapılması gerekir.','Vitir ve bayram namazları bu gruptadır.'],
      cumle:'Vitir namazı ve bayram namazları ___ namazlardır.', ornek:'Yatsıdan sonra vitir namazını kılmak.' },
    { k:'nafile', ad:'Nafile (sünnet)', kat:2, tanim:'Peygamberimizin kıldığı ve tavsiye ettiği, farzların öncesinde ya da sonrasında kılınan namazlar.',
      ipucu:['Dinde bir hüküm adıdır.','Peygamberimiz kılmış ve tavsiye etmiştir.','Farzlardan önce ya da sonra kılınır; teravih de bu gruptadır.'],
      cumle:'Öğle namazının farzından önce ve sonra kılınan namazlar ___ namazlardır.', ornek:'Sabah namazının farzından önce iki rekât sünnet kılmak.' },
    { k:'cuma', ad:'Cuma namazı', kat:2, tanim:'Cuma günü camide cemaatle kılınan farz namaz; imam minbere çıkıp hutbe okur.',
      ipucu:['Haftada bir kez kılınır.','Camide cemaatle kılınması gerekir.','Bu namazda imam minbere çıkıp hutbe okur.'],
      cumle:'Haftada bir kez camide cemaatle kılınan ve öncesinde hutbe okunan namazın adı: ___.', ornek:'Cuma günü öğle vakti camiye gidip hutbeyi dinlemek.' },
    { k:'cenaze', ad:'Cenaze namazı', kat:2, tanim:'Rükû ve secde yapılmadan, yalnızca ayakta durularak kılınan farz namaz.',
      ipucu:['Farz namazlardandır.','Bu namazda rükû ve secde yoktur.','Vefat eden bir Müslüman için kılınır.'],
      cumle:'Rükû ve secde yapılmadan, yalnızca ayakta durularak kılınan namazın adı: ___.', ornek:'Vefat eden bir komşu için camide ayakta namaz kılmak.' },
    { k:'vitir', ad:'Vitir namazı', kat:2, tanim:'Her gece yatsı namazından sonra kılınan vacip namaz.',
      ipucu:['Her gece kılınır.','Yatsıdan sonra gelir.','Vacip bir namazdır.'],
      cumle:'Yatsı namazından sonra kılınan vacip namaza ___ denir.', ornek:'Yatsıyı kıldıktan sonra yatmadan önce vacip namazı kılmak.' },
    /* Cami ve cemaat */
    { k:'ezan', ad:'Ezan', kat:3, tanim:'Namaz vaktinin girdiğini herkese duyurmak için okunan çağrı.',
      ipucu:['Bir çağrıdır.','Günde beş kez duyulur.','Namaz vaktinin girdiğini haber verir.'],
      cumle:'Minareden ___ okununca öğle vaktinin girdiğini anladım.', ornek:'Camiden yükselen sesi duyup namaza hazırlanmak.' },
    { k:'kamet', ad:'Kamet', kat:3, tanim:'Farz namazın başlayacağını cemaate haber vermek için namazdan hemen önce okunan çağrı.',
      ipucu:['Ezana benzer sözlerden oluşur.','Camide cemaate okunur.','Farz namaz başlamadan hemen önce okunur.'],
      cumle:'Müezzin ___ getirince cemaat ayağa kalkıp saf tuttu.', ornek:'Camide herkesin ayağa kalkıp saf tutmasından hemen önce okunan çağrı.' },
    { k:'cemaat', ad:'Cemaat', kat:3, tanim:'İmama uyarak birlikte namaz kılan topluluk; cemaatle namaz 27 kat daha faziletlidir.',
      ipucu:['Bir topluluktur.','Birlikte ibadet ederler.','Tek başına kılınandan 27 kat daha faziletlidir.'],
      cumle:'Bayram sabahı camide ___ ile namaz kıldık.', ornek:'Camide imamın arkasında saf tutup birlikte namaz kılmak.' },
    { k:'imam', ad:'İmam', kat:3, tanim:'Cemaatin önünde durup namazı kıldıran kişi; cuma namazında hutbeyi de okur.',
      ipucu:['Camide görev yapan bir kişidir.','Cemaat ona uyar.','Cuma günü minbere çıkıp hutbe okur.'],
      cumle:'Cuma günü ___ minbere çıkıp hutbe okudu.', ornek:'Camide en önde durup namazı kıldıran kişi.' },
    { k:'hutbe', ad:'Hutbe', kat:3, tanim:'Cuma namazında imamın minbere çıkarak cemaate okuduğu konuşma.',
      ipucu:['Bir konuşmadır.','Cuma namazında okunur.','İmam bunu minberde okur.'],
      cumle:'Cuma namazından önce imam minberde ___ okudu.', ornek:'Cuma günü camide imamın öğüt veren konuşmasını dinlemek.' },
    { k:'minber', ad:'Minber', kat:3, tanim:'Camide imamın hutbe okumak için çıktığı basamaklı yer.',
      ipucu:['Camide bulunan bir yerdir.','Basamakları vardır.','İmam hutbeyi buradan okur.'],
      cumle:'İmamın hutbe okumak için çıktığı basamaklı yerin adı: ___.', ornek:'Camide merdivenli, yüksek kürsüye benzeyen yer.' }
  ]
};
