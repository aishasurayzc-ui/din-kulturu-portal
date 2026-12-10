# kare/0000.png ... -> hac-demo.mp4 (H.264, 1920x1080, 25 fps) — Blender VSE ile (ayrı ffmpeg gerekmez)
import bpy, os, glob
D = os.path.dirname(os.path.abspath(__file__))
kareler = sorted(glob.glob(os.path.join(D, 'taslak', '*.png')))
sc = bpy.context.scene
sc.sequence_editor_create()
st = sc.sequence_editor.strips.new_image('kare', kareler[0], 1, 1) if hasattr(sc.sequence_editor, 'strips') else sc.sequence_editor.sequences.new_image('kare', kareler[0], 1, 1)
for k in kareler[1:]: st.elements.append(os.path.basename(k))
sc.frame_start, sc.frame_end = 1, len(kareler)
sc.render.fps = 25; sc.render.fps_base = 2; sc.render.resolution_x, sc.render.resolution_y = 960, 540; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'
r = sc.render
if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'VIDEO'
r.image_settings.file_format = 'FFMPEG'
r.ffmpeg.format = 'MPEG4'; r.ffmpeg.codec = 'H264'; r.ffmpeg.constant_rate_factor = 'HIGH'; r.ffmpeg.ffmpeg_preset = 'GOOD'
r.filepath = os.path.join(D, 'hac-demo-taslak.mp4'); r.use_file_extension = False
bpy.ops.render.render(animation=True)
print('VIDEO', r.filepath, len(kareler), 'kare')
