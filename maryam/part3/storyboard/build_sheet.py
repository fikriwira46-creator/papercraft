import re,glob,html,shutil,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..')
srt=open('/root/.claude/uploads/2c6c7474-7012-5cc4-aac4-c8ba2d488067/83e6763c-Maryam_part_3.srt',encoding='utf8').read().strip().split('\n\n')
ts=lambda x:(lambda h,m,r:int(h)*3600+int(m)*60+int(r[:2])+int(r[3:])/1000)(*x.split(':'))
cues=[(ts(b.split('\n')[1].split(' --> ')[0]),ts(b.split('\n')[1].split(' --> ')[1]),' '.join(b.split('\n')[2:])) for b in srt]
START=[0,4.2,10.1,15.3,18.3,22.4,27.4,31.9,36.0,39.3,44.7,49.0,54.9,61.5,66.0];END=START[1:]+[71.95]
info=[("Persimpangan jalan dengan papan penunjuk arah dan pagar tanaman, satu sosok kecil","Crane naik pelan","hembusan lembut"),
("Tiga plakat: bulan sabit (iman), koin (amal), gulungan (perintah)","Truck pelan ke samping","slot kertas"),
("Taman cerah, payung, kupu-kupu kertas, matahari","Push-in pelan","flap kecil"),
("Badai: awan gelap, hujan dan petir menutup taman yang sama","Pull-back pelan","kibasan kain"),
("Gelembung pikiran matahari dicoret silang di atas mushaf terbuka","Orbit pelan","flip halaman"),
("Pohon dengan akar yang dalam (potongan tanah), sosok berdiri dan bersujud","Tilt naik pelan","slot kertas"),
("Tangga ketaatan menuju lentera, satu sosok mendaki","Diagonal naik pelan","lipat halus"),
("Gerbang terbuka bercahaya dan gerbang tertutup terpalang","Pan pelan kiri ke kanan","flip halus"),
("Laut tenang, perahu kecil, matahari rendah","Orbit pelan","hembusan pelan"),
("Laut badai: ombak tinggi, hujan, perahu terombang-ambing","Push-in pelan","flap kecil"),
("Prasasti batu bertuliskan “مريم” emas","Crane turun pelan","tiga flip halus"),
("Lingkar cahaya di atas sosok berjilbab dan mushaf terbuka","Orbit pelan","slot kertas"),
("Tirai cadar mengelilingi satu lili putih di atas undakan","Dolly pelan","flap kecil"),
("Lilin di dalam lentera kaca, angin berputar di sekelilingnya","Push-in pelan","kibasan kain"),
("Kurma condong ditiup angin, awan gelap, lentera menyala, tanda tanya","Pull-back sambil naik, pelan","musik memudar")]
fs=sorted(glob.glob('part3/film/stills/t*.png'),key=lambda p:float(re.findall(r't([\d.]+)\.png',p)[0]))
os.makedirs('part3/storyboard/img',exist_ok=True)
cells=''
for i in range(15):
    for k,nm in enumerate(['a','m','z']): shutil.copy(fs[i*3+k],f'part3/storyboard/img/{i+1:02d}{nm}.png')
    t=(START[i]+END[i])/2
    capt=' '.join(c[2] for c in cues if c[1]>t-0.3 and c[0]<t+2.6)[:90];ar=bool(re.search('[؀-ۿ]',capt))
    a=START[i];e=END[i]
    cells+=f'<div class="cell"><div class="panel"><img src="img/{i+1:02d}m.png"><div class="cap {"ar" if ar else ""}">{html.escape(capt)}</div></div><div class="th"><div><img src="img/{i+1:02d}a.png"><span>awal</span></div><div><img src="img/{i+1:02d}z.png"><span>akhir</span></div></div><div class="info"><b>{i+1}. {int(a//60)}:{a%60:04.1f} – {int(e//60)}:{e%60:04.1f}</b><br>{info[i][0]}<i>Kamera: {info[i][1]}</i><i>SFX: {info[i][2]}</i></div></div>'
page=f'''<!doctype html><meta charset=utf8><style>@font-face{{font-family:Amiri;src:url(../film/vendor/amiri.woff2)}}body{{margin:0;background:#2b2433;color:#f3e9d2;font-family:'DejaVu Sans',sans-serif}}h1{{margin:0;padding:26px 34px 4px;font-size:32px}}.sub{{padding:0 34px 18px;font-size:16px;opacity:.8}}.grid{{display:grid;grid-template-columns:repeat(5,360px);gap:26px 24px;padding:0 34px 34px}}.panel{{position:relative;width:360px;height:640px;border-radius:6px;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.5)}}.panel img{{width:360px;height:640px;display:block}}.cap{{position:absolute;left:22px;right:22px;bottom:62px;background:rgba(21,15,34,.8);border-radius:10px;padding:8px 10px;text-align:center;font-weight:bold;font-size:16px;line-height:1.3;color:#fff6e0}}.cap.ar{{font-family:Amiri,serif;font-size:21px}}.th{{display:flex;gap:4px;margin-top:6px}}.th div{{position:relative;width:178px;height:316px;border-radius:4px;overflow:hidden}}.th img{{width:178px;height:316px;display:block}}.th span{{position:absolute;left:6px;top:6px;background:rgba(21,15,34,.75);font-size:11px;padding:2px 6px;border-radius:4px}}.info{{padding:8px 4px;font-size:13px;line-height:1.4}}.info b{{color:#ffd88a}}.info i{{display:block;opacity:.75;font-style:normal;margin-top:2px}}.legend{{background:#3a3043;border-radius:8px;padding:16px;font-size:13.5px;line-height:1.6;align-self:start}}.legend h3{{margin:0 0 6px;color:#ffd88a}}</style><h1>Storyboard — Sayyidah Maryam (Part 3)</h1><div class="sub">Still asli papercraft pop-up · 9:16 · caption dari SRT · panel besar = tengah shot, dua gambar kecil = awal dan akhir gerak kamera</div><div class="grid">{cells}<div class="legend"><h3>Variasi baru</h3>• 15 diorama baru: persimpangan, plakat, payung dan kupu-kupu, badai dan petir, gelembung pikiran, pohon berakar, tangga, dua gerbang, laut tenang dan badai, prasasti, lingkar cahaya, tirai cadar, lilin, kurma tertiup angin<br>• Kamera lambat dan tenang di setiap shot (perubahan kecil, easing halus), gerak berbeda: crane, truck, push-in, pull-back, orbit, tilt, diagonal, pan, dolly<br>• Motion papercraft tetap: potongan terlipat naik dari lantai saat pergantian shot</div></div>'''
open('part3/storyboard/sheet.html','w',encoding='utf8').write(page)
