"""build-applaudissements.py — LES MAINS DU PUBLIC, SANS LES CRIS (2026-12-26). Usage : python3 tools/build-applaudissements.py   (macOS : afconvert)
Guillaume : « tu peux ajouter le son d'applaudissements plus réaliste, je crois qu'il existe dans arcardi ». Il existe : public/sounds/game-win.mp3, six secondes de vraies mains, sous des « ouh ! » de foule qui n'ont rien à faire dans une église.
Un claquement est bref et tient toutes les hauteurs ; une voix dure et tient quelques hauteurs. Sur l'image du son (temps, hauteur), on compare la médiane le long de chacun des deux axes, et l'on ne garde que ce qui ressemble aux mains.
Écrit public/concert/mains.m4a : la matière, dans laquelle `claquer` (sonConcert.js) prend des morceaux au hasard, pour durer sans se répéter."""
import subprocess, tempfile, wave, os
import numpy as np
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SRC, DST = (os.path.join(RACINE, p) for p in ("public/sounds/game-win.mp3", "public/concert/mains.m4a"))
N, H = 1024, 256
def lire(p):
    with wave.open(p) as w: return w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, w.getnchannels()).astype(float).mean(1) / 32768
def mediane(A, n, axe): B = np.moveaxis(A, axe, -1); P = np.pad(B, [(0, 0), (n // 2, n // 2)], mode="reflect"); return np.moveaxis(np.median(np.lib.stride_tricks.sliding_window_view(P, n, axis=-1), -1), -1, axe)
with tempfile.TemporaryDirectory() as d:
    a, b = d + "/a.wav", d + "/b.wav"; subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@24000", SRC, a], check=True); sr, x = lire(a); x = x[int(0.32 * sr):int(5.72 * sr)]; f = np.hanning(N + 1)[:N]
    n = (len(x) - N) // H; Z = np.stack([np.fft.rfft(x[i * H:i * H + N] * f) for i in range(n)], 1); M = np.abs(Z); voix, mains = mediane(M, 25, 1), mediane(M, 31, 0); K = mains ** 2 / (mains ** 2 + (1.6 * voix) ** 2 + 1e-12)
    F = np.fft.rfftfreq(N, 1 / sr)[:, None]; K = K * np.clip((F - 330) / 260, 0, 1)      # sous 400 Hz, il n'y a que la salle et les voix
    y, p = np.zeros(len(x)), np.zeros(len(x))
    for i in range(n): y[i * H:i * H + N] += np.fft.irfft(Z[:, i] * K[:, i], N) * f; p[i * H:i * H + N] += f ** 2
    y /= np.maximum(p, 0.1); t = np.arange(len(y)) / sr; e = np.sqrt(np.convolve(y ** 2, np.hanning(int(0.8 * sr)) / np.hanning(int(0.8 * sr)).sum(), "same")); y = y / np.maximum(e, e.max() * 0.15); y *= 0.9 / np.abs(y).max()      # même force du début à la fin : on en prendra n'importe quel morceau
    with wave.open(b, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", b, DST], check=True)
    tonal = lambda s: np.mean([np.abs(np.fft.rfft(s[i:i + 4096] * np.hanning(4096)))[60:260].max() / np.abs(np.fft.rfft(s[i:i + 4096] * np.hanning(4096)))[60:260].mean() for i in range(0, len(s) - 4096, 2048)])
    if os.environ.get("ECOUTE"): open(os.environ["ECOUTE"], "wb").write(open(b, "rb").read())
    print(f"{len(y) / sr:.2f} s, {os.path.getsize(DST) // 1024} Ko ; pointe tonale {tonal(x):.1f} avant, {tonal(y):.1f} après (un bruit pur : 3 environ) ; crête sur moyenne {np.abs(y).max() / np.sqrt((y ** 2).mean()):.1f}")
