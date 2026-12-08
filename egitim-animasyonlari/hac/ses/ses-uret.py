# Hac filmi — seslendirme üretici (Microsoft Edge doğal Türkçe sesi, ücretsiz).
# Metin değişirse:  node <metin çıkarıcı> ile metinler.json güncellenir, sonra:
#   python egitim-animasyonlari/hac/ses/ses-uret.py
# (edge-tts paketi ve bir kez internet gerekir; MP3'ler sonra internetsiz çalışır.)
import asyncio, json, os
import edge_tts
KLASOR = os.path.dirname(os.path.abspath(__file__))
# 2026-12-08: daha tok ve sakin belgesel anlatıcı tonu (önceki: Ahmet, -7%, perde 0)
SES, HIZ, PERDE = os.environ.get("SES", "tr-TR-AhmetNeural"), os.environ.get("HIZ", "-12%"), os.environ.get("PERDE", "-9Hz")

async def main():
    liste = json.load(open(os.path.join(KLASOR, "metinler.json"), encoding="utf-8"))
    for b in liste:
        hedef = os.path.join(KLASOR, b["id"] + ".mp3")
        for deneme in range(3):
            try:
                await edge_tts.Communicate(b["metin"], SES, rate=HIZ, pitch=PERDE).save(hedef); break
            except Exception as e:
                print("tekrar", b["id"], e)
        print(b["id"], os.path.getsize(hedef))
    kayit = {b["id"]: b["id"] + ".mp3" for b in liste}
    with open(os.path.join(KLASOR, "liste.js"), "w", encoding="utf-8") as f:
        f.write("/* Kayıtlı seslendirme listesi (ses-uret.py üretir). Boşsa tarayıcının Türkçe sesi kullanılır. */\n")
        f.write("window.DKAB_SES = " + json.dumps(kayit, ensure_ascii=False, indent=1) + ";\n")
        f.write("/* Fon müziği: anlatım sırasında kısılır. */\nwindow.DKAB_MUZIK = \"muzik.mp3\";\n")

asyncio.run(main())
