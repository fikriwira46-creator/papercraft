import numpy as np, subprocess, wave, sys
SR = 48000
VO_IN = '/root/.claude/uploads/2c6c7474-7012-5cc4-aac4-c8ba2d488067/709f2719-Daeng_aqil_5.MP3'
START = [0, 2.4, 7.2, 15.3, 19.1, 25.2, 32.65, 37.7, 42.9, 45.95, 52.6, 57.1, 60.9, 65.7, 69.9, 73.9, 79.9, 84.05, 86.6]
EV = [[1.0], [0.8], [5.45, 6.1, 6.9], [2.6], [0.9, 3.9], [2.9, 3.6], [0.4], [1.6], [1.0], [1.8, 4.0], [1.2], [0.6, 1.2], [0.5], [0.8, 1.45, 2.35], [1.0, 1.45], [2.6, 3.5], [0.4], [0.75], [1.2, 1.7]]   # rises, folds and landings inside each shot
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
CUT = 91.6; dur = min(dur, CUT)                                  # the part ends with the voice
vo *= np.clip((CUT - t) / 0.15, 0, 1)[:, None]                  # a tiny fade so the cut never clicks
rng = np.random.default_rng(55)
# 2. music: a slow ambient pad (Dm / Bb / Gm / A drone chords) with sparse soft bells on a D hijaz-like scale
def tone(f, t, harm=(1, .45, .2, .1)):
    return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate(harm))
chords = [[87.31, 174.61, 220.0, 261.63], [130.81, 164.81, 196.0, 261.63], [110.0, 146.83, 220.0, 293.66], [116.54, 174.61, 233.08, 293.66]]   # F, C, Dm, Bb: warmer and more hopeful than part 4
pad = np.zeros(N)
for ci in range(int(N / SR / 8) + 1):
    t0 = ci * 8; ch = chords[ci % 4]
    env = np.clip((t - t0) / 3, 0, 1) * np.clip((t0 + 9 - t) / 3, 0, 1) * ((t >= t0) & (t < t0 + 9))
    for f in ch: pad += env * (tone(f * 1.002, t) + tone(f * 0.998, t)) * 0.04
lfo = 0.85 + 0.15 * np.sin(2 * np.pi * t / 11); pad *= lfo
scale = [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0]
bells = np.zeros((N, 2)); tt = 3.0
while tt < N / SR - 3:
    f = scale[rng.integers(len(scale))] * (1 if rng.random() < .7 else .5); n = int(3.2 * SR); i0 = int(tt * SR); i1 = min(N, i0 + n)
    tl = np.arange(i1 - i0) / SR; b = (np.sin(2 * np.pi * f * tl) + .3 * np.sin(2 * np.pi * f * 2.76 * tl)) * np.exp(-tl * 1.6) * (1 - np.exp(-tl * 60)) * 0.05
    p = rng.uniform(.25, .75); bells[i0:i1, 0] += b * (1 - p); bells[i0:i1, 1] += b * p; tt += rng.uniform(3.0, 5.5)
music = np.stack([pad, pad * 0.97], 1) + bells
music *= np.clip(t / 2.5, 0, 1)[:, None] * np.clip((dur - t) / 3.5, 0, 1)[:, None]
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
    for j in range(5 if k else 4): flap(s0 + 0.14 + j * rng.uniform(.18, .5) + (0.0 if j else 0), rng.uniform(.5, 1) * (1 if j == 0 else .7), rng.uniform(.3, .7))
    for ev in EV[k]:
        for j in range(2): flap(s0 + 0.02 + ev + j * rng.uniform(.15, .35), rng.uniform(.4, .8) * .7, rng.uniform(.3, .7))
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
music *= (vo_rms * 10 ** (-36 / 20)) / rms(music, sp[:, None].repeat(2, 1))      # music 32 dB under the voice while it speaks
sfx *= (vo_pk * 10 ** (-22 / 20)) / np.abs(sfx).max()                              # paper peaks 20 dB under the voice peak
sfx *= np.clip((dur - t) / 0.3, 0, 1)[:, None]
mix = vo + music + sfx; pk = np.abs(mix).max()
if pk > 0.89: mix *= 0.89 / pk; vo *= 0.89 / pk; music *= 0.89 / pk; sfx *= 0.89 / pk
write('stem_vo.wav', vo[:int(dur * SR)]); write('stem_music.wav', music[:int(dur * SR)]); write('stem_sfx.wav', sfx[:int(dur * SR)]); write('mix.wav', mix[:int(dur * SR)])
ff('-i', 'mix.wav', '-codec:a', 'libmp3lame', '-b:a', '192k', 'Daeng_aqil_part_5_audio_mix.mp3')
print('done', dur)
