# Denah Kampung GajeLu (hand-drawn style SVG -> HTML page rendered to PNG)
import math, random
random.seed(4)
W, H = 1600, 2600
out = []
A = out.append

def wob(pts, k=2.2):
    return ' '.join(f'{x + random.uniform(-k, k):.1f},{y + random.uniform(-k, k):.1f}' for x, y in pts)
def rect(x, y, w, h, fill, stroke='#3a2a1e', sw=3, rot=0, op=1):
    cx, cy = x + w / 2, y + h / 2
    A(f'<polygon points="{wob([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" opacity="{op}" transform="rotate({rot} {cx} {cy})"/>')
def house(x, y, w, h, wall, roof, rot=0):
    rect(x, y, w, h, wall, rot=rot)
    cx, cy = x + w / 2, y + h / 2
    A(f'<g transform="rotate({rot} {cx} {cy})"><polygon points="{wob([(x - 6, y + h * 0.5), (x + w / 2, y - 4), (x + w + 6, y + h * 0.5), (x + w / 2, y + h + 4)], 1.5)}" fill="{roof}" stroke="#3a2a1e" stroke-width="2.5" opacity=".92"/>'
      f'<line x1="{x + w / 2}" y1="{y - 2}" x2="{x + w / 2}" y2="{y + h + 2}" stroke="#3a2a1e" stroke-width="2" opacity=".6"/></g>')
def tree(x, y, r=26, c='#7cae4a'):
    A(f'<circle cx="{x + 4}" cy="{y + 6}" r="{r}" fill="#000" opacity=".12"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="#3a2a1e" stroke-width="2.5"/>'
      f'<circle cx="{x - r * 0.35}" cy="{y - r * 0.3}" r="{r * 0.35}" fill="#fff" opacity=".18"/>')
def palm(x, y):
    for a in range(0, 360, 60):
        ex, ey = x + 34 * math.cos(math.radians(a)), y + 34 * math.sin(math.radians(a))
        A(f'<path d="M{x},{y} Q{(x + ex) / 2 + 8},{(y + ey) / 2 - 8} {ex},{ey}" stroke="#4f8a33" stroke-width="9" fill="none" stroke-linecap="round"/>')
    A(f'<circle cx="{x}" cy="{y}" r="7" fill="#7a5a3a"/>')
def label(x, y, t, size=26, color='#2a1d14', rot=0, bold=False, anchor='middle'):
    A(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-family="Patrick Hand, Kalam, sans-serif" font-weight="{700 if bold else 400}" transform="rotate({rot} {x} {y})">{t}</text>')
def num(x, y, n, c='#e8553a'):
    A(f'<circle cx="{x}" cy="{y}" r="19" fill="{c}" stroke="#2a1d14" stroke-width="2.5"/>')
    label(x, y + 8, str(n), 24, '#fff', bold=True)
def road(pts, w=110, name=None, at=None, rot=0):
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    A(f'<path d="{d}" stroke="#3a2a1e" stroke-width="{w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    A(f'<path d="{d}" stroke="#cfc6b4" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    A(f'<path d="{d}" stroke="#fff8e8" stroke-width="4" stroke-dasharray="26 22" fill="none"/>')
    if name: label(at[0], at[1], name, 30, '#5a4a3a', rot, True)

# ---------- paper ----------
A(f'<rect width="{W}" height="{H}" fill="#f4ead2"/>')
for i in range(260):
    A(f'<circle cx="{random.uniform(0, W):.0f}" cy="{random.uniform(0, H):.0f}" r="{random.uniform(20, 90):.0f}" fill="#d9c49a" opacity="{random.uniform(.03, .08):.2f}"/>')
A(f'<rect x="18" y="18" width="{W - 36}" height="{H - 36}" fill="none" stroke="#3a2a1e" stroke-width="6" rx="18"/>')
# sawah (rice fields) along the left edge, river at the bottom
for r in range(9):
    for c in range(2):
        rect(40 + c * 120, 300 + r * 150, 110, 140, ['#a8cf6a', '#bcd97a', '#94c25a'][(r + c) % 3], sw=2)
        for k in range(5): A(f'<line x1="{50 + c * 120}" y1="{315 + r * 150 + k * 26}" x2="{140 + c * 120}" y2="{315 + r * 150 + k * 26}" stroke="#6f9a3a" stroke-width="2" opacity=".6"/>')
label(165, 1690, 'SAWAH PAK RT', 26, '#3d5a1e', -90, True)
A('<path d="M20,2250 C300,2180 520,2330 800,2260 S1300,2200 1580,2300 L1580,2420 C1300,2330 900,2420 700,2380 S300,2330 20,2400 Z" fill="#8fc7d8" stroke="#3a2a1e" stroke-width="4"/>')
for k in range(8): A(f'<path d="M{120 + k * 180},{2300 + (k % 2) * 20} q20,-10 40,0 t40,0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>')
label(1150, 2345, 'KALI CILIWUNG KW', 30, '#24546a', -3, True)

# ---------- roads ----------
road([(800, 120), (800, 2240)], 120, 'JL. JAGANG RAYA', (858, 1760), 90)
road([(300, 820), (1520, 820)], 90, 'GANG MAWAR', (1230, 790), 0)
road([(300, 1460), (1520, 1460)], 90, 'GANG MELATI', (480, 1432), 0)
road([(800, 1980), (1250, 1980), (1250, 2200)], 80)
label(1060, 1955, 'GANG SEMPIT (MOTOR GAK MUAT)', 22, '#5a4a3a', 0, True)
# Gang Nyasar: an absurd spiral alley
A('<path d="M1250,1880 C1500,1820 1530,2010 1400,2010 C1300,2010 1310,1880 1400,1890 C1460,1900 1455,1960 1405,1955" stroke="#3a2a1e" stroke-width="58" fill="none" stroke-linecap="round"/>'
  '<path d="M1250,1880 C1500,1820 1530,2010 1400,2010 C1300,2010 1310,1880 1400,1890 C1460,1900 1455,1960 1405,1955" stroke="#cfc6b4" stroke-width="50" fill="none" stroke-linecap="round"/>')
label(1400, 1820, 'GANG NYASAR', 24, '#5a4a3a', 0, True); label(1400, 2040, '(masuk sini, keluarnya di sini lagi)', 17, '#7a6a5a')
# speed bumps (polisi tidur bertingkat) + "Zona Rawan Hihuu"
for k in range(7): A(f'<rect x="745" y="{1030 + k * 22}" width="110" height="9" fill="#f2c230" stroke="#3a2a1e" stroke-width="2"/>')
label(940, 1080, 'POLISI TIDUR', 20, '#7a4a10', 0, True); label(940, 1102, 'BERTINGKAT 7', 20, '#7a4a10', 0, True)
for (x, y) in [(690, 640), (900, 1250), (690, 1700)]:
    A(f'<polygon points="{x},{y - 34} {x + 32},{y + 22} {x - 32},{y + 22}" fill="#f2c230" stroke="#2a1d14" stroke-width="3"/>'); label(x, y + 14, '!', 34, '#2a1d14', bold=True)
label(690, 690, 'ZONA RAWAN', 17, '#b2271f', bold=True); label(690, 708, 'HIHUU', 17, '#b2271f', bold=True)

# ---------- places ----------
P = []   # (n, x, y, name, note)
def place(n, x, y, name, note):
    P.append((n, name, note)); num(x, y, n)

# north: masjid + lapangan voli + SD
rect(380, 140, 300, 200, '#e9e2d0'); A('<circle cx="530" cy="240" r="62" fill="#3d8a63" stroke="#3a2a1e" stroke-width="3"/>'); A('<rect x="640" y="120" width="26" height="150" fill="#e9e2d0" stroke="#3a2a1e" stroke-width="3"/>')
place(1, 410, 170, 'Masjid Al-Ikhlas', 'Bedugnya dipakai juga buat sinyal "ada korban lewat".')
rect(940, 140, 320, 190, '#d9c27a'); A('<line x1="1100" y1="140" x2="1100" y2="330" stroke="#fff" stroke-width="5" stroke-dasharray="12 8"/>')
label(1100, 250, 'net = jemuran', 20, '#5a4a3a')
place(2, 965, 165, 'Lapangan Voli', 'Netnya jemuran Bu Wati. Kalau hujan, pertandingan bubar.')
house(1300, 150, 230, 160, '#f2e3c6', '#c0533e'); label(1415, 352, 'SD NUSA INDAH', 22, '#2a1d14', bold=True)
place(3, 1320, 170, 'SD Nusa Indah', 'Tempat Ucup sekolah. Bel sekolahnya bunyinya "HIHUU".')
# west of the main road, between masjid and gang mawar
house(400, 430, 200, 160, '#a9cdb9', '#8e3f27'); tree(650, 470, 30); place(4, 420, 450, 'Rumah Budi', 'Ada kolam lele kecil. Budi pernah mancing pakai kail magnet.')
A('<ellipse cx="500" cy="660" rx="80" ry="40" fill="#8fc7d8" stroke="#3a2a1e" stroke-width="3"/>'); label(500, 668, 'lele', 18, '#24546a')
house(950, 430, 230, 180, '#e8b9aa', '#96432a'); place(5, 970, 450, 'Rumah Reyhan', 'Antenanya 9 biar TV-nya dapet semua channel. Gak ada yang dapet.')
for k in range(9): A(f'<line x1="{990 + k * 18}" y1="420" x2="{990 + k * 18}" y2="370" stroke="#3a2a1e" stroke-width="3"/><line x1="{982 + k * 18}" y1="{378 + (k % 3) * 8}" x2="{998 + k * 18}" y2="{378 + (k % 3) * 8}" stroke="#3a2a1e" stroke-width="3"/>')
house(1250, 440, 260, 220, '#b8c8de', '#a14a2c'); A('<circle cx="1480" cy="460" r="16" fill="#555" stroke="#3a2a1e" stroke-width="2"/>')
place(6, 1270, 460, 'Rumah Adit (2 lantai)', 'Ada teleskop di atap. Dipakai buat ngintip siapa yang mau lewat.')
# crossroads center: pos ronda markas + rumah pak rt + patung peluit
rect(860, 880, 170, 120, '#c8975a'); label(945, 948, 'POS RONDA', 20, '#2a1d14', bold=True)
A('<rect x="1040" y="880" width="22" height="90" rx="10" fill="#7b5233" stroke="#3a2a1e" stroke-width="3"/>'); label(1080, 1020, 'kentongan raksasa', 17, '#5a4a3a')
place(7, 880, 900, 'Pos Ronda (Markas Rahasia)', 'Kelihatannya pos ronda biasa. Aslinya markas Komunitas Hihuu.')
house(1150, 900, 300, 220, '#efd9b4', '#b0532f'); A('<circle cx="1300" cy="1170" r="34" fill="#cfd6d8" stroke="#3a2a1e" stroke-width="3"/><rect x="1328" y="1158" width="52" height="24" rx="10" fill="#cfd6d8" stroke="#3a2a1e" stroke-width="3"/>')
label(1300, 1230, 'patung peluit 3 meter', 18, '#5a4a3a')
place(8, 1170, 920, 'Rumah Pak RT', 'Di halamannya ada patung peluit raksasa. Gak ada yang berani nanya kenapa.')
# Rumah Satria + Warung Mak Wati (west side, gang mawar corner)
house(380, 900, 280, 230, '#f2d38a', '#a4492b'); rect(620, 1000, 90, 130, '#5b8bc0'); label(665, 1160, 'WARUNG', 18, '#2a1d14', bold=True)
place(9, 400, 920, 'Rumah Satria', 'Rumah keluarga MC. Denah lengkapnya ada di gambar kedua.')
place(10, 640, 1020, 'Warung Mak Wati', 'Warung ibunya Satria. Kalau ngutang, Bu Wati langsung tahu dari tatapan.', )
tree(330, 1170, 26)
# between gang mawar and gang melati, east: kelontong, bengkel, pangkalan ojek
house(950, 1180, 180, 150, '#c4c09a', '#8e3f27'); place(11, 965, 1200, 'Toko Kelontong "Serba Ada"', 'Serba ada, kecuali yang kamu cari.')
rect(860, 1340, 200, 90, '#7d8590'); A('<circle cx="900" cy="1385" r="18" fill="#222"/><circle cx="1000" cy="1385" r="18" fill="#222"/>')
place(12, 880, 1355, 'Bengkel "Spesialis Standar"', 'Satu-satunya bengkel yang cuma bisa benerin standar motor.')
house(400, 1220, 220, 170, '#d9c8a6', '#a4492b'); place(13, 420, 1240, 'Pangkalan Ojek Pengkolan', 'Abang ojeknya sudah kebal. Tiap lewat, standarnya diikat tali rafia.')
# south of gang melati: pohon mangga keramat, rumah kosong, kandang ayam, lapangan badminton, bakso
tree(470, 1640, 70, '#5c9a3a'); for_ = [A(f'<circle cx="{470 + random.uniform(-45, 45):.0f}" cy="{1640 + random.uniform(-45, 45):.0f}" r="9" fill="#f2c230" stroke="#3a2a1e" stroke-width="2"/>') for _ in range(9)]
place(14, 420, 1590, 'Pohon Mangga Keramat', 'Ada tulisan "DILARANG NGAMBIL MANGGA - PAK RT". Mangganya plastik.')
house(1150, 1580, 240, 200, '#9a9a9a', '#5a5a5a', rot=4); label(1270, 1810, '(rumah kosong)', 18, '#5a4a3a')
place(15, 1170, 1600, 'Rumah Kosong "Angker"', 'Katanya angker. Aslinya tempat Budi nyimpen stok teriakan.')
rect(960, 1590, 110, 80, '#d8b27a'); place(16, 975, 1605, 'Kandang Ayam "Alarm RT"', 'Ayam jagonya berkokok tiap ada motor lewat, bukan tiap pagi.')
rect(380, 1810, 280, 140, '#8bbf6a'); A('<line x1="520" y1="1810" x2="520" y2="1950" stroke="#fff" stroke-width="5"/>')
place(17, 400, 1830, 'Lapangan Badminton', 'Garisnya digambar pakai kapur tulis. Hilang tiap hujan.')
A('<rect x="960" y="1760" width="100" height="60" rx="8" fill="#2c6db5" stroke="#3a2a1e" stroke-width="3"/><circle cx="975" cy="1828" r="12" fill="#222"/><circle cx="1045" cy="1828" r="12" fill="#222"/>')
place(18, 975, 1775, 'Spot Bakso Mang Udin', 'Mangkal jam 4 sore, pas jam rawan Hihuu.')
# leaning electric pole + bamboo bridge + ojek of tiang
A('<line x1="700" y1="1300" x2="760" y2="1230" stroke="#6d6d6d" stroke-width="10" stroke-linecap="round"/>'); place(19, 690, 1320, 'Tiang Listrik Miring 45°', 'Miring sejak 2009. Sudah jadi landmark.')
for k in range(9): A(f'<line x1="{560 + k * 14}" y1="2210" x2="{560 + k * 14}" y2="2420" stroke="#b08a52" stroke-width="10"/>')
A('<rect x="550" y="2240" width="140" height="150" fill="none" stroke="#3a2a1e" stroke-width="3"/>'); place(20, 540, 2230, 'Jembatan Bambu Goyang', 'Goyang sendiri walau gak ada yang lewat.')
house(1280, 2040, 200, 140, '#e2c3b0', '#8e3f27'); place(21, 1300, 2060, 'Rumah Wowo Lama (Gudang Tabung Gas)', 'Gudang koleksi tabung gas Pak Wowo. Jangan nyalain korek di sini.')
# palms + trees scattered
for (x, y) in [(330, 760), (720, 360), (1520, 760), (1520, 1520), (330, 2060), (1180, 2200), (720, 1900)]: palm(x, y)
for (x, y, r) in [(1460, 640, 24), (690, 560, 22), (1460, 1100, 26), (700, 2120, 24), (1100, 1450, 0)]:
    if r: tree(x, y, r)

# ---------- title, compass, legend ----------
A('<rect x="60" y="40" width="760" height="70" rx="14" fill="#2e7d4f" stroke="#2a1d14" stroke-width="4"/>')
label(440, 92, 'DENAH KAMPUNG GAJELU', 46, '#fff', bold=True)
label(1180, 92, 'RT 03 / RW 05 • skala: kira-kira', 26, '#5a4a3a')
A('<g transform="translate(1480,250)"><circle r="46" fill="#fff8e8" stroke="#2a1d14" stroke-width="3"/><polygon points="0,-40 10,0 0,8 -10,0" fill="#e8553a" stroke="#2a1d14" stroke-width="2"/><polygon points="0,40 10,0 0,-8 -10,0" fill="#fff" stroke="#2a1d14" stroke-width="2"/></g>')
label(1480, 192, 'U', 26, '#2a1d14', bold=True)
legend_y = 2440
A(f'<rect x="40" y="{legend_y}" width="{W - 80}" height="{H - legend_y - 40}" rx="14" fill="#fff8e8" stroke="#2a1d14" stroke-width="3" opacity=".95"/>')
label(70, legend_y + 34, 'Lihat daftar lengkap di halaman keterangan', 22, '#5a4a3a', anchor='start')
label(70, legend_y + 70, '! = Zona Rawan Hihuu (jangan nurunin kaki ke standar)', 24, '#b2271f', anchor='start', bold=True)

svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">' + ''.join(out) + '</svg>'
open('/root/jagang/denah/peta_kampung.svg', 'w').write(svg)
# legend page (numbers + absurd notes)
rows = ''.join(f'<div class="r"><span class="n">{n}</span><div><b>{name}</b><br><i>{note}</i></div></div>' for n, name, note in P)
html = f'''<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap" rel="stylesheet">
<style>body{{margin:0;background:#f4ead2;font-family:'Patrick Hand',sans-serif;color:#2a1d14}} .p{{width:1600px;padding:50px 70px;box-sizing:border-box}}
h1{{background:#2e7d4f;color:#fff;display:inline-block;padding:10px 28px;border-radius:14px;border:4px solid #2a1d14;font-size:46px;margin:0 0 30px}}
.g{{display:grid;grid-template-columns:1fr 1fr;gap:18px 40px}} .r{{display:flex;gap:16px;font-size:27px;line-height:1.25}} .n{{flex:none;width:44px;height:44px;border-radius:50%;background:#e8553a;color:#fff;border:3px solid #2a1d14;display:flex;align-items:center;justify-content:center;font-weight:700}}
i{{color:#6a5a4a}}</style></head><body><div class="p"><h1>KETERANGAN DENAH KAMPUNG GAJELU</h1><div class="g">{rows}</div></div></body></html>'''
open('/root/jagang/denah/keterangan.html', 'w').write(html)
open('/root/jagang/denah/peta.html', 'w').write(f'<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap" rel="stylesheet"><style>body{{margin:0}}</style></head><body>{svg}</body></html>')
print(len(P), 'places')
