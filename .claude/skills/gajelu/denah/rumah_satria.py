# Denah rumah keluarga Satria (Pak Wowo, Bu Wati, Satria, Ucup) - top-down floor plan, hand-drawn style
import random
random.seed(9)
W, H = 1600, 2720
o = []
A = o.append
def j(v, k=1.6): return v + random.uniform(-k, k)
def rect(x, y, w, h, fill, sw=3, stroke='#2a1d14', rx=0):
    A(f'<polygon points="{j(x)},{j(y)} {j(x + w)},{j(y)} {j(x + w)},{j(y + h)} {j(x)},{j(y + h)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>')
def T(x, y, t, s=24, c='#2a1d14', b=False, a='middle', rot=0):
    A(f'<text x="{x}" y="{y}" font-size="{s}" fill="{c}" text-anchor="{a}" font-weight="{700 if b else 400}" font-family="Patrick Hand, sans-serif" transform="rotate({rot} {x} {y})">{t}</text>')
def tiles(x, y, w, h, c1, c2, s=44):
    A(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c1}"/>')
    for yy in range(int(y), int(y + h), s):
        for xx in range(int(x), int(x + w), s):
            if ((xx - x) // s + (yy - y) // s) % 2: A(f'<rect x="{xx}" y="{yy}" width="{min(s, x + w - xx)}" height="{min(s, y + h - yy)}" fill="{c2}"/>')
def room(x, y, w, h, name, c1, c2, s=44):
    tiles(x, y, w, h, c1, c2, s); A(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#2a1d14" stroke-width="10"/>')
    T(x + w / 2, y + 40, name, 30, '#2a1d14', True)
def door(x, y, horiz=True, flip=1):
    if horiz: A(f'<rect x="{x}" y="{y - 7}" width="80" height="14" fill="#f4ead2"/><path d="M{x},{y} A80,80 0 0,{1 if flip > 0 else 0} {x + 80},{y - 80 * flip}" stroke="#7a5a3a" stroke-width="3" fill="none" stroke-dasharray="6 5"/><line x1="{x}" y1="{y}" x2="{x}" y2="{y - 80 * flip}" stroke="#7a5a3a" stroke-width="5"/>')
    else: A(f'<rect x="{x - 7}" y="{y}" width="14" height="80" fill="#f4ead2"/><path d="M{x},{y} A80,80 0 0,{0 if flip > 0 else 1} {x + 80 * flip},{y + 80}" stroke="#7a5a3a" stroke-width="3" fill="none" stroke-dasharray="6 5"/><line x1="{x}" y1="{y}" x2="{x + 80 * flip}" y2="{y}" stroke="#7a5a3a" stroke-width="5"/>')
def win(x, y, w, horiz=True):
    A(f'<rect x="{x}" y="{y - 6}" width="{w}" height="12" fill="#bfe0ea" stroke="#2a1d14" stroke-width="2"/>' if horiz else f'<rect x="{x - 6}" y="{y}" width="12" height="{w}" fill="#bfe0ea" stroke="#2a1d14" stroke-width="2"/>')
def item(x, y, w, h, c, t='', s=18, rx=6):
    A(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{c}" stroke="#2a1d14" stroke-width="2.5"/>')
    if t: T(x + w / 2, y + h / 2 + s * 0.35, t, s)
NOTES = []
def num(x, y, n, name, note):
    A(f'<circle cx="{x}" cy="{y}" r="20" fill="#e8553a" stroke="#2a1d14" stroke-width="2.5"/>'); T(x, y + 8, str(n), 24, '#fff', True); NOTES.append((n, name, note))

A(f'<rect width="{W}" height="{H}" fill="#f4ead2"/>')
for i in range(160): A(f'<circle cx="{random.uniform(0, W):.0f}" cy="{random.uniform(0, H):.0f}" r="{random.uniform(20, 80):.0f}" fill="#d9c49a" opacity="{random.uniform(.03, .07):.2f}"/>')
A('<rect x="60" y="40" width="820" height="72" rx="14" fill="#c0533e" stroke="#2a1d14" stroke-width="4"/>'); T(470, 93, 'DENAH RUMAH SATRIA', 46, '#fff', True)
T(1260, 92, 'Gang Mawar No. 9 • Kampung GajeLu', 26, '#5a4a3a')

X0, Y0 = 120, 170          # house block
# back yard
tiles(X0, Y0, 1360, 260, '#c9b98f', '#bfae84', 60); A(f'<rect x="{X0}" y="{Y0}" width="1360" height="260" fill="none" stroke="#2a1d14" stroke-width="4" stroke-dasharray="14 10"/>')
T(X0 + 20, Y0 + 36, 'HALAMAN BELAKANG', 26, '#2a1d14', True, 'start')
for k in range(5): A(f'<line x1="{X0 + 460 + k * 2}" y1="{Y0 + 70 + k * 30}" x2="{X0 + 900}" y2="{Y0 + 70 + k * 30}" stroke="#555" stroke-width="2"/>')
for k, c in enumerate(['#e04b4b', '#3b77c8', '#f2c94c', '#7b4fa8', '#f2f2ea', '#2e9a55', '#e04b4b']): item(X0 + 480 + k * 58, Y0 + 80 + (k % 3) * 30, 40, 50, c)
num(X0 + 470, Y0 + 60, 1, 'Jemuran', 'Penuh tiap hari. Celana Pak Wowo selalu jadi bendera paling tinggi.')
A(f'<circle cx="{X0 + 160}" cy="{Y0 + 150}" r="55" fill="#8fc7d8" stroke="#2a1d14" stroke-width="4"/><rect x="{X0 + 200}" y="{Y0 + 110}" width="16" height="70" fill="#7a7a7a" stroke="#2a1d14" stroke-width="2"/>')
T(X0 + 160, Y0 + 235, 'sumur pompa + tempat cuci', 18)
num(X0 + 90, Y0 + 90, 2, 'Sumur & Tempat Cuci', 'Pompanya bunyi "ngiiik" persis kayak Bu Wati manggil Satria.')
item(X0 + 1080, Y0 + 70, 220, 150, '#d8b27a', 'kandang ayam', 20)
num(X0 + 1070, Y0 + 60, 3, 'Kandang Ayam "Sapi"', 'Ayamnya bernama Sapi. Ucup yang ngasih nama. Gak ada yang protes.')
A(f'<g>' + ''.join(f'<line x1="{X0 + 960 + k * 18}" y1="{Y0 + 230 - k * 22}" x2="{X0 + 1010 + k * 18}" y2="{Y0 + 230 - k * 22}" stroke="#7a5a3a" stroke-width="6"/>' for k in range(7)) + '</g>')
num(X0 + 950, Y0 + 240, 4, 'Tangga ke Dak', 'Tempat Satria ngumpet kalau disuruh beli gas.')

Y1 = Y0 + 260          # house interior starts
# back row: dapur | kamar mandi
room(X0, Y1, 620, 420, 'DAPUR', '#efe3c8', '#e6d6b2')
item(X0 + 30, Y1 + 70, 260, 70, '#9aa3ab', 'kompor 2 tungku', 18); A(f'<circle cx="{X0 + 330}" cy="{Y1 + 105}" r="32" fill="#2e9a55" stroke="#2a1d14" stroke-width="3"/>'); T(X0 + 330, Y1 + 112, 'gas', 16, '#fff', True)
item(X0 + 30, Y1 + 170, 120, 200, '#c8975a', 'rak piring', 16)
A(f'<rect x="{X0 + 230}" y="{Y1 + 200}" width="300" height="170" rx="10" fill="#d4553a" opacity=".55" stroke="#2a1d14" stroke-width="2"/>'); item(X0 + 300, Y1 + 245, 160, 80, '#b08a52', 'meja makan', 17)
item(X0 + 520, Y1 + 80, 70, 70, '#f2f2ea', 'rice cooker', 12, 30)
num(X0 + 20, Y1 + 60, 5, 'Dapur', 'Tabung gasnya dikasih nama "Si Ijo". Pak Wowo pamit ke tabung tiap berangkat kerja.')
num(X0 + 300, Y1 + 240, 6, 'Meja Makan Tikar', 'Makan di tikar. Kursi cuma buat tamu yang mau dipamerin.')
room(X0 + 620, Y1, 380, 420, 'KAMAR MANDI', '#cfe3ea', '#bcd6df', 36)
item(X0 + 660, Y1 + 80, 160, 150, '#8fc7d8', 'bak mandi', 18); A(f'<circle cx="{X0 + 880}" cy="{Y1 + 140}" r="26" fill="#f2c230" stroke="#2a1d14" stroke-width="3"/>'); T(X0 + 880, Y1 + 147, 'gayung', 13)
item(X0 + 860, Y1 + 280, 90, 110, '#f2f2ea', 'jongkok', 14)
A(f'<circle cx="{X0 + 700}" cy="{Y1 + 330}" r="38" fill="#e04b4b" stroke="#2a1d14" stroke-width="3"/>'); T(X0 + 700, Y1 + 337, 'ember', 14, '#fff', True)
num(X0 + 650, Y1 + 300, 7, 'Ember Legendaris', 'Ember merah warisan nenek. Sudah tambal 14 kali. Gak boleh diganti.')
# right side of back row: garasi + museum tabung gas
room(X0 + 1000, Y1, 360, 640, 'GARASI', '#b9b4aa', '#aca69b', 60)
item(X0 + 1050, Y1 + 90, 120, 260, '#b52a24', 'motor', 20, 30)
for k in range(5):
    A(f'<circle cx="{X0 + 1250 + (k % 2) * 60}" cy="{Y1 + 100 + k * 95}" r="34" fill="{["#2e9a55", "#e8553a", "#2e9a55", "#3b77c8", "#f2c230"][k]}" stroke="#2a1d14" stroke-width="3"/>')
T(X0 + 1280, Y1 + 600, 'museum tabung gas', 18, '#2a1d14', True)
num(X0 + 1040, Y1 + 80, 8, 'Garasi Motor Pak Wowo', 'Motornya cuma keluar hari Minggu. Standarnya selalu dicek 3 kali (trauma).')
num(X0 + 1200, Y1 + 520, 9, 'Museum Tabung Gas', 'Koleksi tabung gas Pak Wowo. Masing-masing ada namanya dan tanggal lahirnya.')

Y2 = Y1 + 420
# middle row: kamar satria & ucup | ruang keluarga | kamar ortu
room(X0, Y2, 440, 520, 'KAMAR SATRIA & UCUP', '#d9e6f2', '#cbdcec')
item(X0 + 30, Y2 + 70, 150, 300, '#3b77c8', '', 0); item(X0 + 40, Y2 + 80, 130, 130, '#f2f2ea', 'atas: Satria', 16); item(X0 + 40, Y2 + 230, 130, 130, '#fff3c8', 'bawah: Ucup', 16)
item(X0 + 230, Y2 + 70, 180, 90, '#b08a52', 'meja belajar', 17); item(X0 + 300, Y2 + 380, 110, 110, '#8a5a35', 'lemari', 16)
for k in range(6): A(f'<circle cx="{X0 + 60 + k * 32}" cy="{Y2 + 440 + (k % 2) * 25}" r="11" fill="{["#e04b4b", "#f2c230", "#3b77c8", "#2e9a55", "#e8553a", "#7b4fa8"][k]}" stroke="#2a1d14" stroke-width="2"/>')
T(X0 + 140, Y2 + 495, 'mainan Ucup (ranjau)', 16)
num(X0 + 20, Y2 + 60, 10, 'Kasur Tingkat', 'Satria di atas, Ucup di bawah. Tiap malam Ucup nendang kasur atas "biar bintangnya jatuh".')
num(X0 + 220, Y2 + 60, 11, 'Meja Belajar Satria', 'Ada peta Zona Rawan Hihuu ditempel di dinding, lengkap dengan jadwal motor lewat.')
room(X0 + 440, Y2, 560, 520, 'RUANG KELUARGA', '#f2e3c6', '#ead6b2')
A(f'<rect x="{X0 + 520}" y="{Y2 + 180}" width="380" height="240" rx="18" fill="#b0532f" opacity=".5" stroke="#2a1d14" stroke-width="2"/>'); T(X0 + 710, Y2 + 310, 'karpet', 20, '#fff')
item(X0 + 620, Y2 + 70, 180, 70, '#555', 'TV tabung', 18)
A(f'<circle cx="{X0 + 900}" cy="{Y2 + 440}" r="50" fill="#c8975a" stroke="#2a1d14" stroke-width="4"/><path d="M{X0 + 870},{Y2 + 420} q30,-40 60,0" fill="#8bc34a" stroke="#2a1d14" stroke-width="3"/>')
T(X0 + 900, Y2 + 510, 'singgasana Pak Wowo', 16, '#2a1d14', True)
A(f'<circle cx="{X0 + 490}" cy="{Y2 + 460}" r="28" fill="#cfd6d8" stroke="#2a1d14" stroke-width="3"/>'); T(X0 + 490, Y2 + 467, 'kipas', 13)
num(X0 + 610, Y2 + 60, 12, 'TV Tabung', 'Harus dipukul 2 kali di sisi kiri baru ada gambar. Remotnya sandal.')
num(X0 + 850, Y2 + 390, 13, 'Kursi Singgasana Pak Wowo', 'Kursi rotan + bantal helm gas. Siapa pun yang duduk di sini, Bu Wati langsung muncul.')
room(X0 + 1000, Y2 + 220, 360, 300, 'KAMAR PAK WOWO & BU WATI', '#efd6d6', '#e6c6c6', 40)
item(X0 + 1040, Y2 + 290, 200, 170, '#d4553a', 'kasur', 18); item(X0 + 1260, Y2 + 290, 80, 170, '#8a5a35', 'lemari', 14)
num(X0 + 1030, Y2 + 280, 14, 'Kamar Ortu', 'Di bawah kasur ada "Buku Utang Warung" yang lebih rapi dari rapor Satria.')

Y3 = Y2 + 520
# front row: warung | ruang tamu
room(X0, Y3, 440, 330, 'WARUNG MAK WATI', '#fff0c8', '#f5e2ae', 40)
item(X0 + 30, Y3 + 230, 380, 70, '#5b8bc0', 'etalase', 20)
for k in range(7): A(f'<rect x="{X0 + 40 + k * 52}" y="{Y3 + 80}" width="40" height="{60 + (k % 3) * 20}" rx="10" fill="{["#f2c94c", "#e04b4b", "#f2f2ea", "#e8a33a"][k % 4]}" stroke="#2a1d14" stroke-width="2"/>')
T(X0 + 220, Y3 + 200, 'toples kerupuk + gorengan', 17)
num(X0 + 20, Y3 + 60, 15, 'Warung Mak Wati', 'Buka jam 6 pagi. Bu Wati bisa tahu siapa yang mau ngutang dari cara jalannya.')
room(X0 + 440, Y3, 920, 330, 'RUANG TAMU', '#f2e3c6', '#ead6b2')
item(X0 + 560, Y3 + 120, 300, 70, '#8a5a35', 'sofa', 18); item(X0 + 620, Y3 + 210, 180, 60, '#c8975a', 'meja', 16); item(X0 + 880, Y3 + 120, 80, 70, '#8a5a35', '', 0); item(X0 + 1000, Y3 + 80, 140, 40, '#f2ead8', 'foto keluarga', 14)
A(f'<g transform="rotate(8 {X0 + 1070} {Y3 + 100})"><rect x="{X0 + 1000}" y="{Y3 + 80}" width="140" height="40" fill="none" stroke="#2a1d14" stroke-width="2"/></g>')
item(X0 + 1180, Y3 + 80, 150, 60, '#fff', 'kalender 2019', 15)
num(X0 + 990, Y3 + 70, 16, 'Foto Keluarga Miring', 'Miring 8 derajat. Tiap diluruskan, besoknya miring lagi.')
num(X0 + 1170, Y3 + 70, 17, 'Kalender 2019', 'Gak diganti karena "tanggal merahnya bagus".')
door(X0 + 760, Y3 + 330, True, -1); door(X0 + 440, Y3 + 120, False, 1); door(X0 + 700, Y2 + 520, True, 1); door(X0 + 300, Y2, True, -1); door(X0 + 760, Y1 + 420, True, 1)
win(X0 + 1000, Y3 + 330, 200); win(X0 + 60, Y3 + 330, 300); win(X0, Y2 + 150, 200, False)

Y4 = Y3 + 330
# teras + front yard + fence
tiles(X0, Y4, 1360, 200, '#e6d6b8', '#dccaa8', 50); A(f'<rect x="{X0}" y="{Y4}" width="1360" height="200" fill="none" stroke="#2a1d14" stroke-width="4"/>')
T(X0 + 700, Y4 + 40, 'TERAS', 30, '#2a1d14', True)
for k, c in enumerate(['#c73a32', '#2d72c8', '#c73a32']): item(X0 + 520 + k * 70, Y4 + 80, 55, 55, c, '', 0, 8)
for k in range(9): A(f'<ellipse cx="{X0 + 860 + random.uniform(0, 200):.0f}" cy="{Y4 + 90 + random.uniform(0, 70):.0f}" rx="14" ry="7" fill="#3a2a1e" transform="rotate({random.uniform(0, 180):.0f} {X0 + 960} {Y4 + 120})"/>')
T(X0 + 960, Y4 + 185, 'sandal berserakan (12 kiri, 3 kanan)', 17)
A(f'<circle cx="{X0 + 1250}" cy="{Y4 + 100}" r="34" fill="#d8c49a" stroke="#2a1d14" stroke-width="3"/>'); T(X0 + 1250, Y4 + 160, 'sangkar burung kosong', 15)
num(X0 + 500, Y4 + 70, 18, 'Kursi Plastik Teras', 'Markas pantau motor lewat. Ucup pegang buku catatan plat nomor.')
num(X0 + 1215, Y4 + 70, 19, 'Sangkar Burung Kosong', 'Burungnya kabur 2 tahun lalu. Sangkarnya tetap digantung "buat jaga-jaga".')
for k in range(0, 1360, 34): A(f'<line x1="{X0 + k}" y1="{Y4 + 205}" x2="{X0 + k}" y2="{Y4 + 245}" stroke="#2f3a33" stroke-width="5"/>')
A(f'<line x1="{X0}" y1="{Y4 + 212}" x2="{X0 + 1360}" y2="{Y4 + 212}" stroke="#2f3a33" stroke-width="5"/>'); A(f'<rect x="{X0 + 600}" y="{Y4 + 200}" width="160" height="50" fill="#f4ead2"/>')
T(X0 + 680, Y4 + 285, '▼ GANG MAWAR (Zona Rawan Hihuu)', 26, '#b2271f', True)

# legend
LY = Y4 + 320
A(f'<rect x="40" y="{LY}" width="{W - 80}" height="{H - LY - 30}" rx="16" fill="#fff8e8" stroke="#2a1d14" stroke-width="3"/>')
for i, (n, name, note) in enumerate(NOTES):
    col, row = i % 2, i // 2
    x, y = 70 + col * 760, LY + 50 + row * 0
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">' + ''.join(o) + '</svg>'
rows = ''.join(f'<div class="r"><span class="n">{n}</span><div><b>{name}</b><br><i>{note}</i></div></div>' for n, name, note in NOTES)
html = f'''<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#f4ead2;font-family:'Patrick Hand',sans-serif;color:#2a1d14}} .wrap{{position:relative;width:{W}px}} .leg{{position:absolute;left:70px;top:{LY + 30}px;width:{W - 140}px;display:grid;grid-template-columns:1fr 1fr;gap:10px 36px}}
.r{{display:flex;gap:12px;font-size:21px;line-height:1.2}} .n{{flex:none;width:36px;height:36px;border-radius:50%;background:#e8553a;color:#fff;border:3px solid #2a1d14;display:flex;align-items:center;justify-content:center;font-weight:700}} i{{color:#6a5a4a}}</style></head>
<body><div class="wrap">{svg}<div class="leg">{rows}</div></div></body></html>'''
open('/root/jagang/denah/rumah.html', 'w').write(html)
print(len(NOTES), 'notes', 'legend top', LY)
