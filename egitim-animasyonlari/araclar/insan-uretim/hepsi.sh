#!/bin/bash
# Gerçekçi hac modellerini (ortak/modeller/gercek/) yeniden üretir.
# Gerekenler: Blender 5.x + MPFB 2.0.18 eklentisi ve CC0 sistem varlık paketi; Node 18+ (gltf/ içinde: npm i).
# Kullanım: bash hepsi.sh [liste.json]   → çıktı: gltf/son/*.glb (sonra elle ortak/modeller/gercek/ içine kopyalanır)
K="$(cd "$(dirname "$0")" && pwd)"; L="${1:-$K/blender/liste.json}"; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.1/blender.exe}"
mkdir -p "$K/cikti" "$K/gltf/son"
python -I -c "import json,sys;[print(json.dumps(x)) for x in json.load(open(sys.argv[1]))]" "$L" | while read -r J; do
  AD=$(python -I -c "import json,sys;print(json.loads(sys.argv[1])['ad'])" "$J"); DK=$(python -I -c "import json,sys;print(json.loads(sys.argv[1])['doku'])" "$J")
  J2=$(python -I -c "import json,sys;d=json.loads(sys.argv[1]);d['cikis']=sys.argv[2];print(json.dumps(d))" "$J" "$K/cikti/$AD.glb")
  "$B" -b --python "$K/blender/yap.py" -- "$J2" > "$K/cikti/$AD.log" 2>&1
  grep -q TAMAM "$K/cikti/$AD.log" || { echo "HATA $AD"; grep -A5 Traceback "$K/cikti/$AD.log" | head; continue; }
  (cd "$K/gltf" && node iskelet.mjs "../cikti/$AD.glb" "son/$AD.glb" $DK >/dev/null && node basa-bagla.mjs "son/$AD.glb" "son/$AD.glb" >/dev/null)
  echo "$AD $(stat -c %s "$K/gltf/son/$AD.glb")"
done
