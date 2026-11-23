/* ======================================================================
   HAC VE KURBAN — ÖĞRENME DENEYİMİ VERİSİ (7. sınıf 2. ünite)
   Motor: hac-deneyim.js · Stil: hac-deneyim.css · Önek: hd-
   Ayet mealleri: Diyanet İşleri Meali (Yeni) — 2026-11-23 kontrol edildi
   (Âl-i İmrân 96-97, Bakara 127, 158, 197, Hac 37, Sâffât 102,
    En'âm 162, Hucurât 13).
   Fıkhî bilgiler Hanefî mezhebi / Diyanet anlatımına göredir.
   Bu dosya düzenlenebilir: metinleri değiştirmek motoru etkilemez.
====================================================================== */
window.HAC_DENEYIM = {

/* ---------------- 1) KAVRAM HAFIZA KARTLARI (16) ----------------
   kisa: eşleştirme etkinliğinde kullanılan kısa tanım
   fark: kavramın en çok karıştırıldığı kavramla farkı            */
kartlar: [
  { id:'hac', ad:'Hac', simge:'🕋',
    tanim:'Gücü yeten Müslümanın ömründe bir kez, zilhicce ayının belirli günlerinde ihrama girip Arafat’ta vakfe yaparak ve Kâbe’yi tavaf ederek yerine getirdiği farz ibadettir.',
    kisa:'Gücü yetene ömürde bir kez farz olan, belirli günlerde yapılan ibadet',
    ornek:'“Yolculuğuna gücü yetenlerin haccetmesi, Allah’ın insanlar üzerinde bir hakkıdır.” (Âl-i İmrân, 97)',
    fark:{ ad:'Umre', metin:'Hac belirli günlerde yapılır ve farzdır; umre yılın her döneminde yapılabilir ve sünnettir.' } },
  { id:'umre', ad:'Umre', simge:'🌙',
    tanim:'İhrama girip Kâbe’yi tavaf etmek, Safâ ile Merve arasında sa’y yapmak ve tıraş olup ihramdan çıkmaktan oluşan, sünnet olan ibadettir.',
    kisa:'Yılın her döneminde yapılabilen, sünnet olan ziyaret ibadeti',
    ornek:'Bir aile Ramazan ayında Mekke’ye gidip ihrama girer, tavaf ve sa’y yapar.',
    fark:{ ad:'Hac', metin:'Umrede Arafat vakfesi, Müzdelife, şeytan taşlama ve kurban kesme yoktur.' } },
  { id:'ihram', ad:'İhram', simge:'🤍',
    tanim:'Hac ya da umreye niyet edip telbiye söyleyerek bazı davranışları kendine yasaklamaktır. Erkekler dikişsiz iki parça beyaz örtüye bürünür; kadınlar sade ve tesettüre uygun kıyafetlerini giyer.',
    kisa:'Niyet ve telbiyeyle girilen, bazı davranışların yasak olduğu ibadet hâli',
    ornek:'İhramlı kişi koku sürmez, saçını ve tırnağını kesmez, kimseyle kavga etmez.',
    fark:{ ad:'Mîkat', metin:'Mîkat, ihrama girilen sınır yeridir; ihram ise o sınırda girilen ibadet hâlidir.' } },
  { id:'telbiye', ad:'Telbiye', simge:'📣',
    tanim:'İhrama girerken ve ihramlıyken okunan “Lebbeyk Allâhümme lebbeyk…” (Buyur Allah’ım, buyur!) sözleridir.',
    kisa:'“Lebbeyk Allâhümme lebbeyk” diye başlayan, ihramda okunan söz',
    ornek:'Mîkatta niyet eden hacı adayı telbiye okuyarak ihrama girer.',
    fark:{ ad:'Tekbir', metin:'Telbiye Allah’ın davetine “Buyur!” diye cevap vermektir; tekbir “Allâhu ekber” diyerek Allah’ı yüceltmektir.' } },
  { id:'tavaf', ad:'Tavaf', simge:'🔄',
    tanim:'Kâbe’nin etrafında, Hacerülesved hizasından başlayarak ve Kâbe sol tarafta kalacak şekilde yedi kez dönmektir. Her bir dönüşe şavt denir.',
    kisa:'Kâbe’nin etrafında yedi kez dönmek',
    ornek:'Bayram günlerinde yapılan ziyaret tavafı haccın farzıdır.',
    fark:{ ad:'Sa’y', metin:'Tavafta Kâbe’nin etrafında daire çizilir; sa’yde iki tepe arasında düz bir yolda gidip gelinir.' } },
  { id:'say', ad:'Sa’y', simge:'↔️',
    tanim:'Safâ ile Merve tepeleri arasında, Safâ’dan başlayıp Merve’de bitirerek yedi kez gidip gelmektir.',
    kisa:'Safâ ile Merve arasında yedi kez gidip gelmek',
    ornek:'Hz. Hacer’in, oğlu Hz. İsmail için su ararken bu iki tepe arasında koşması hatırlanır.',
    fark:{ ad:'Tavaf', metin:'Sa’y düz bir hatta gidip gelmektir; tavaf Kâbe’nin etrafında dönmektir.' } },
  { id:'vakfe', ad:'Vakfe', simge:'⏳',
    tanim:'Belirli bir yerde, belirli bir zamanda durup Allah’ı anarak beklemektir. Arafat vakfesi haccın farzıdır; Müzdelife vakfesi vaciptir.',
    kisa:'Belirli yer ve zamanda durup Allah’ı anarak beklemek',
    ornek:'Hacılar arefe günü Arafat’ta dua ederek vakfeye durur.',
    fark:{ ad:'Tavaf', metin:'Vakfe bir yerde durup beklemektir; tavaf hareket ederek Kâbe’nin etrafında dönmektir.' } },
  { id:'arafat', ad:'Arafat', simge:'⛰️',
    tanim:'Mekke yakınlarında, hacıların arefe günü (9 Zilhicce) vakfe yaptığı geniş alandır. Arafat vakfesi haccın en önemli rüknüdür.',
    kisa:'Arefe günü vakfe yapılan, haccın en önemli rüknünün yeri',
    ornek:'Peygamberimiz “Hac Arafat’tır.” buyurmuştur. (Tirmizî, Hac, 57)',
    fark:{ ad:'Müzdelife', metin:'Arafat vakfesi arefe günü yapılır ve farzdır; Müzdelife vakfesi bayram sabahı yapılır ve vaciptir.' } },
  { id:'muzdelife', ad:'Müzdelife', simge:'🌌',
    tanim:'Arafat ile Mina arasındaki yerdir. Hacılar bayram gecesini burada geçirir, bayram sabahı vakfe yapar ve şeytan taşlamak için küçük taşlar toplar.',
    kisa:'Arafat ile Mina arasında, bayram gecesi kalınan ve taş toplanan yer',
    ornek:'Arafat’tan inen hacılar geceyi açık havada geçirip nohut büyüklüğünde taşlar toplar.',
    fark:{ ad:'Mina', metin:'Müzdelife’de taş toplanır; Mina’da taş atılır.' } },
  { id:'mina', ad:'Mina', simge:'⛺',
    tanim:'Mekke ile Müzdelife arasında, şeytan taşlamanın yapıldığı, hac kurbanlarının kesildiği ve bayram günlerinin geçirildiği yerdir.',
    kisa:'Şeytan taşlamanın yapıldığı, bayram günlerinin geçirildiği yer',
    ornek:'Bayramın ilk günü hacılar Mina’da Akabe cemresine yedi taş atar.',
    fark:{ ad:'Müzdelife', metin:'Mina’da taş atılır; taşlar bir gece önce Müzdelife’de toplanır.' } },
  { id:'kabe', ad:'Kâbe', simge:'⬛',
    tanim:'Mekke’de, Mescid-i Haram’ın ortasında bulunan, Allah’a ibadet için kurulan ilk ibadet evidir. Müslümanların kıblesidir; “Beytullah” diye de anılır.',
    kisa:'İnsanlar için kurulan ilk ibadet evi, Müslümanların kıblesi',
    ornek:'Hz. İbrahim ile Hz. İsmail Kâbe’nin temellerini birlikte yükseltti. (Bakara, 127)',
    fark:{ ad:'Dikkat', metin:'Tavafta Kâbe’ye değil, Allah’a ibadet edilir; Kâbe Müslümanların yönünü birleştiren kıbledir.' } },
  { id:'kurban', ad:'Kurban', simge:'🐑',
    tanim:'Allah’a yakınlaşmak amacıyla, şartlarını taşıyan hayvanı Kurban Bayramı’nın ilk üç gününde ibadet niyetiyle kesmektir. Gücü yetene vaciptir.',
    kisa:'Bayramın ilk üç gününde ibadet niyetiyle hayvan kesmek',
    ornek:'Kurban eti üçe ayrılıp ev halkı, ihtiyaç sahipleri ve komşu-misafirle paylaşılır.',
    fark:{ ad:'Sadaka', metin:'Sadaka her zaman, her türlü iyilikle verilebilir; kurban belirli günlerde, belirli hayvanlarla yapılan ibadettir.' } },
  { id:'ihlas', ad:'İhlas', simge:'💎',
    tanim:'Bir ibadeti ya da iyiliği gösteriş için değil, yalnızca Allah rızası için yapmaktır. (İhlâs aynı zamanda bir surenin adıdır; burada “samimiyet” anlamında kullanılır.)',
    kisa:'İbadeti gösteriş için değil, yalnızca Allah rızası için yapmak',
    ornek:'Kurban etini dağıttığını kimseye anlatıp övünmemek.',
    fark:{ ad:'Riya', metin:'Riya, bir işi başkaları görsün diye yapmaktır; ihlas ise yalnızca Allah için yapmaktır.' } },
  { id:'takva', ad:'Takva', simge:'🛡️',
    tanim:'Allah’a karşı sorumluluk bilinciyle yaşamak, O’nun razı olmadığı şeylerden sakınmaktır.',
    kisa:'Allah’a karşı sorumluluk bilinciyle kötülükten sakınmak',
    ornek:'“Onların etleri ve kanları asla Allah’a ulaşmaz. Fakat O’na sizin takvanız ulaşır.” (Hac, 37)',
    fark:{ ad:'İhlas', metin:'İhlas niyetin samimi olmasıdır; takva bu bilinçle her an kötülükten sakınmaktır.' } },
  { id:'fedakarlik', ad:'Fedakârlık', simge:'🤲',
    tanim:'Başkalarının iyiliği ya da daha değerli bir amaç için kendi isteğinden, malından veya rahatından vazgeçebilmektir.',
    kisa:'Değerli bir amaç için kendi isteğinden ve rahatından vazgeçebilmek',
    ornek:'Kendine ayırdığı kurban etinden, ihtiyacı olan bir aileye de götürmek.',
    fark:{ ad:'Paylaşma', metin:'Paylaşmada elindekini bölüşürsün; fedakârlıkta bunun için kendi isteğinden ya da rahatından vazgeçersin.' } },
  { id:'teslimiyet', ad:'Teslimiyet', simge:'🕊️',
    tanim:'Allah’ın emirlerine güvenerek ve gönül rızasıyla boyun eğmektir. Tembellik değildir; elinden geleni yapıp Allah’ın emrini gönülden kabul etmektir.',
    kisa:'Allah’ın emrine güvenerek, gönül rızasıyla boyun eğmek',
    ornek:'Hz. İsmail: “Babacığım, emrolunduğun şeyi yap. İnşaallah beni sabredenlerden bulacaksın.” (Sâffât, 102)',
    fark:{ ad:'Tevekkül', metin:'Tevekkül, çalıştıktan sonra sonucu Allah’a bırakmaktır; teslimiyet Allah’ın emrini gönülden kabul etmektir.' } },

  /* ---- Ek kavramlar (2026-11-23): ünitenin konu metninde geçen kavramlar; hafıza oyunu ve atölyede kullanılır ---- */
  { id:'mikat', ad:'Mîkat', simge:'🚧',
    tanim:'Hac ya da umre için Mekke’ye gelenlerin ihrama girmeden geçmemesi gereken sınır yerleridir.',
    kisa:'İhrama girmeden geçilmemesi gereken sınır yerleri',
    ornek:'Uçakla gidenler mîkat hizasını geçmeden ihrama girer; bu yüzden çoğu zaman yolculuktan önce ihram giyilir.',
    fark:{ ad:'İhram', metin:'Mîkat bir sınır yeridir; ihram o sınırda girilen ibadet hâlidir.' } },
  { id:'savt', ad:'Şavt', simge:'1️⃣',
    tanim:'Tavafta Kâbe’nin etrafında bir kez dönmeye şavt denir. Yedi şavt bir tavaf eder.',
    kisa:'Kâbe’nin etrafında bir kez dönmek',
    ornek:'Yedinci şavtını bitiren hacı tavafını tamamlamış olur.',
    fark:{ ad:'Tavaf', metin:'Şavt tek bir turdur; tavaf yedi şavttan oluşur.' } },
  { id:'hacerulesved', ad:'Hacerülesved', simge:'⚫',
    tanim:'Kâbe’nin bir köşesine yerleştirilmiş siyah taştır. Tavaf bu taşın hizasından başlar.',
    kisa:'Kâbe’nin köşesindeki, tavafın başladığı siyah taş',
    ornek:'Kalabalıkta taşa ulaşamayan hacı, uzaktan elini kaldırarak onu selamlar.',
    fark:{ ad:'Kâbe', metin:'Kâbe ibadet evinin kendisidir; Hacerülesved onun bir köşesindeki taştır.' } },
  { id:'zemzem', ad:'Zemzem', simge:'💧',
    tanim:'Mescid-i Haram’daki kuyudan çıkan, Hz. Hacer ve Hz. İsmail’in kıssasıyla bilinen mübarek sudur.',
    kisa:'Hz. Hacer ve Hz. İsmail’in kıssasıyla bilinen mübarek su',
    ornek:'Hacılar dönüşte yakınlarına hediye olarak zemzem getirir.',
    fark:{ ad:'Sa’y', metin:'Sa’y, Hz. Hacer’in su arayışını hatırlatan ibadettir; zemzem bu arayışın sonunda ortaya çıkan sudur.' } },
  { id:'istitaat', ad:'İstitaat', simge:'💪',
    tanim:'Hacca gidecek kişinin yolculuğa dayanacak sağlığa ve yol ile geçim masraflarını karşılayacak maddi güce sahip olmasıdır.',
    kisa:'Hac için gereken beden sağlığı ve maddi güç',
    ornek:'“Yolculuğuna gücü yetenlerin haccetmesi, Allah’ın insanlar üzerinde bir hakkıdır.” (Âl-i İmrân, 97)',
    fark:{ ad:'Nisap', metin:'Nisap kurban ve zekât için aranan zenginlik ölçüsüdür; istitaat hacca gidebilme gücüdür.' } },
  { id:'arefe', ad:'Arefe', simge:'🌅',
    tanim:'Bayramdan önceki gündür. Kurban Bayramı arefesinde (9 Zilhicce) hacılar Arafat’ta vakfe yapar.',
    kisa:'Bayramdan önceki gün; Arafat vakfesinin günü',
    ornek:'Arefe günü hacılar Arafat’ta dua ederken dünyanın her yerindeki Müslümanlar da bu günü dua ile geçirir.',
    fark:{ ad:'Bayram', metin:'Arefe bayramdan önceki gündür; kurbanlar bayram günlerinde kesilir.' } },
  { id:'taslama', ad:'Şeytan taşlama', simge:'🪨',
    tanim:'Bayram günlerinde Mina’daki cemre denilen yerlere küçük taşlar atılmasıdır. Kötülüğe ve şeytanın vesveselerine karşı kararlılığı simgeler.',
    kisa:'Mina’daki cemrelere taş atarak kötülüğe karşı kararlılığı simgelemek',
    ornek:'Bayramın ilk günü yalnız Akabe cemresine, sonraki günlerde üç cemreye yedişer taş atılır.',
    fark:{ ad:'Müzdelife', metin:'Taşlar Müzdelife’de toplanır; şeytan taşlama Mina’da yapılır.' } },
  { id:'ziyaret', ad:'Ziyaret tavafı', simge:'🌟',
    tanim:'Arafat vakfesinden sonra bayram günlerinde yapılan, haccın farzı olan tavaftır.',
    kisa:'Arafat’tan sonra yapılan, haccın farzı olan tavaf',
    ornek:'Taşlama, kurban ve tıraştan sonra Mekke’ye inen hacı ziyaret tavafını yapar.',
    fark:{ ad:'Veda tavafı', metin:'Ziyaret tavafı farzdır; veda tavafı Mekke’den ayrılırken yapılan vacip tavaftır.' } },
  { id:'veda', ad:'Veda tavafı', simge:'👋',
    tanim:'Mekke dışından gelen hacıların Mekke’den ayrılmadan önce yaptıkları, vacip olan tavaftır.',
    kisa:'Mekke’den ayrılırken yapılan vacip tavaf',
    ornek:'Dönüş günü otobüse binmeden önce Kâbe’yi son kez tavaf eden hacı.',
    fark:{ ad:'Ziyaret tavafı', metin:'Veda tavafı ayrılışta yapılır ve vaciptir; ziyaret tavafı Arafat’tan sonra yapılır ve farzdır.' } },
  { id:'yasaklar', ad:'İhram yasakları', simge:'🚫',
    tanim:'İhramlı kişinin yapmaması gereken davranışlardır: erkeklerin dikişli giysi giymesi, koku sürmek, saç ve tırnak kesmek, avlanmak, kavga etmek gibi.',
    kisa:'İhramlıyken yapılmaması gereken davranışlar',
    ornek:'İhramlı hacı kokulu sabun yerine kokusuz sabun kullanır.',
    fark:{ ad:'İhram', metin:'İhram ibadet hâlidir; ihram yasakları bu hâldeyken uyulması gereken kurallardır.' } },
  { id:'tiras', ad:'Tıraş', simge:'✂️',
    tanim:'Hac ve umrede saçı kazıtmak ya da kısaltmaktır. Bununla ihramdan çıkılır.',
    kisa:'Saçı kazıtarak ya da kısaltarak ihramdan çıkmak',
    ornek:'Umresini bitiren kişi saçını kısaltıp ihramdan çıkar.',
    fark:{ ad:'İhram yasakları', metin:'İhramlıyken saç kesmek yasaktır; ibadetin sonunda tıraş olmak ise ihramdan çıkmayı sağlar.' } },
  { id:'adak', ad:'Adak (nezir)', simge:'🙏',
    tanim:'Bir dileğin gerçekleşmesi hâlinde Allah rızası için kurban kesmeyi ya da bir ibadet yapmayı üstlenmektir. Dilek gerçekleşince söz yerine getirilir.',
    kisa:'Dilek gerçekleşince Allah için yerine getirilen söz (kurban)',
    ornek:'“Hastam iyileşirse Allah rızası için kurban keseceğim.” diyen kişi.',
    fark:{ ad:'Kurban', metin:'Kurban bayram günlerinde kesilir; adak bir dileğe bağlı olarak verilen sözdür.' } },
  { id:'akika', ad:'Akika', simge:'👶',
    tanim:'Çocuk doğduğunda Allah’a şükür için kesilen kurbandır.',
    kisa:'Çocuğun doğumu için kesilen şükür kurbanı',
    ornek:'Yeni doğan kardeşi için kurban kesip etini dağıtan aile.',
    fark:{ ad:'Adak', metin:'Akika doğum için bir şükürdür; adak bir dileğe bağlı sözdür.' } },
  { id:'paylasma', ad:'Paylaşma', simge:'🍲',
    tanim:'Sahip olduğu nimeti başkalarıyla bölüşmektir.',
    kisa:'Sahip olduğu nimeti başkalarıyla bölüşmek',
    ornek:'Kurban etinin bir bölümünü ihtiyaç sahiplerine ve komşulara vermek.',
    fark:{ ad:'Fedakârlık', metin:'Paylaşmada elindekini bölüşürsün; fedakârlıkta bunun için kendi isteğinden de vazgeçersin.' } },
  { id:'esitlik', ad:'Eşitlik', simge:'⚖️',
    tanim:'İnsanların renk, dil, zenginlik ya da makam bakımından birbirinden üstün olmadığını kabul etmektir. Allah katında üstünlük takva iledir.',
    kisa:'Allah katında üstünlüğün mal, makam ya da renkte olmaması',
    ornek:'İhramlı hacılara bakınca kimin zengin, kimin fakir olduğunun anlaşılamaması.',
    fark:{ ad:'Kardeşlik', metin:'Eşitlik kimsenin kimseden üstün olmamasıdır; kardeşlik birbirini sevip destek olmaktır.' } },
  { id:'kardeslik', ad:'Kardeşlik', simge:'🤝',
    tanim:'Müminlerin birbirini sevmesi, yardımlaşması ve birbirinin derdiyle ilgilenmesidir.',
    kisa:'Müminlerin birbirini sevip yardımlaşması',
    ornek:'Arafat’ta farklı ülkelerden hacıların birbirine su ve yiyecek ikram etmesi.',
    fark:{ ad:'Eşitlik', metin:'Kardeşlik sevgi ve yardımlaşmadır; eşitlik kimsenin kimseden üstün olmamasıdır.' } },
  { id:'sabir', ad:'Sabır', simge:'🌱',
    tanim:'Zorluklar karşısında dayanmak, öfkeye kapılmadan doğru davranıştan vazgeçmemektir.',
    kisa:'Zorlukta dayanıp doğru davranıştan vazgeçmemek',
    ornek:'Kalabalıkta itildiğinde öfkelenmeyip sakin kalan hacı.',
    fark:{ ad:'Teslimiyet', metin:'Sabır zorluğa dayanmaktır; teslimiyet Allah’ın emrini gönülden kabul etmektir.' } }
],

/* ---------------- 2) HAC DEDEKTİFLİĞİ — GİZEM DOSYALARI ----------------
   ipuclari: [ipucu, düşündürücü soru]  ·  secenekler: d = doğru, i = yönlendirici ipucu (cevabı söylemez) */
dedektif: {
  g1: { baslik:'Gizemli İbadet', kart:'hac',
    olay:'Dedektif masasına bir not bırakılmış: “Milyonlarca insan her yıl aynı günlerde aynı yere gidiyor. Bu hangi ibadet?” İpuçlarını tek tek aç; tahminini istediğin an yapabilirsin.',
    ipuclari:[
      ['Bu ibadet her yıl yalnızca belirli günlerde yapılabilir.', 'Zamanı belli olan ibadetleri düşün. Hangileri yılın yalnızca belirli günlerine bağlı?'],
      ['Bu ibadeti yapan kişi evinden ayrılıp uzun bir yolculuğa çıkar.', 'Yolculuk gerektiren ibadetler hangileri? Seçenekleri azaltabildin mi?'],
      ['Yolculuğa gücü yetene ömründe bir kez farzdır. (Âl-i İmrân, 97)', '“Ömürde bir kez” ifadesi hangi ibadeti diğerlerinden ayırıyor?']
    ],
    soru:'Bu ibadet hangisidir?',
    secenekler:[
      { m:'Umre', i:'Umre de yolculuk ister. Ama 1. ve 3. ipuçlarına bak: Umre yılın her döneminde yapılabilir mi, farz mıdır?' },
      { m:'Hac', d:1 },
      { m:'Oruç', i:'Oruç için yolculuğa çıkmak gerekmez. 2. ipucunu yeniden düşün.' },
      { m:'Kurban', i:'Kurban gücü yetene her yıl vaciptir, “ömürde bir kez” değil. 3. ipucu ne diyor?' }
    ],
    cozum:'Hac; belirli günlerde (zilhicce ayında), Mekke ve çevresinde yapılan, yolculuğa gücü yetene ömründe bir kez farz olan ibadettir. Umre ise yılın her döneminde yapılabilir ve sünnettir.' },

  g2: { baslik:'Kim Hacca Gitmekle Yükümlü?', kart:'hac',
    olay:'Bir dosyada dört kişinin bilgisi var. Sadece birine hac farzdır. Hangisi? İpuçları haccın farz olma şartlarını gösteriyor.',
    ipuclari:[
      ['Hac, aklı başında ve ergenlik çağına ermiş Müslümanlara farzdır.', 'Dosyadaki kişilerden biri bu şartı taşımıyor olabilir mi?'],
      ['Yolculuğa ve ibadetlere dayanacak sağlık gerekir.', 'Sağlık durumu yolculuğa engel olan biri var mı?'],
      ['Yol ve geçim masraflarını karşılayacak maddi güç gerekir. Buna istitaat denir.', 'Borcunu bile ödeyemeyen biri bu şartı taşır mı?']
    ],
    soru:'Kime hac farzdır?',
    secenekler:[
      { m:'Çok istekli olan 9 yaşındaki Elif', i:'İstekli olmak çok güzel! Ama 1. ipucu yaşla ilgili bir şarttan söz ediyor.' },
      { m:'Maddi durumu iyi ama yatağa bağlı olan Hasan Amca', i:'Maddi gücü var. Peki 2. ipucundaki şartı taşıyor mu?' },
      { m:'Sağlıklı ama borcunu ödeyemeyen Murat Bey', i:'Sağlığı yerinde. 3. ipucundaki “istitaat” şartını düşün.' },
      { m:'Ergenlik çağına ermiş, sağlıklı, yol ve geçim masrafını karşılayabilen Zeynep Hanım', d:1 }
    ],
    cozum:'Haccın farz olması için Müslüman, akıllı ve ergen olmak, yolculuğa dayanacak sağlığa ve yol ile geçim masraflarını karşılayacak maddi güce (istitaat) sahip olmak gerekir. Allah, kimseye gücünün yetmediği bir yükümlülük vermez.' },

  g3: { baslik:'Beyaz Örtülü Yolcular', kart:'ihram',
    olay:'Mekke yolunda bir grup yolcu görüldü. Davranışları dikkat çekiyor. Bu insanlar hangi hâlde?',
    ipuclari:[
      ['Kokulu sabun ve parfüm kullanmıyorlar.', 'Bir insan neden güzel kokulardan bile uzak durur? Kendine bir şeyleri yasaklamış olabilir mi?'],
      ['Saçlarını ve tırnaklarını kesmiyor, kimseyle tartışmaya girmiyorlar.', 'Bu kurallar bir ibadetin başladığını mı gösteriyor?'],
      ['Erkeklerin hepsi dikişsiz, iki parça beyaz örtü giymiş.', 'Bu kıyafet ve bu yasaklar hangi kavramın içinde birleşiyor?']
    ],
    soru:'Bu yolcular hangi hâldedir?',
    secenekler:[
      { m:'Vakfe', i:'Vakfe bir yerde durup beklemektir. İpuçları ise yolculuk boyunca süren kurallardan söz ediyor.' },
      { m:'İhram', d:1 },
      { m:'Tavaf', i:'Tavaf Kâbe’nin etrafında dönmektir. Bu yolcular henüz Mekke yolunda; hangi hâle girmiş olabilirler?' },
      { m:'Umre', i:'Umre bir ibadetin adıdır; dosya ise yolcuların içinde bulunduğu “hâli” soruyor. 3. ipucuna bak.' }
    ],
    cozum:'Bu yolcular ihramlıdır. İhram; niyet edip telbiye söyleyerek bazı davranışları kendine yasaklamaktır. Koku sürmemek, saç-tırnak kesmemek ve kavga etmemek ihram yasaklarındandır.' },

  g4: { baslik:'Yarım Kalan Hac mı?', kart:'arafat',
    olay:'Bir hacı adayı Mekke’ye vardı, Kâbe’yi tavaf etti ve sa’y yaptı. Ama arefe günü ağır hastalandı ve vakfe vakti boyunca Arafat’a hiç gidemedi. Haccı tamam mı?',
    ipuclari:[
      ['Haccın farzı üçtür: ihram, Arafat’ta vakfe ve ziyaret tavafı.', 'Bu kişi üç farzdan hangilerini yaptı? Hangisi eksik?'],
      ['Peygamberimiz “Hac Arafat’tır.” buyurmuştur. (Tirmizî, Hac, 57)', 'Bu söz Arafat vakfesinin önemi hakkında ne söylüyor?'],
      ['Arafat vakfesinin vakti arefe günü başlar, bayram sabahı sona erer; kaçırılırsa sonradan yapılamaz.', 'Zamanı geçen bir farz başka bir ibadetle tamamlanabilir mi?']
    ],
    soru:'Bu kişinin haccı hakkında hangisi doğrudur?',
    secenekler:[
      { m:'Haccı tamamdır, çünkü tavaf yaptı.', i:'Tavaf haccın farzlarından biri. Peki tek farz o mu? 1. ipucunu say.' },
      { m:'Haccı tamamdır, çünkü sa’y en önemli aşamadır.', i:'Sa’y haccın vaciplerindendir. 2. ipucu hangi aşamayı “haccın kendisi” gibi anlatıyor?' },
      { m:'Hac gerçekleşmemiştir; çünkü haccın en önemli rüknü olan Arafat vakfesi yapılmamıştır.', d:1 },
      { m:'Hac gerçekleşmemiştir; çünkü kurban kesmemiştir.', i:'Kurban bu dosyanın anahtarı değil. Hangi farz zamanında yapılamadı?' }
    ],
    cozum:'Arafat vakfesi haccın en önemli rüknüdür; vakfe kaçırılırsa hac gerçekleşmez. Mazeret yüzünden vakfeyi kaçıran kişi umre yaparak ihramdan çıkar, haccını daha sonra yerine getirir.' },

  g5: { baslik:'Ramazan’daki Yolculuk', kart:'umre',
    olay:'Ayşe’nin ailesi Ramazan ayında Mekke’ye gitti. Dönüşte Ayşe sevinçle “Annemle babam hacı oldu!” dedi. Dedektif, Ayşe haklı mı?',
    ipuclari:[
      ['Aile ihrama girdi, tavaf ve sa’y yaptı, sonra tıraş olup ihramdan çıktı.', 'Bu adımlar hangi ibadetlerde ortak?'],
      ['Arafat’a gitmediler, şeytan taşlamadılar.', 'Hangi ibadette Arafat vakfesi ve şeytan taşlama yoktur?'],
      ['Hac yalnızca zilhicce ayının belirli günlerinde yapılır.', 'Ramazan ayı bu günlerin içinde mi?']
    ],
    soru:'Bu durumla ilgili doğru yorum hangisidir?',
    secenekler:[
      { m:'Evet, Mekke’ye giden herkes hac yapmış olur.', i:'Mekke’ye gitmek tek başına bir ibadetin adını belirlemez. Ne yaptıklarına bak: 2. ipucu.' },
      { m:'Evet, çünkü tavaf ettiler.', i:'Tavaf hem hacda hem umrede vardır. Ayırt edici olan nedir? 2. ve 3. ipuçları.' },
      { m:'Hayır; umre yaptılar. Umrede Arafat vakfesi ve şeytan taşlama yoktur, umre her dönemde yapılabilir.', d:1 },
      { m:'Hayır, çünkü Ramazan’da Mekke’ye gidilmez.', i:'Ramazan’da da Mekke’ye gidilir. Asıl soru: Hangi ibadeti yaptılar?' }
    ],
    cozum:'Aile umre yapmıştır. Umre; ihram, tavaf, sa’y ve tıraştan oluşur, yılın her döneminde yapılabilir ve sünnettir. Hac ise zilhicce ayında yapılır ve Arafat vakfesi, şeytan taşlama gibi aşamaları da içerir.' },

  g6: { baslik:'Allah’a Ne Ulaşır?', kart:'takva',
    olay:'İki komşu kurban kesti. Birincisi en büyük hayvanı alıp fotoğrafını herkese gösterdi, etini kimseyle paylaşmadı. İkincisi gücünün yettiği hayvanı aldı, etini ihtiyaç sahipleriyle sessizce paylaştı. Allah’a ulaşan nedir?',
    ipuclari:[
      ['Kur’an’a göre kurbanın eti ve kanı Allah’a ulaşmaz. (Hac, 37)', 'Et ve kan ulaşmıyorsa, kurbanda asıl önemli olan ne olabilir?'],
      ['Aynı ayete göre Allah’a ulaşan şey, kişinin kalbiyle ve niyetiyle ilgilidir.', 'Hayvanın büyüklüğü mü, insanın kalbindeki bilinç mi?'],
      ['Bu kavram “Allah’a karşı sorumluluk bilinciyle kötülükten sakınmak” demektir.', 'Bu tanım hangi kavramın tanımı?']
    ],
    soru:'Ayete göre Allah’a ulaşan nedir?',
    secenekler:[
      { m:'Hayvanın büyüklüğü', i:'1. ipucu: Eti ve kanı ulaşmıyorsa büyüklüğü de ulaşmaz. Kalbe bak.' },
      { m:'Kurbanın fiyatı', i:'Kurban gücü yettiği kadarıyla yapılır. 2. ipucu neyden söz ediyor?' },
      { m:'Kişinin takvası', d:1 },
      { m:'Fotoğrafa gelen beğeniler', i:'Beğeniler insanlara ulaşır. Bu dosya Allah’a ulaşanı soruyor; 3. ipucu.' }
    ],
    cozum:'“Onların etleri ve kanları asla Allah’a ulaşmaz. Fakat O’na sizin takvanız ulaşır.” (Hac, 37) Kurbanda değerli olan; gösteriş değil, ihlas ve takvadır. Paylaşmak da kurbanın ruhudur.' }
},

/* ---------------- 3) HAC YOLCULUĞU SİMÜLASYONU (10 durak) ---------------- */
simulasyon: [
  { yer:'Mîkat', gun:'Yolculuğun başı', simge:'🚪', deger:'Eşitlik',
    sahne:'Mekke’ye giden yolda mîkat sınırına geldin. Buradan sonra hac ibadetin resmen başlayacak.',
    soru:'Mîkatta ne yapmalısın?',
    secenekler:[
      { m:'Sınırı geçer, ihrama Mekke’ye varınca girerim.', a:'Hacca niyet eden kişi mîkat sınırını ihramsız geçmemelidir. İhrama mîkatta ya da mîkattan önce girilir.' },
      { m:'Gusleder, ihram giyer, hacca niyet edip telbiye okurum.', d:1, a:'Doğru! Niyet ve telbiye ile ihrama girilir; gusletmek sünnettir.' },
      { m:'En yeni ve gösterişli kıyafetlerimi giyerim; bu önemli bir yolculuk.', a:'Hacda gösteriş değil sadelik esastır. Erkekler dikişsiz iki parça örtü giyer; kadınlar sade ve tesettüre uygun kıyafetlerini giyer.' }
    ],
    anlam:'İhram, dünyalık farkları bir kenara bırakmaktır: Zengin ya da fakir, herkes aynı sadelikte. Telbiyeyle “Buyur Allah’ım!” diyerek O’nun davetine cevap verirsin.' },

  { yer:'Yolda, ihramlı', gun:'İhram hâli', simge:'🤍', deger:'Sabır',
    sahne:'Kalabalıkta biri omzuna çarptı ve özür dilemeden yürüdü. Hava çok sıcak; yanındaki kişi serinlemen için sana kolonya uzatıyor.',
    soru:'Ne yaparsın?',
    secenekler:[
      { m:'Çarpan kişiyle tartışırım, kolonyayı da sürerim.', a:'İhramlıyken kavga etmek ve koku sürmek yasaktır. “Hacda … günaha sapmak, kavga etmek yoktur.” (Bakara, 197)' },
      { m:'Sabrederim; kolonya sürmem, kokusuz suyla serinlerim.', d:1, a:'Doğru! Öfkeni kontrol ettin ve ihram yasaklarına uydun.' },
      { m:'Tartışmam ama kolonyayı sürerim, ne olacak ki?', a:'Sabrın çok güzel! Ama kolonya kokuludur; koku sürmek ihram yasaklarındandır.' }
    ],
    anlam:'İhram yasakları insanın kendini kontrol etmeyi öğrenmesidir: Öfkesine, isteklerine ve diline hâkim olmak. Hac bir sabır okuludur.' },

  { yer:'Mescid-i Haram', gun:'Mekke’ye varış', simge:'🔄', deger:'Teslimiyet',
    sahne:'Mescid-i Haram’a girdin ve Kâbe karşında. Mekke’ye varınca yapılan bu ilk tavafa kudüm tavafı denir.',
    soru:'Tavafa nasıl başlarsın?',
    secenekler:[
      { m:'Hacerülesved hizasından başlar, Kâbe sol tarafımda kalacak şekilde yedi kez dönerim.', d:1, a:'Doğru! Tavaf Hacerülesved hizasından başlar, Kâbe sol tarafta kalacak şekilde yedi şavt olarak yapılır.' },
      { m:'İstediğim yerden başlar, Kâbe sağımda kalacak şekilde üç kez dönerim.', a:'Tavafın bir başlangıç noktası, yönü ve sayısı vardır: Hacerülesved hizası, Kâbe solda, yedi şavt.' },
      { m:'Kâbe’ye dokunabilmek için insanları iterek öne geçerim.', a:'Kâbe’ye dokunmak tavafın şartı değildir. Başkalarına eziyet etmek ise ibadetin ruhuna aykırıdır.' }
    ],
    anlam:'Milyonlarca insan aynı merkezin etrafında aynı yönde döner. Tavafta Kâbe’ye değil, Allah’a ibadet edilir; tavaf hayatın merkezine Allah’ın rızasını koymayı hatırlatır.' },

  { yer:'Safâ ve Merve', gun:'Tavaftan sonra', simge:'↔️', deger:'Sorumluluk',
    sahne:'Tavafı bitirdin ve Safâ tepesine geldin. Şimdi sa’y yapacaksın.',
    soru:'Sa’y nasıl yapılır?',
    secenekler:[
      { m:'Merve’den başlar, Kâbe’nin etrafında dönerim.', a:'Bu tavafla karışmış! Sa’y Kâbe’nin etrafında değil, iki tepe arasında yapılır ve Safâ’dan başlar.' },
      { m:'Safâ’dan başlar, Merve’de bitiririm; iki tepe arasında yedi kez gidip gelirim.', d:1, a:'Doğru! Safâ’dan Merve’ye her gidiş ve dönüş bir sayılır; yedinci Merve’de biter.' },
      { m:'İki tepe arasında bir kez gidip gelmek yeterlidir.', a:'Sa’y yedi kez gidip gelmekle tamamlanır.' }
    ],
    anlam:'Hz. Hacer, oğlu için su ararken umudunu kaybetmeden koştu; Allah da zemzemi ihsan etti. “Şüphesiz Safa ile Merve, Allah’ın (dininin) nişanelerindendir.” (Bakara, 158) Sa’y; çaba göstermek ile Allah’a güvenmenin birlikte olduğunu öğretir.' },

  { yer:'Arafat', gun:'9 Zilhicce · Arefe günü', simge:'⛰️', deger:'Kardeşlik',
    sahne:'Arefe günü geldi. Çok yoruldun ve otelde dinlenmek istiyorsun.',
    soru:'Ne yaparsın?',
    secenekler:[
      { m:'Bugün dinlenir, Arafat’a bayramdan sonra giderim.', a:'Arafat vakfesinin vakti arefe günü başlar, bayram sabahı sona erer. Vakti geçince yapılamaz; vakfe kaçarsa hac gerçekleşmez.' },
      { m:'Arafat vakfesi yerine Kâbe’yi bir kez daha tavaf ederim.', a:'Tavaf güzel bir ibadettir ama Arafat vakfesinin yerini tutmaz. Peygamberimiz “Hac Arafat’tır.” buyurmuştur.' },
      { m:'Arafat’a gider, vakfe vaktinde orada bulunur; dua ve tövbe ederim.', d:1, a:'Doğru! Arafat vakfesi haccın en önemli rüknüdür.' }
    ],
    anlam:'Aynı gün, aynı yerde; dil, renk ve ülke farkı olmadan milyonlarca insan aynı Rabbe yöneliyor. Arafat, insanın kendini sorguladığı, af dilediği ve kardeşliği en derin hissettiği duraktır.' },

  { yer:'Müzdelife', gun:'Bayram gecesi', simge:'🌌', deger:'Sabır',
    sahne:'Güneş battıktan sonra Arafat’tan ayrıldın ve Müzdelife’ye geldin. Gece açık havada geçecek.',
    soru:'Müzdelife’de ne yaparsın?',
    secenekler:[
      { m:'Geceyi burada geçirir, bayram sabahı vakfe yapar, şeytan taşlamak için küçük taşlar toplarım.', d:1, a:'Doğru! Müzdelife vakfesi haccın vaciplerindendir; taşlar da genellikle burada toplanır.' },
      { m:'Ne kadar büyük taş bulursam o kadar iyi; büyük kayalar toplarım.', a:'Taşlar nohut ya da fındık büyüklüğünde olmalıdır. Önemli olan taşın büyüklüğü değil, taşıdığı anlamdır.' },
      { m:'Doğruca Mekke’ye dönüp otelde uyurum.', a:'Müzdelife vakfesi haccın vaciplerindendir; terk edilmemelidir.' }
    ],
    anlam:'Açık havada, aynı zeminde, milyonlarca insanla geçen bir gece: Sadelik, tevazu ve sabır. Toplanan taşlar ertesi günün kararlılığına hazırlıktır.' },

  { yer:'Mina · Akabe cemresi', gun:'10 Zilhicce · Bayramın 1. günü', simge:'🪨', deger:'Sorumluluk',
    sahne:'Bayramın ilk günü Mina’dasın. Akabe cemresine yedi taş atacaksın.',
    soru:'Şeytan taşlama neyi temsil eder?',
    secenekler:[
      { m:'Taşların gerçekten şeytana çarpıp onu yaraladığını.', a:'Şeytan taşlama sembolik bir ibadettir; taş atılan yerler (cemreler) şeytanın kendisi değildir.' },
      { m:'Hz. İbrahim’in şeytanın vesveselerine karşı direnişini; kötülüğe ve nefsin yanlış isteklerine karşı kararlılığı.', d:1, a:'Doğru! Rivayete göre şeytan Hz. İbrahim’i Allah’ın emrinden vazgeçirmeye çalışmış, o ise kararlılıkla karşı durmuştur.' },
      { m:'Öfkemizi çıkarmak için bir fırsat olduğunu.', a:'Taşlar öfkeyle, itişerek değil; sakin ve dikkatli atılır, kimseye zarar verilmez.' }
    ],
    anlam:'Her taşla “Kötülüğe uymayacağım.” kararını tazelersin. Şeytan taşlama, insanın kendi hayatındaki kötü alışkanlıklara karşı da sorumluluk almasını hatırlatır.' },

  { yer:'Mina · Kurban ve tıraş', gun:'Bayramın 1. günü', simge:'🐑', deger:'Fedakârlık',
    sahne:'Taşlamadan sonra kurbanını kestirdin. (Temettu ve kıran haccı yapanlara bu şükür kurbanı vaciptir.) Ardından tıraş olup ihramdan çıkacaksın.',
    soru:'Kurban etini ne yaparsın?',
    secenekler:[
      { m:'Kestiğim hayvanın fotoğrafını paylaşıp ne kadar büyük olduğunu herkese gösteririm.', a:'Gösteriş (riya) ibadetin değerini düşürür. “Onların etleri ve kanları asla Allah’a ulaşmaz. Fakat O’na sizin takvanız ulaşır.” (Hac, 37)' },
      { m:'İhtiyaç sahipleriyle paylaşır, kurbanı Allah rızası için yaptığım bir ibadet olarak görürüm.', d:1, a:'Doğru! Kurbanda niyet Allah rızası, ruhu ise paylaşmaktır.' },
      { m:'Tamamını kendim için saklarım; kimseye vermem.', a:'Kurban etinden yemek caizdir; ama kurbanın ruhu paylaşmaktır. İhtiyaç sahiplerini unutmamak gerekir.' }
    ],
    anlam:'Kurban, Hz. İbrahim ve Hz. İsmail’in teslimiyetini hatırlatır. Sevdiğin bir şeyden Allah için vazgeçebilmek fedakârlık, bayram sevincini ihtiyaç sahipleriyle bölüşmek paylaşmadır.' },

  { yer:'Mekke · Ziyaret tavafı', gun:'Bayram günleri', simge:'🕋', deger:'Teslimiyet',
    sahne:'Bayram günlerinde Mekke’ye döndün. Haccın üç farzından biri hâlâ eksik.',
    soru:'Eksik olan farz hangisi?',
    secenekler:[
      { m:'Mîkatta ihrama girmek', a:'Onu yolculuğun başında yaptın. İhram haccın ilk farzıdır.' },
      { m:'Arafat vakfesi', a:'Arefe günü Arafat’taydın. Vakfeyi yaptın.' },
      { m:'Ziyaret tavafı', d:1, a:'Doğru! Haccın farzı olan tavaf, Arafat vakfesinden sonra bayram günlerinde yapılan ziyaret tavafıdır.' }
    ],
    anlam:'Haccın üç farzı tamamlandı: ihram, Arafat vakfesi, ziyaret tavafı. Bayramın 2. ve 3. günlerinde Mina’da üç cemreye taş atmaya devam edilir.' },

  { yer:'Mekke’den ayrılış', gun:'Dönüş', simge:'🏠', deger:'Sorumluluk',
    sahne:'Hac görevin bitti; Mekke’den ayrılıp evine döneceksin.',
    soru:'Ayrılmadan önce ne yaparsın?',
    secenekler:[
      { m:'Hiçbir şey yapmadan otobüse binerim.', a:'Mekke dışından gelen hacıların ayrılmadan önce veda tavafı yapması vaciptir.' },
      { m:'“Artık ben hacıyım, herkesten üstünüm.” diye düşünürüm.', a:'Hac kibri değil, tevazuyu artırmalıdır. Allah katında üstünlük takvayladır.' },
      { m:'Veda tavafı yapıp Kâbe’ye veda ederim.', d:1, a:'Doğru! Veda tavafı haccın vaciplerindendir.' }
    ],
    anlam:'Hac bitti ama yolculuk sürüyor: Hacda kazanılan sabır, eşitlik ve kardeşlik bilinci günlük hayata taşındığında hac amacına ulaşır.' }
],

/* ---------------- 3b) UMRE YOLCULUĞU SİMÜLASYONU (6 durak) ----------------
   Hanefî / Diyanet: umrenin farzları ihram ve tavaf; sa’y ve tıraş vaciptir.
   Umre yılın her döneminde yapılabilir; arefe günü ve Kurban Bayramı günlerinde yapılması mekruhtur. */
umreSimulasyon: [
  { yer:'Ne zaman?', gun:'Yolculuk öncesi', simge:'📅', deger:'Sorumluluk',
    sahne:'Ailen umreye gitmeyi planlıyor. Kardeşin “Umre yalnızca hac günlerinde yapılır, Ramazan’da gidemeyiz.” diyor.',
    soru:'Kardeşine ne söylersin?',
    secenekler:[
      { m:'Haklısın; umre sadece zilhicce ayında yapılır.', a:'Bu bilgi hac için doğrudur. Umre ise belirli bir güne bağlı değildir.' },
      { m:'Umre yılın her döneminde yapılabilir; Ramazan’da da gidebiliriz.', d:1, a:'Doğru! Umre yılın her döneminde yapılabilir. Yalnız arefe günü ve Kurban Bayramı günlerinde umre yapılması uygun görülmez (mekruhtur).' },
      { m:'Umre yalnızca Ramazan ayında yapılır.', a:'Ramazan’da umre yapmak güzeldir ama umre yalnız Ramazan’a ait değildir; yılın her döneminde yapılabilir.' }
    ],
    anlam:'Hac yılda bir kez, belirli günlerde yapılır; umre ise kapısı yıl boyunca açık bir ziyarettir. Hac farz, umre sünnettir.' },

  { yer:'Mîkat', gun:'Yolculuğun başı', simge:'🚪', deger:'İhlas',
    sahne:'Mekke yolunda mîkat sınırına geldin. Umre ibadetin burada başlayacak.',
    soru:'Mîkatta ne yaparsın?',
    secenekler:[
      { m:'Umre ihramsız yapılır; günlük kıyafetimle Kâbe’ye giderim.', a:'Umre de hac gibi ihramla yapılır. İhram umrenin farzlarındandır.' },
      { m:'Umreye niyet edip ihrama girer, telbiye okurum.', d:1, a:'Doğru! Umreye niyet edip telbiye okuyarak ihrama girersin.' },
      { m:'Hacca niyet ederim; nasıl olsa ikisi aynı.', a:'Niyet yapılacak ibadete göre edilir. Umre yapacak kişi umreye niyet eder.' }
    ],
    anlam:'Niyet, ibadetin kalpteki başlangıcıdır. “Buyur Allah’ım!” diyerek umreye adım atarsın; yolculuğu yalnızca Allah için yapmak ihlastır.' },

  { yer:'Mescid-i Haram', gun:'Mekke’ye varış', simge:'🔄', deger:'Teslimiyet',
    sahne:'Kâbe karşında. Şimdi umre tavafını yapacaksın.',
    soru:'Tavafı nasıl yaparsın?',
    secenekler:[
      { m:'Hacerülesved hizasından başlar, Kâbe sol tarafımda kalacak şekilde yedi şavt dönerim.', d:1, a:'Doğru! Umre tavafı da yedi şavttır ve umrenin farzıdır.' },
      { m:'Umrede tavaf gerekmez; Kâbe’yi uzaktan seyretmek yeterlidir.', a:'Tavaf umrenin farzıdır; tavafsız umre olmaz.' },
      { m:'Kâbe sağımda kalacak şekilde istediğim kadar dönerim.', a:'Tavafın yönü ve sayısı bellidir: Kâbe solda, yedi şavt.' }
    ],
    anlam:'Tavaf, hayatın merkezine Allah’ın rızasını koymayı hatırlatır. Tavafta Kâbe’ye değil, yalnızca Allah’a ibadet edilir.' },

  { yer:'Safâ ve Merve', gun:'Tavaftan sonra', simge:'↔️', deger:'Sabır',
    sahne:'Tavafın bitti. Safâ tepesine geldin.',
    soru:'Sa’yi nasıl yaparsın?',
    secenekler:[
      { m:'Safâ’dan başlar, Merve’de bitiririm; yedi kez gidip gelirim.', d:1, a:'Doğru! Sa’y umrenin vaciplerindendir.' },
      { m:'Sa’y yalnızca hacda yapılır; umrede atlarım.', a:'Sa’y hem hacda hem umrede yapılır.' },
      { m:'Merve’den başlar, tek bir kez yürürüm.', a:'Sa’y Safâ’dan başlar ve yedi kez gidip gelmekle tamamlanır.' }
    ],
    anlam:'Hz. Hacer’in umutla koşusunu hatırlarsın: Zorlukta sabretmek ve çabalamak, Allah’a güvenle birlikte yürür.' },

  { yer:'Mescid-i Haram’dan çıkış', gun:'Sa’yden sonra', simge:'⛰️', deger:'Sorumluluk',
    sahne:'Tavaf ve sa’y bitti. Yanındaki biri “Şimdi Arafat’a gidip vakfe yapalım, sonra şeytan taşlayalım.” diyor.',
    soru:'Ne cevap verirsin?',
    secenekler:[
      { m:'Gidelim; vakfe umrenin de farzıdır.', a:'Arafat vakfesi haccın farzıdır; umrede vakfe yoktur.' },
      { m:'Umrede Arafat vakfesi ve şeytan taşlama yoktur; sıradaki adım tıraş.', d:1, a:'Doğru! Umrede Arafat vakfesi, Müzdelife, şeytan taşlama ve kurban yoktur.' },
      { m:'Mina’ya gidip yalnızca şeytan taşlayalım.', a:'Şeytan taşlama haccın vaciplerindendir; umrede yapılmaz.' }
    ],
    anlam:'Hac ile umreyi ayırt etmek, ibadeti bilerek yapmaktır. Bilgi, ibadeti doğru yapma sorumluluğunun bir parçasıdır.' },

  { yer:'Tıraş', gun:'Umrenin sonu', simge:'✂️', deger:'Teslimiyet',
    sahne:'Umre ibadetinin son adımına geldin.',
    soru:'İhramdan nasıl çıkarsın?',
    secenekler:[
      { m:'Kurban keserim; umrede kurban vaciptir.', a:'Umrede kurban kesmek gerekmez. İhramdan tıraşla çıkılır.' },
      { m:'Saçımı kazıtır ya da kısaltır, ihramdan çıkarım.', d:1, a:'Doğru! Tıraş umrenin vaciplerindendir; bununla ihram yasakları sona erer.' },
      { m:'İhramla eve dönerim, orada çıkarırım.', a:'Umre tıraşla tamamlanır ve ihramdan Mekke’de çıkılır.' }
    ],
    anlam:'Umre tamamlandı: İhram → Tavaf → Sa’y → Tıraş. İhramla bıraktığın dünyalık hâllere, yenilenmiş bir kalple dönersin.' }
],

/* ---------------- 4) HACIN GÖRÜNMEYEN ANLAMLARI ----------------
   secenekler: hepsi seçilebilir; u = yorum ibadetin anlamını daraltıyorsa nazik uyarı */
anlamlar: {
  ihram: { simge:'🤍', baslik:'Aynı kıyafet', degerler:['Eşitlik','Kardeşlik'],
    soru:'İhram giyen insanların kıyafetlerinin benzer olması bize ne anlatır?',
    secenekler:[
      { m:'Allah katında üstünlük zenginlik, makam ya da kıyafetle değildir.' },
      { m:'İnsanlar birbirine unvanlarıyla değil, kardeş olarak bakmayı öğrenir.' },
      { m:'Sadelik, insanı gösterişten ve kibirden uzaklaştırır.' },
      { m:'Sadece sıcak havada rahat etmek için böyledir.', u:'Rahatlık bir sonuç olabilir; ama ihramın asıl anlamı eşitlik ve sadeliktir.' }
    ],
    not:'“Allah katında en değerli olanınız, O’na karşı gelmekten en çok sakınanınızdır.” (Hucurât, 13) İhram bu gerçeği gözle görülür hâle getirir: Patron ile işçi, zengin ile fakir yan yana ve aynı görünür.',
    yaz:'Okulda herkes aynı kıyafeti giyseydi insanlara bakışında ne değişirdi?' },
  tavaf: { simge:'🔄', baslik:'Bir merkez etrafında', degerler:['Teslimiyet','Kardeşlik'],
    soru:'Tavafta Kâbe’nin etrafında dönmek insana hayatın merkezini sorgulatabilir mi?',
    secenekler:[
      { m:'Hayatımın merkezinde ne olduğunu düşündürür: para mı, ün mü, Allah’ın rızası mı?' },
      { m:'Herkesin aynı merkeze yönelmesi Müslümanların birliğini hatırlatır.' },
      { m:'Durmadan dönmek, ibadetin hayatın her anına yayılmasını anlatabilir.' },
      { m:'Tavafta Kâbe’ye ibadet edilir.', u:'Hayır! Tavafta Kâbe’ye değil, yalnızca Allah’a ibadet edilir. Kâbe yön birliğinin merkezidir.' }
    ],
    not:'Herkesin bir “merkezi” vardır: Bazen bir hedef, bazen bir tutku. Tavaf, hayatın merkezine Allah’ın rızasını koyunca diğer her şeyin yerli yerine oturduğunu hatırlatır.',
    yaz:'Senin günlerinin “merkezinde” en çok ne var? Oraya neyi koymak isterdin?' },
  say: { simge:'↔️', baslik:'İki tepe arasında emek', degerler:['Sabır','Sorumluluk'],
    soru:'Sa’y ibadeti çaba ve emek açısından nasıl yorumlanabilir?',
    secenekler:[
      { m:'Allah’a güvenmek çalışmayı bırakmak değildir; Hz. Hacer hem koştu hem dua etti.' },
      { m:'Zor durumda umudu kaybetmemeyi öğretir.' },
      { m:'Bir annenin evladı için taşıdığı sorumluluğu hatırlatır.' },
      { m:'Sonuç hemen gelmeyecekse çabalamaya gerek yoktur.', u:'Hz. Hacer yedi kez gidip geldi; zemzem, çabanın ve güvenin sonunda ortaya çıktı. Sa’y tam tersini öğretir.' }
    ],
    not:'Sa’y, bir annenin çaresizlikte bile pes etmeyişini milyonlarca insana yeniden yaşatır. Emek ve dua birlikte yürür.',
    yaz:'Bir hedef için defalarca denediğin bir an oldu mu? O zaman ne hissettin?' },
  arafat: { simge:'⛰️', baslik:'Aynı gün, aynı yerde', degerler:['Kardeşlik','Eşitlik'],
    soru:'Arafat’ta insanların bir araya gelmesi hangi duyguları güçlendirir?',
    secenekler:[
      { m:'Kardeşlik: Farklı dillerden, renklerden insanlar aynı duayı eder.' },
      { m:'Tevazu: Herkes Allah’ın huzurunda aynı derecede muhtaçtır.' },
      { m:'Pişmanlık ve umut: İnsan hatalarını düşünür, af diler, yeni bir sayfa açar.' },
      { m:'Rekabet: Kim daha önde duracak?', u:'Arafat’ta öne geçmek değil, birlikte dua etmek önemlidir. Orada herkes eşittir.' }
    ],
    not:'Arafat’ta kimse kimseden önde değildir. Aynı gökyüzünün altında, aynı Rabbe el açan insanlar; dünyanın bütün renklerini tek bir kardeşlik tablosunda buluşturur.',
    yaz:'Hiç tanımadığın biriyle aynı amaç için bir araya geldiğinde neler hissedersin?' },
  kurban: { simge:'🐑', baslik:'Vazgeçmek ve bölüşmek', degerler:['Fedakârlık','Paylaşma','Teslimiyet'],
    soru:'Kurban ibadeti fedakârlık ve paylaşma açısından ne ifade eder?',
    secenekler:[
      { m:'Sevdiği bir şeyden Allah için vazgeçebilmek.' },
      { m:'Bayram sevincini ihtiyaç sahipleriyle bölüşmek.' },
      { m:'Hz. İbrahim ve Hz. İsmail’in teslimiyetini hatırlamak.' },
      { m:'En pahalı hayvanı alan en çok sevabı alır.', u:'“Onların etleri ve kanları asla Allah’a ulaşmaz. Fakat O’na sizin takvanız ulaşır.” (Hac, 37) Değerli olan niyettir.' }
    ],
    not:'Hz. İsmail’in “Babacığım, emrolunduğun şeyi yap.” sözü teslimiyetin, kurban etinin komşuya ve ihtiyaç sahibine ulaşması paylaşmanın en güzel örneğidir. “Şüphesiz benim namazım da, diğer ibadetlerim de, yaşamam da, ölümüm de âlemlerin Rabbi Allah içindir.” (En’âm, 162)',
    yaz:'Sen bu bayram kiminle, neyi paylaşabilirsin? (Et olmak zorunda değil: zaman, emek, bir gülümseme…)' }
},

/* ---------------- 5) KAVRAM ATÖLYESİ (kartların ardından) ---------------- */
atolye: {
  /* Etkinlik 2: Verilen örnek hangi kavrama ait? (yanlış seçeneklerden biri kavramın "karıştırılan" eşi) */
  ornekler:[
    { s:'Hacılar arefe günü Arafat’ta dua ederek bekliyor.', d:'vakfe', o:['vakfe','tavaf','say','telbiye'], a:'Bir yerde durup beklemek vakfedir; Arafat’ta yapılan vakfe haccın farzıdır.' },
    { s:'Bir hacı Safâ’dan Merve’ye, Merve’den Safâ’ya yürüyor; yedincisi Merve’de bitiyor.', d:'say', o:['tavaf','say','vakfe','umre'], a:'İki tepe arasında gidip gelmek sa’ydir; tavaf ise Kâbe’nin etrafında dönmektir.' },
    { s:'Mîkatta biri “Lebbeyk Allâhümme lebbeyk” diyor.', d:'telbiye', o:['telbiye','tavaf','kurban','ihlas'], a:'Bu sözler telbiyedir; ihrama girerken okunur.' },
    { s:'Bir genç, kurban etini dağıttığını kimseye anlatmıyor; “Allah biliyor ya” diyor.', d:'ihlas', o:['ihlas','fedakarlik','teslimiyet','umre'], a:'Bir iyiliği gösteriş için değil, Allah için yapmak ihlastır.' },
    { s:'Hacılar bayram gecesini açık havada geçirip nohut büyüklüğünde taşlar topluyor.', d:'muzdelife', o:['mina','muzdelife','arafat','kabe'], a:'Taşlar Müzdelife’de toplanır, Mina’da atılır.' },
    { s:'Bir aile Ramazan’da Mekke’ye gidip tavaf ve sa’y yaptı; Arafat’a gitmedi.', d:'umre', o:['hac','umre','vakfe','kurban'], a:'Arafat vakfesi olmadan, yılın herhangi bir döneminde yapılan ziyaret umredir.' },
    { s:'Bayram tatili için biriktirdiği harçlıkla depremzede bir aileye yardım gönderen öğrenci.', d:'fedakarlik', o:['fedakarlik','ihlas','takva','kurban'], a:'Kendi isteğinden vazgeçip başkasının iyiliğini öne almak fedakârlıktır.' },
    { s:'Kimse görmese de sınavda kopya çekmeyen öğrenci.', d:'takva', o:['takva','telbiye','teslimiyet','fedakarlik'], a:'Allah’a karşı sorumluluk bilinciyle kötülükten sakınmak takvadır.' }
  ],
  /* Etkinlik 3: Karışık kavramlar arasından doğru olanı seç */
  sec:[
    { s:'Hangisi umrede YOKTUR?', o:['İhram','Tavaf','Arafat vakfesi','Sa’y'], d:2, a:'Umrede Arafat vakfesi, şeytan taşlama ve kurban kesme yoktur.' },
    { s:'Hangisi bir ibadet değil, bir YER adıdır?', o:['Tavaf','Müzdelife','Telbiye','Sa’y'], d:1, a:'Müzdelife bir yerdir; tavaf, sa’y ve telbiye hacda yapılan ibadet ve sözlerdir.' },
    { s:'Hangisi bir DEĞER (ahlaki kavram) bildirir?', o:['Mina','Vakfe','Fedakârlık','Kâbe'], d:2, a:'Fedakârlık bir değerdir; diğerleri yer ya da ibadet adıdır.' },
    { s:'Hangisi haccın FARZLARINDAN biridir?', o:['Şeytan taşlama','Arafat vakfesi','Veda tavafı','Müzdelife vakfesi'], d:1, a:'Haccın farzları: ihram, Arafat vakfesi, ziyaret tavafı. Diğerleri vaciptir.' },
    { s:'Hangisi söylenen bir SÖZDÜR?', o:['Telbiye','Sa’y','Tavaf','İhram'], d:0, a:'Telbiye, “Lebbeyk Allâhümme lebbeyk…” diye okunan sözlerdir.' }
  ],
  /* Etkinlik 4: Yanlış eşleştirmeyi tespit et (y = yanlış satır, dogru = düzeltme) */
  yanlis:[
    { satirlar:[['Tavaf','Kâbe’nin etrafında yedi kez dönmek'],['Sa’y','Safâ ile Merve arasında gidip gelmek'],['Telbiye','Mina’da taş atmak'],['Vakfe','Belirli yerde durup beklemek']], y:2, dogru:'Telbiye “Lebbeyk Allâhümme lebbeyk” sözleridir. Mina’da taş atmak şeytan taşlamadır.' },
    { satirlar:[['Müzdelife','Taş toplanan yer'],['Mina','Arefe günü vakfe yapılan yer'],['Kâbe','Müslümanların kıblesi'],['Umre','Sünnet olan ziyaret ibadeti']], y:1, dogru:'Arefe günü vakfe Arafat’ta yapılır. Mina şeytan taşlamanın yapıldığı yerdir.' },
    { satirlar:[['İhlas','İbadeti yalnızca Allah rızası için yapmak'],['Takva','Allah’a karşı sorumluluk bilinciyle sakınmak'],['Teslimiyet','Hiç çaba göstermeden beklemek'],['Kurban','Bayramda ibadet niyetiyle hayvan kesmek']], y:2, dogru:'Teslimiyet tembellik değildir; Allah’ın emrine güvenerek, gönül rızasıyla boyun eğmektir.' }
  ],
  /* Etkinlik 5: Kavramı açıklayan örneği bul */
  aciklayan:[
    { k:'ihlas', o:['Yardım ederken video çekip paylaşmak','Yardımı kimseye söylemeden, yalnızca Allah için yapmak','Karşılığında hediye beklediği için yardım etmek'], d:1, a:'İhlas niyetin samimiyetidir; gösteriş ya da karşılık beklemek ihlası zedeler.' },
    { k:'teslimiyet', o:['Hz. İsmail’in “Babacığım, emrolunduğun şeyi yap.” demesi','Ders çalışmadan “Nasılsa olur” deyip beklemek','Bir şeyi istemediği hâlde kızarak yapmak'], d:0, a:'Teslimiyet Allah’ın emrini gönül rızasıyla kabul etmektir; tembellik ya da isteksizlik değildir.' },
    { k:'umre', o:['Arefe günü Arafat’ta bekleyen hacılar','Ramazan’da Mekke’ye gidip ihram, tavaf, sa’y ve tıraşla ibadetini tamamlayan aile','Bayramda Mina’da taş atan hacılar'], d:1, a:'Umre; ihram, tavaf, sa’y ve tıraştan oluşur. Arafat vakfesi ve şeytan taşlama hacca aittir.' },
    { k:'fedakarlik', o:['Arkadaşının bisikletini izinsiz alıp kullanmak','Çok istediği oyuncağı almak yerine parasını ihtiyaç sahibi bir aileye vermek','Fazla gelen yemeği çöpe atmak'], d:1, a:'Fedakârlık, daha değerli bir amaç için kendi isteğinden vazgeçebilmektir.' },
    { k:'takva', o:['Öğretmen sınıfta yokken de kurallara uymak','Sadece görüldüğünde dürüst davranmak','Hatayı başkasının üstüne atmak'], d:0, a:'Takva, kimse görmese de Allah’a karşı sorumluluk bilinciyle doğru davranmaktır.' }
  ]
},

/* ---------------- 6) KISA DEĞERLENDİRME — ÇIKIŞ KARTI ---------------- */
cikis: [
  { s:'Mîkat sınırındaki bir hacı adayı niyet etti ve “Lebbeyk Allâhümme lebbeyk” dedi. Bu kişi şu anda ne yapıyor?', o:['Tavafa başlıyor','İhrama giriyor','Kurban kesiyor','Vakfe yapıyor'], d:1, k:'telbiye', a:'Niyet ve telbiye ile ihrama girilir.' },
  { s:'Ahmet “Hac ile umre arasında hiçbir fark yok.” diyor. Hangisi onun yanıldığını gösterir?', o:['İkisinde de ihrama girilir.','İkisinde de tavaf yapılır.','Umrede Arafat vakfesi yoktur.','İkisi de Mekke’de yapılır.'], d:2, k:'umre', a:'Ortak noktalar farkı göstermez; umrede Arafat vakfesi, şeytan taşlama ve kurban yoktur.' },
  { s:'Müzdelife ile Mina arasındaki ilişki için hangisi doğrudur?', o:['Müzdelife’de taş toplanır, Mina’da atılır.','İkisinde de arefe günü vakfe yapılır.','Mina’da taş toplanır, Müzdelife’de atılır.','İkisi de Kâbe’nin içindedir.'], d:0, k:'muzdelife', a:'Taşlar bayram gecesi Müzdelife’de toplanır, bayram günlerinde Mina’da atılır.' },
  { s:'Hac suresi 37. ayete göre kurbanda asıl önemli olan nedir?', o:['Hayvanın büyüklüğü','Kişinin takvası','Kurbanın fiyatı','Kesim yeri'], d:1, k:'takva', a:'“Onların etleri ve kanları asla Allah’a ulaşmaz. Fakat O’na sizin takvanız ulaşır.”' },
  { s:'Hz. İsmail’in “Babacığım, emrolunduğun şeyi yap.” sözü en çok hangi kavramı örnekler?', o:['Telbiye','Teslimiyet','Tavaf','Umre'], d:1, k:'teslimiyet', a:'Allah’ın emrini gönül rızasıyla kabul etmek teslimiyettir.' }
]
};
