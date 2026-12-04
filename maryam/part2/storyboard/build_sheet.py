import re,glob,html,shutil,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
srt=open('/root/.claude/uploads/2c6c7474-7012-5cc4-aac4-c8ba2d488067/86306f54-Maryam_part_2.srt',encoding='utf8').read().strip().split('\n\n')
ts=lambda x:(lambda h,m,r:int(h)*3600+int(m)*60+int(r[:2])+int(r[3:])/1000)(*x.split(':'))
cues=[(ts(b.split('\n')[1].split(' --> ')[0]),ts(b.split('\n')[1].split(' --> ')[1]),' '.join(b.split('\n')[2:])) for b in srt]
START=[0,5.7,13.7,18.2,22.9,28.0,32.8,38.2,45.0,50.1,53.3,58.6,64.6,74.0];END=START[1:]+[80.3]
info=[("Kurma Maryam, aliran air, merpati, sosok berjilbab dari belakang","Crane naik: mulai rendah, naik dan mundur","hembusan lembut"),
("Panggung bertingkat, bintang emas, sosok berjilbab memandang dari belakang","Orbit ±60° sambil mendekat","flap kecil berurutan"),
("Tiga pilar: bulan sabit (iman), tetes air (kesucian), tasbih (ibadah)","Truck: bergeser lurus ke samping","slot kertas"),
("Bintang besar menjulang di atas satu sosok","Tilt naik: dari sosok ke bintang","whoosh halus"),
("Sujud di atas sajadah, lampu gantung, dilihat dari atas","Top-down, berputar pelan","kibasan kain"),
("Mushaf terbuka di rehal, berkas cahaya pucat","Push-in: dari jauh mendekat ke mushaf","flip halaman"),
("Spanduk bismillah dan QS. Ali ‘Imran: 43 di antara dua tiang","Pan rendah kiri ke kanan","slot kertas"),
("Ayat Arab pada medali bintang emas, malam penuh bintang","Pull-back: dari dekat mundur menampakkan medali","flip halus"),
("Lorong lengkung, barisan sujud di atas sajadah","Dolly rendah menyusuri lorong","lipat halus"),
("Saf rukuk di depan dinding dan mihrab","Rack lateral kiri ke kanan, sudut tinggi","flap kecil"),
("Jalan berzaitun menuju relung bercahaya","Busur: kamera mengikuti jalan","hembusan pelan"),
("Fondasi batu KETAATAN dan IBADAH menopang masjid mungil","Orbit lebar ±45°","tiga flip halus"),
("Rumah, buku, kendi, pelita, sujud: perempuan dengan banyak peran","Crane turun dari atas","flap kecil"),
("Fajar: matahari terbit di balik kubah, merpati, tiga pelita","Pull-back sambil naik (crane)","musik memudar")]
fs=sorted(glob.glob('part2/film/stills/t*.png'),key=lambda p:float(re.findall(r't([\d.]+)\.png',p)[0]))
os.makedirs('part2/storyboard/img',exist_ok=True)
cells=''
for i in range(14):
    for k,nm in enumerate(['a','m','z']): shutil.copy(fs[i*3+k],f'part2/storyboard/img/{i+1:02d}{nm}.png')
    t=(START[i]+END[i])/2
    capt=' '.join(c[2] for c in cues if c[1]>t-0.3 and c[0]<t+2.6)[:90];ar=bool(re.search('[؀-ۿ]',capt))
    a=START[i];e=END[i]
    cells+=f'<div class="cell"><div class="panel"><img src="img/{i+1:02d}m.png"><div class="cap {"ar" if ar else ""}">{html.escape(capt)}</div></div><div class="th"><div><img src="img/{i+1:02d}a.png"><span>awal</span></div><div><img src="img/{i+1:02d}z.png"><span>akhir</span></div></div><div class="info"><b>{i+1}. {int(a//60)}:{a%60:04.1f} – {int(e//60)}:{e%60:04.1f}</b><br>{info[i][0]}<i>Kamera: {info[i][1]}</i><i>SFX: {info[i][2]}</i></div></div>'
page=f'''<!doctype html><meta charset=utf8><style>@font-face{{font-family:Amiri;src:url(../film/vendor/amiri.woff2)}}body{{margin:0;background:#2b2433;color:#f3e9d2;font-family:'DejaVu Sans',sans-serif}}h1{{margin:0;padding:26px 34px 4px;font-size:32px}}.sub{{padding:0 34px 18px;font-size:16px;opacity:.8}}.grid{{display:grid;grid-template-columns:repeat(5,360px);gap:26px 24px;padding:0 34px 34px}}.panel{{position:relative;width:360px;height:640px;border-radius:6px;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.5)}}.panel img{{width:360px;height:640px;display:block}}.cap{{position:absolute;left:22px;right:22px;bottom:62px;background:rgba(21,15,34,.8);border-radius:10px;padding:8px 10px;text-align:center;font-weight:bold;font-size:16px;line-height:1.3;color:#fff6e0}}.cap.ar{{font-family:Amiri,serif;font-size:21px}}.th{{display:flex;gap:4px;margin-top:6px}}.th div{{position:relative;width:178px;height:316px;border-radius:4px;overflow:hidden}}.th img{{width:178px;height:316px;display:block}}.th span{{position:absolute;left:6px;top:6px;background:rgba(21,15,34,.75);font-size:11px;padding:2px 6px;border-radius:4px}}.info{{padding:8px 4px;font-size:13px;line-height:1.4}}.info b{{color:#ffd88a}}.info i{{display:block;opacity:.75;font-style:normal;margin-top:2px}}.legend{{background:#3a3043;border-radius:8px;padding:16px;font-size:13.5px;line-height:1.6;align-self:start}}.legend h3{{margin:0 0 6px;color:#ffd88a}}</style><h1>Storyboard — Sayyidah Maryam (Part 2)</h1><div class="sub">Still asli papercraft pop-up · 9:16 · caption dari SRT · panel besar = tengah shot, dua gambar kecil = awal dan akhir gerak kamera</div><div class="grid">{cells}<div class="legend"><h3>Variasi dari Part 1</h3>• 14 diorama baru: kurma, zaitun, merpati, pilar, rehal, medali bintang, sajadah, lorong lengkung, saf rukuk, jalan, fondasi batu<br>• Gerak kamera berbeda di tiap shot: crane naik/turun, orbit, truck, tilt, top-down, push-in, pull-back, pan rendah, dolly rendah, rack, busur<br>• Palet lebih terang: hijau oase, teal, krem, peach, dengan satu adegan malam untuk ayat</div></div>'''
open('part2/storyboard/sheet.html','w',encoding='utf8').write(page)
