# Hac 3B demo (Blender) — ÇALIŞMA HALİNDE

Durum (2026-12-10): **Taslak.** Asıl 40 saniyelik 1920×1080 video henüz render ediliyor; bu klasör hiçbir portal sayfasına bağlı değildir.

## İçerik
- `onizleme/hac-demo-taslak-ilk18sn.mp4` — ilk 18 saniyenin kaba taslağı (960×540, 12,5 fps, sessiz).
- `onizleme/*.png, *.jpg` — örnek kareler.
- `kaynak/` — sahneyi üreten Blender betikleri:
  - `ortam.py` Mescid-i Haram ortamı (Kâbe, mataf, revaklar, Makam-ı İbrahim)
  - `sahne.py` tavaf kalabalığı (≈5300 kişi, çocuklar dahil; saat yönünün tersine, çarpışmasız şeritler) ve kamera planları
  - `poz_bake.py` CMU hareket yakalama → MakeHuman iskeletine aktarma
  - `karakter/yap_ihram.py`, `liste.json` karakter üretimi (ihram, başörtüsü, yüz, sakal)
  - `mocap/` CMU Graphics Lab Motion Capture Database yürüyüş kayıtları (her türlü kullanıma serbest)

## Kaynaklar ve lisanslar
- İnsan modelleri: MakeHuman / MPFB (CC0).
- Hareket: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu).

## Bilinen eksikler
Revaklar sade ve gerçek mimariden farklı; ihram omuz kenarları pürüzlü; yüz ifadesi ve göz kırpma yok; seslendirme yok (öğretmen kaydı bekleniyor).
