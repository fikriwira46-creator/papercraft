import re,glob,html,shutil,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
srt=open('part5/Daeng_aqil_part_5.srt',encoding='utf8').read().strip().split('\n\n')
ts=lambda x:(lambda h,m,r:int(h)*3600+int(m)*60+int(r[:2])+int(r[3:])/1000)(*x.split(':'))
cues=[(ts(b.split('\n')[1].split(' --> ')[0]),ts(b.split('\n')[1].split(' --> ')[1]),' '.join(b.split('\n')[2:])) for b in srt]
START=[0,2.4,7.2,15.3,19.1,25.2,32.65,37.7,42.9,45.95,52.6,57.1,60.9,65.7,69.9,73.9,79.9,84.05,86.6];END=START[1:]+[91.6]
info=[("Pernah melakukan kesalahan: lembar tulisan ternoda tinta, botol tinta tumpah, lalu silang merah mendarat di atasnya","Push-in pelan","flip kertas + silang mendarat"),
("Merasa tidak berharga: sosok kecil di bawah awan hujan, label “NILAI 0” berayun. Bintang emas di punggungnya tetap ada","Truck pelan ke kanan","flap lembut"),
("SIAPA KITA dan PERILAKU KITA adalah dua hal berbeda: jendela emas berisi sosok berbintang, lalu jendela biru terbuka dan jejak kaki muncul satu per satu","Geser kiri ke kanan sambil menjauh","slot kertas + langkah halus"),
("Perilaku bisa salah: kendi goyang, terguling dari dudukan, lalu retak","Orbit pelan","flap kecil saat kendi jatuh"),
("Tidak didesain seperti malaikat: rancangan (blueprint) MANUSIA, pensil, penggaris. Bintang menyala di dada rancangan. Malaikat tidak divisualkan","Tilt turun pelan","lipat halus + gelombang kedua"),
("Kesalahan tidak menghapus kemuliaan: awan gelap menepi, matahari emas berputar muncul di baliknya","Crane turun pelan","hembusan kertas saat awan bergeser"),
("Seringkali kita menganggap: cermin retak menampilkan bayangan gelap dan patah, padahal bintangnya tetap terang","Orbit pelan","flap kecil"),
("Perilaku dianggap menentukan harga diri: timbangan miring, balok SALAH dan GAGAL melawan bintang","Pull-back pelan","slot kertas saat balok jatuh"),
("Keyakinan yang keliru: label “NILAI DIRI = PERILAKU” kena stempel KELIRU","Push-in pelan","stempel kertas lembut"),
("QS. Al-Isra ayat 70: masjid malam berbulan sabit, mushaf di atas rehal, dua lentera; nama surat berdiri saat disebut","Crane turun pelan","flip halaman + gelombang kedua"),
("Ayat: وَلَقَدْ كَرَّمْنَا بَنِي آدَمَ pada roset bertingkat yang berputar pelan","Busur naik pelan","slot kertas halus"),
("Telah memuliakan anak cucu Adam: kakek, laki-laki, perempuan, anak-anak berdiri bergantian di bawah pelangi, semua memakai bintang yang sama","Pull-back pelan","flap kecil berurutan"),
("Coba perhatikan ayatnya: kaca pembesar bergeser menyusuri halaman ayat","Truck pelan ke kiri","lipat halus"),
("Bukan SEDANG, bukan AKAN: dua papan disilang lalu terlipat jatuh, medali emas naik","Naik dan mendekat, pelan","flap jatuh lembut"),
("Allah mengatakan TELAH memuliakan: medali besar berputar, tiga sosok berdiri di bawahnya","Pull-back pelan","slot kertas"),
("Sejak awal kita mulia: tunas kecil berubah menjadi pohon besar berbuah emas","Crane naik pelan","flap besar lembut saat pohon naik"),
("Ketika melakukan kesalahan: kendi retak dan pecahannya, sosok berdiri di sampingnya, bintang tetap menyala","Dolly pelan","flap kecil"),
("Yang diperbaiki perilakunya: retakan kendi diisi emas dengan kuas","Push-in pelan","sapuan kertas halus"),
("Bukan merendahkan diri: sosok berdiri tegak di atas bukit, matahari besar, bintang membesar, merpati dan bunga bermekaran","Pull-back naik pelan","flap kecil, musik memudar")]
fs=sorted(glob.glob('part5/film/stills/t*.png'),key=lambda p:float(re.findall(r't([\d.]+)\.png',p)[0]))
os.makedirs('part5/storyboard/img',exist_ok=True)
cells=''
for i in range(19):
    for k,nm in enumerate(['a','m','z']): shutil.copy(fs[i*3+k],f'part5/storyboard/img/{i+1:02d}{nm}.png')
    t=float(re.findall(r't([\d.]+)\.png',fs[i*3+1])[0])
    capt=' '.join(c[2] for c in cues if c[1]>t-0.02 and c[0]<=t+1.0)[:90];ar=bool(re.search('[؀-ۿ]',capt))
    a=START[i];e=END[i]
    cells+=f'<div class="cell"><div class="panel"><img src="img/{i+1:02d}m.png"><div class="cap {"ar" if ar else ""}">{html.escape(capt)}</div></div><div class="th"><div><img src="img/{i+1:02d}a.png"><span>awal</span></div><div><img src="img/{i+1:02d}z.png"><span>akhir</span></div></div><div class="info"><b>{i+1}. {int(a//60)}:{a%60:04.1f} – {int(e//60)}:{e%60:04.1f}</b><br>{info[i][0]}<i>Kamera: {info[i][1]}</i><i>SFX: {info[i][2]}</i></div></div>'
page=f'''<!doctype html><meta charset=utf8><style>@font-face{{font-family:Amiri;src:url(../film/vendor/amiri.woff2)}}body{{margin:0;background:#2b2433;color:#f3e9d2;font-family:'DejaVu Sans',sans-serif}}h1{{margin:0;padding:26px 34px 4px;font-size:32px}}.sub{{padding:0 34px 18px;font-size:16px;opacity:.8}}.grid{{display:grid;grid-template-columns:repeat(5,360px);gap:26px 24px;padding:0 34px 34px}}.panel{{position:relative;width:360px;height:640px;border-radius:6px;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.5)}}.panel img{{width:360px;height:640px;display:block}}.cap{{position:absolute;left:22px;right:22px;bottom:62px;background:rgba(21,15,34,.8);border-radius:10px;padding:8px 10px;text-align:center;font-weight:bold;font-size:16px;line-height:1.3;color:#fff6e0}}.cap.ar{{font-family:Amiri,serif;font-size:21px}}.th{{display:flex;gap:4px;margin-top:6px}}.th div{{position:relative;width:178px;height:316px;border-radius:4px;overflow:hidden}}.th img{{width:178px;height:316px;display:block}}.th span{{position:absolute;left:6px;top:6px;background:rgba(21,15,34,.75);font-size:11px;padding:2px 6px;border-radius:4px}}.info{{padding:8px 4px;font-size:13px;line-height:1.4}}.info b{{color:#ffd88a}}.info i{{display:block;opacity:.75;font-style:normal;margin-top:2px}}.legend{{background:#3a3043;border-radius:8px;padding:16px;font-size:13.5px;line-height:1.6;align-self:start}}.legend h3{{margin:0 0 6px;color:#ffd88a}}</style><h1>Storyboard — Jangan Merendahkan Diri (Part 5, QS. Al-Isra: 70)</h1><div class="sub">Still asli papercraft pop-up · 9:16 · caption dari transkrip VO · panel besar = tengah shot, dua gambar kecil = awal dan akhir gerak kamera</div><div class="grid">{cells}<div class="legend"><h3>Yang baru di Part 5</h3>• 19 diorama baru dengan latar panggung bergambar penuh, warna berbeda tiap shot<br>• <b>Mekanisme bergerak</b>: hujan turun, label berayun, kendi terguling, timbangan miring, awan menepi, kaca pembesar bergeser, roset dan matahari berputar, papan terlipat jatuh, tunas menjadi pohon<br>• <b>Benang merah</b>: bintang emas di punggung setiap orang = kemuliaan. Bintang tidak pernah hilang, walaupun orangnya berbuat salah<br>• Judul besar dari potongan kertas agar pesannya cepat terbaca<br>• Kamera tetap pelan, gerak berbeda tiap shot<br>• Musik lebih pelan dari Part 4<br>• Tanpa wajah, malaikat tidak divisualkan</div></div>'''
open('part5/storyboard/sheet.html','w',encoding='utf8').write(page)
