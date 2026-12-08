# Hac 3D animasyonu - seslendirme üretici
# Metin değişirse: hac-3d-veri.js düzenlenir, sonra bu betik çalıştırılır:
#   python kaynak/ses-uret.py
# (edge-tts paketi ve bir kez internet bağlantısı gerekir; üretilen dosyalar
#  sonra internetsiz çalışır.)
import asyncio, base64, json, os, sys
import edge_tts

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SESLER = {"emel": "tr-TR-EmelNeural", "ahmet": "tr-TR-AhmetNeural"}
HIZ = "-6%"

def veri_oku():
    with open(os.path.join(KOK, "hac-3d-veri.js"), encoding="utf-8") as f:
        t = f.read()
    t = t[t.index("{"): t.rindex("}") + 1]
    return json.loads(t)

async def tek(metin, ses):
    parca = bytearray()
    c = edge_tts.Communicate(metin, ses, rate=HIZ)
    async for m in c.stream():
        if m["type"] == "audio":
            parca.extend(m["data"])
    if not parca:
        raise RuntimeError("Ses üretilemedi: " + metin)
    return bytes(parca)

async def main():
    veri = veri_oku()
    for kisa, ses in SESLER.items():
        cikti = []
        toplam = 0
        for sahne in veri["sahneler"]:
            liste = []
            for c in sahne["cumleler"]:
                b = await tek(c.get("s", c["y"]), ses)
                toplam += len(b)
                liste.append(base64.b64encode(b).decode("ascii"))
            cikti.append(liste)
            print(kisa, sahne["id"], "tamam", flush=True)
        yol = os.path.join(KOK, "ses", "hac-3d-ses-" + kisa + ".js")
        os.makedirs(os.path.dirname(yol), exist_ok=True)
        with open(yol, "w", encoding="utf-8") as f:
            f.write("/* Otomatik üretildi: kaynak/ses-uret.py (" + ses + ") */\n")
            f.write("window.HAC3D_SES=window.HAC3D_SES||{};window.HAC3D_SES[" + json.dumps(kisa) + "]=")
            f.write(json.dumps(cikti))
            f.write(";\n")
        print(kisa, "yaklaşık süre:", round(toplam / 6000), "sn,", yol)

asyncio.run(main())
