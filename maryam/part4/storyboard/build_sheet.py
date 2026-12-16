import re,glob,html,shutil,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
srt=open('/root/.claude/uploads/2c6c7474-7012-5cc4-aac4-c8ba2d488067/b76de7f3-Daeng_aqil_part_4.srt',encoding='utf8').read().strip().split('\n\n')
ts=lambda x:(lambda h,m,r:int(h)*3600+int(m)*60+int(r[:2])+int(r[3:])/1000)(*x.split(':'))
cues=[(ts(b.split('\n')[1].split(' --> ')[0]),ts(b.split('\n')[1].split(' --> ')[1]),' '.join(b.split('\n')[2:])) for b in srt]
START=[0,3.1,8.6,17.4,23.3,30.7,35.2,41.0,46.2,54.8,59.5,63.4,68.0,74.2,80.6,88.4];END=START[1:]+[92.9]
info=[("Judul: plakat “UJIAN PERTAMA” di depan relung malam berbulan sabit, dua lentera","Push-in pelan","flip halus"),
("Kedatangan Jibril, ditampilkan hanya sebagai tiang cahaya dan sayap cahaya; sosok berjilbab dari belakang","Tilt naik pelan, dari sosok ke cahaya","hembusan lembut"),
("“Jibril berkata”: ayat Maryam 19 pada lengkung bertingkat; berkas cahaya dan bintang naik di tengah shot","Busur pelan","slot kertas + flap gelombang kedua"),
("Utusan Tuhanmu membawa anugerah: gulungan bersegel dengan sayap cahaya, pita emas, merpati","Crane turun pelan","flip halaman"),
("Anak laki-laki yang suci: lili putih besar mekar di depan matahari; barisan lili menyusul","Push-in rendah pelan","flap kecil + gelombang kedua"),
("Maryam sangat kaget: kartu letupan, lengkung cahaya, merpati di sekeliling sosok","Pull-back pelan","kibasan lembut"),
("“Bagaimana mungkin…”: kartu tanda tanya mengelilingi sosok sendirian, bulan sabit","Truck pelan kanan ke kiri","flap kecil"),
("Maryam bertanya kepada Jibril: lengkung kata naik di antara sosok dan cahaya","Orbit pelan","hembusan pelan"),
("Ayat Maryam 19:20 pada medali bintang malam; lentera menyala bertahap","Naik dan mendekat, pelan","slot kertas + gelombang kedua"),
("Buaian kosong berkerudung di bawah tanda tanya lembut","Dolly in pelan","lipat halus"),
("“Tidak pernah disentuh”: taman bertembok, gerbang tertutup, satu lili aman di dalam","Crane tinggi turun pelan","flip halus"),
("“Aku bukan pezina”: tirai cadar, plakat “وَلَمْ أَكُ بَغِيًّا”, merpati dan lili","Pan pelan","flap kecil"),
("Takut fitnah kaumnya: atap kota di bawah awan gelap, pusaran bisikan datang","Pull-back sambil naik, pelan","kibasan kain + gelombang kedua"),
("Dikenal taat beribadah: mihrab berlapis, lampu, sujud di atas sajadah","Push-in rendah pelan","slot kertas"),
("Keluarga saleh: rumah, zaitun, kurma, tiga sosok; lentera menyala bertahap","Orbit lebar pelan","flap kecil + gelombang kedua"),
("“Tapi kemudian…”: jalan menuju matahari rendah, sosok berjalan menjauh, “BERSAMBUNG…”","Crane naik dan mundur, pelan","musik memudar")]
fs=sorted(glob.glob('part4/film/stills/t*.png'),key=lambda p:float(re.findall(r't([\d.]+)\.png',p)[0]))
os.makedirs('part4/storyboard/img',exist_ok=True)
cells=''
for i in range(16):
    for k,nm in enumerate(['a','m','z']): shutil.copy(fs[i*3+k],f'part4/storyboard/img/{i+1:02d}{nm}.png')
    t=(START[i]+END[i])/2
    capt=' '.join(c[2] for c in cues if c[1]>t-0.3 and c[0]<t+2.6)[:90];ar=bool(re.search('[؀-ۿ]',capt))
    a=START[i];e=END[i]
    cells+=f'<div class="cell"><div class="panel"><img src="img/{i+1:02d}m.png"><div class="cap {"ar" if ar else ""}">{html.escape(capt)}</div></div><div class="th"><div><img src="img/{i+1:02d}a.png"><span>awal</span></div><div><img src="img/{i+1:02d}z.png"><span>akhir</span></div></div><div class="info"><b>{i+1}. {int(a//60)}:{a%60:04.1f} – {int(e//60)}:{e%60:04.1f}</b><br>{info[i][0]}<i>Kamera: {info[i][1]}</i><i>SFX: {info[i][2]}</i></div></div>'
page=f'''<!doctype html><meta charset=utf8><style>@font-face{{font-family:Amiri;src:url(../film/vendor/amiri.woff2)}}body{{margin:0;background:#2b2433;color:#f3e9d2;font-family:'DejaVu Sans',sans-serif}}h1{{margin:0;padding:26px 34px 4px;font-size:32px}}.sub{{padding:0 34px 18px;font-size:16px;opacity:.8}}.grid{{display:grid;grid-template-columns:repeat(5,360px);gap:26px 24px;padding:0 34px 34px}}.panel{{position:relative;width:360px;height:640px;border-radius:6px;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.5)}}.panel img{{width:360px;height:640px;display:block}}.cap{{position:absolute;left:22px;right:22px;bottom:62px;background:rgba(21,15,34,.8);border-radius:10px;padding:8px 10px;text-align:center;font-weight:bold;font-size:16px;line-height:1.3;color:#fff6e0}}.cap.ar{{font-family:Amiri,serif;font-size:21px}}.th{{display:flex;gap:4px;margin-top:6px}}.th div{{position:relative;width:178px;height:316px;border-radius:4px;overflow:hidden}}.th img{{width:178px;height:316px;display:block}}.th span{{position:absolute;left:6px;top:6px;background:rgba(21,15,34,.75);font-size:11px;padding:2px 6px;border-radius:4px}}.info{{padding:8px 4px;font-size:13px;line-height:1.4}}.info b{{color:#ffd88a}}.info i{{display:block;opacity:.75;font-style:normal;margin-top:2px}}.legend{{background:#3a3043;border-radius:8px;padding:16px;font-size:13.5px;line-height:1.6;align-self:start}}.legend h3{{margin:0 0 6px;color:#ffd88a}}</style><h1>Storyboard — Sayyidah Maryam (Part 4)</h1><div class="sub">Still asli papercraft pop-up · 9:16 · caption dari SRT · panel besar = tengah shot, dua gambar kecil = awal dan akhir gerak kamera</div><div class="grid">{cells}<div class="legend"><h3>Yang baru di Part 4</h3>• 16 diorama baru: tiang dan sayap cahaya (Jibril hanya sebagai cahaya), gulungan bersegel, lili besar, kartu letupan, tanda tanya, medali ayat, buaian, taman bertembok, tirai cadar, kota berawan, mihrab bersajadah, rumah keluarga, jalan senja<br>• <b>Gelombang kedua</b>: pada shot panjang (3, 5, 9, 13, 15) potongan baru naik di tengah shot, SFX ikut di saat itu<br>• Kamera tetap pelan dengan gerak berbeda tiap shot<br>• Musik dan SFX lebih pelan dari Part 3</div></div>'''
open('part4/storyboard/sheet.html','w',encoding='utf8').write(page)
