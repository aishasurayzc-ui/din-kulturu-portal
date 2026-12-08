# 3B Eğitim Animasyonları (DKAB portalı)

Bağımsız modül. Portalın geri kalanına dokunmaz; ana sayfadan yalnızca bağlantı verilir
(5. sınıf 2. ünite: Abdest, Namaz · 7. sınıf 2. ünite: Hac).

| Klasör | İçerik |
|---|---|
| `abdest/` | 5. Sınıf – Abdest Nasıl Alınır? (13 bölüm, ~2,5 dk + etkinlikler) |
| `namaz/`  | 5. Sınıf – Namaz Nasıl Kılınır? (13 bölüm, ~3 dk + rekât tablosu + etkinlikler) |
| `hac/`    | 7. Sınıf – Hac İbadeti Nasıl Yapılır? (10 sahne, ~7 dk + etkinlikler) |
| `ortak/`  | Oynatıcı, poz/IK motoru, prosedürel dokular, iskeletli GLB insan modelleri, three.js (r170, MIT) |

## Seslendirme
Anlatım varsayılan olarak tarayıcının Türkçe sesiyle okunur (Edge'de "Emel/Ahmet – Natural" sesleri en iyisidir).
Stüdyo kaydı eklemek için: bölüm kimliğiyle MP3 kaydedip `ses/` klasörüne koyun ve ilgili `ses/liste.js` dosyasına yazın, örneğin
`abdest/ses/liste.js` → `window.DKAB_SES = { "abdest-1": "abdest-1.mp3", "abdest-2": "abdest-2.mp3" };`.
Bölüm kimlikleri: `<sahne-id>-<bölüm sırası>` (abdest: `abdest-1…13`, namaz: `namaz-1…13`,
hac: `giris-1…3`, `ihram-1…3`, `arafat-1…3`, `muzdelife-1…2`, `mina-1…3`, `kurban-1…3`, `tavaf-1…3`, `say-1…3`, `fark-1`, `sonuc-1…2`).
Kayıt varsa otomatik olarak o çalınır; film, anlatım bitene kadar bölümde bekler.

## Modeller
`ortak/modeller/*.glb` — prosedürel olarak üretilmiş, iskeletli (51 kemik, parmaklar dahil) insan modelleri;
meshopt ile sıkıştırılmıştır (`MeshoptDecoder` gerekir, `ortak/vendor` içinde).

## Derleme
Sayfalar tek dosyalık paketleri (`<film>.paket.js`) ve gömülü modelleri (`<film>/modeller.js`) yükler; böylece
internet ve sunucu olmadan, `file://` ile de açılır. Kaynak kod değişirse: `node egitim-animasyonlari/derle.mjs`
(Node 18+ ve `npm i esbuild` gerekir).
