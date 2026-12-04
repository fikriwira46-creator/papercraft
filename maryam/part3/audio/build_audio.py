import numpy as np, subprocess, wave, sys
SR = 48000
VO_IN = '/root/.claude/uploads/2c6c7474-7012-5cc4-aac4-c8ba2d488067/24810b59-Maryam_part_3.MP3'
START = [0, 4.2, 10.1, 15.3, 18.3, 22.4, 27.4, 31.9, 36.0, 39.3, 44.7, 49.0, 54.9, 61.5, 66.0]
def ff(*a): subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
def read(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def write(path, x):
    x = np.clip(x, -1, 1); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
# 1. VO: the reference level, -16 LUFS
ff('-i', VO_IN, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', str(SR), '-ac', '2', 'vo.wav')
vo = read('vo.wav'); N = len(vo) + SR * 2; t = np.arange(N) / SR
vo = np.vstack([vo, np.zeros((N - len(vo), 2))]); dur = len(vo) / SR - 2
rng = np.random.default_rng(21)
# 2. music: a slow ambient pad (Dm / Bb / Gm / A drone chords) with sparse soft bells on a D hijaz-like scale
def tone(f, t, harm=(1, .45, .2, .1)):
    return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate(harm))
chords = [[82.41, 164.81, 246.94, 329.63], [130.81, 196.0, 261.63, 329.63], [98.0, 196.0, 246.94, 293.66], [73.42, 146.83, 220.0, 293.66]]
pad = np.zeros(N)
for ci in range(int(N / SR / 8) + 1):
    t0 = ci * 8; ch = chords[ci % 4]
    env = np.clip((t - t0) / 3, 0, 1) * np.clip((t0 + 9 - t) / 3, 0, 1) * ((t >= t0) & (t < t0 + 9))
    for f in ch: pad += env * (tone(f * 1.002, t) + tone(f * 0.998, t)) * 0.04
lfo = 0.85 + 0.15 * np.sin(2 * np.pi * t / 11); pad *= lfo
scale = [329.63, 349.23, 415.30, 493.88, 523.25, 587.33, 659.25, 830.61]
bells = np.zeros((N, 2)); tt = 3.0
while tt < N / SR - 3:
    f = scale[rng.integers(len(scale))] * (1 if rng.random() < .7 else .5); n = int(3.2 * SR); i0 = int(tt * SR); i1 = min(N, i0 + n)
    tl = np.arange(i1 - i0) / SR; b = (np.sin(2 * np.pi * f * tl) + .3 * np.sin(2 * np.pi * f * 2.76 * tl)) * np.exp(-tl * 1.6) * (1 - np.exp(-tl * 60)) * 0.05
    p = rng.uniform(.25, .75); bells[i0:i1, 0] += b * (1 - p); bells[i0:i1, 1] += b * p; tt += rng.uniform(3.0, 5.5)
music = np.stack([pad, pad * 0.97], 1) + bells
music *= np.clip(t / 2.5, 0, 1)[:, None] * np.clip((dur + 1.2 - t) / 3.5, 0, 1)[:, None]
# 3. very soft paper sfx on every cut and rise (warm: low-passed noise bursts)
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
sfx = np.zeros((N, 2))
def flap(at, gain, pan):
    L = int(rng.uniform(.14, .3) * SR); i0 = int(at * SR)
    if i0 + L >= N: return
    n = rng.standard_normal(L); n = lowpass(n, 1500) - lowpass(n, 250)
    e = np.sin(np.pi * np.linspace(0, 1, L)) ** 2 * np.exp(-np.linspace(0, 4, L)); n *= e * gain
    sfx[i0:i0 + L, 0] += n * (1 - pan); sfx[i0:i0 + L, 1] += n * pan
for k, s0 in enumerate(START):
    for j in range(5 if k else 4): flap(s0 + 0.25 + j * rng.uniform(.18, .5) + (0.0 if j else 0), rng.uniform(.5, 1) * (1 if j == 0 else .7), rng.uniform(.3, .7))
# 4. ducking: music and sfx step down while the narrator speaks
mono = np.abs(vo).mean(1); win = int(0.05 * SR)
env = np.sqrt(np.convolve(mono ** 2, np.ones(win) / win, 'same')); act = (env > 0.01).astype(float)
def smooth(x, att, rel):
    y = np.zeros_like(x); s = 0.0; ca = np.exp(-1 / (att * SR)); cr = np.exp(-1 / (rel * SR))
    for i in range(0, len(x)): c = ca if x[i] > s else cr; s = c * s + (1 - c) * x[i]; y[i] = s
    return y
d = smooth(act[::48], .08, .5)                                  # control at 1 kHz, upsampled
d = np.interp(np.arange(N), np.arange(len(d)) * 48, d)
music *= (1 - d * (1 - 10 ** (-16 / 20)))[:, None]              # -12 dB under the voice
sfx *= (1 - d * (1 - 10 ** (-6 / 20)))[:, None]
# 5. levels set against the VO (speech RMS and peak), then the final mix
sp = act > 0.5
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2))
vo_rms = rms(vo, sp[:, None].repeat(2, 1)); vo_pk = np.abs(vo).max()
music *= (vo_rms * 10 ** (-32 / 20)) / rms(music, sp[:, None].repeat(2, 1))      # music 32 dB under the voice while it speaks
sfx *= (vo_pk * 10 ** (-20 / 20)) / np.abs(sfx).max()                              # paper peaks 20 dB under the voice peak
mix = vo + music + sfx; pk = np.abs(mix).max()
if pk > 0.89: mix *= 0.89 / pk; vo *= 0.89 / pk; music *= 0.89 / pk; sfx *= 0.89 / pk
write('stem_vo.wav', vo[:int(dur * SR)]); write('stem_music.wav', music[:int(dur * SR)]); write('stem_sfx.wav', sfx[:int(dur * SR)]); write('mix.wav', mix[:int(dur * SR)])
ff('-i', 'mix.wav', '-codec:a', 'libmp3lame', '-b:a', '192k', 'Maryam_part_3_audio_mix.mp3')
print('done', dur)
