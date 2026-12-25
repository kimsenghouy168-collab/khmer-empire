#!/usr/bin/env python3
"""
Physical-Modeling Acoustic Sound Generator for KHMER EMPIRE:
1. `public/audio/angkor-pinn-ambient.mp3`
   Inspired by "Sounds of Angkor" (reconstructed ancient Khmer Pinn arched harp,
   Kse Diev gourd monochord zither harmonics, soft ceremonial bronze Kong gong,
   delicate Chhing accents, and spacious Angkor stone-hall stereo reverb).
   ZERO buzzing synth oscillators — pure, warm, peaceful plucked acoustic timbres!

2. `public/audio/sfx/mandala-door-crack.mp3`
   Hyper-realistic physical foley of a massive ancient carved stone temple door
   cracking free and grinding circularly open: crisp dry sandstone fracture cracks,
   stick-slip heavy stone-on-stone grinding friction, wooden/bronze mechanism creaks,
   and deep hollow stone-vault resonance.
"""

import math
import os
import random
import struct
import subprocess
import wave

SR = 44100
OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "audio"))
SFX_DIR = os.path.join(OUT_DIR, "sfx")
os.makedirs(SFX_DIR, exist_ok=True)


def write_stereo_wav(path, left, right):
    n = min(len(left), len(right))
    # Soft tanh saturation + normalize gently
    peak = max(1e-6, max(max(abs(x) for x in left), max(abs(x) for x in right)))
    scale = 0.88 / peak
    frames = bytearray(n * 4)
    for i in range(n):
        l = max(-1.0, min(1.0, math.tanh(left[i] * scale * 1.15)))
        r = max(-1.0, min(1.0, math.tanh(right[i] * scale * 1.15)))
        struct.pack_into("<hh", frames, i * 4, int(l * 32767), int(r * 32767))
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(frames)


def karplus_strong_pinn(freq, duration_sec, brightness=0.42, pluck_amp=1.0, seed=1):
    """
    Physically modeled silk-string Angkorian Pinn (arched harp) pluck using
    extended Karplus-Strong waveguide with warm wooden soundboard lowpass damping.
    """
    rng = random.Random(seed)
    n_samples = int(duration_sec * SR)
    period = max(4, int(round(SR / freq)))

    # Warm finger-plucked silk string excitation (softened noise burst, no metallic harshness)
    buf = [0.0] * period
    prev = 0.0
    for i in range(period):
        # Smooth triangular pluck envelope along string length
        env = math.sin(math.pi * i / period)
        raw = (rng.random() * 2.0 - 1.0) * env
        # Warm low-pass filter on initial pluck (finger flesh, not plastic pick!)
        val = prev * (1.0 - brightness) + raw * brightness
        prev = val
        buf[i] = val * pluck_amp

    out = [0.0] * n_samples
    # Frequency-dependent damping for natural acoustic harp sustain
    decay = 0.9968 if freq < 350 else 0.9952
    idx = 0
    body_lp = 0.0

    for i in range(n_samples):
        nxt = (idx + 1) % period
        cur_sample = buf[idx]
        # 2-point averaging filter simulates natural silk string high-frequency energy loss
        avg = 0.5 * (buf[idx] + buf[nxt]) * decay
        buf[idx] = avg
        idx = nxt

        # Warm wooden soundboard resonance + gentle attack smoothing (prevents click)
        body_lp = body_lp * 0.72 + cur_sample * 0.28
        attack = min(1.0, i / (SR * 0.014))
        fade_out = 1.0 if i < n_samples - SR * 0.35 else max(0.0, (n_samples - i) / (SR * 0.35))
        out[i] = (cur_sample * 0.45 + body_lp * 0.65) * attack * fade_out

    return out


def kse_diev_harmonic(freq, duration_sec, amp=0.5):
    """
    Reconstructed ancient Khmer Kse Diev (gourd-resonated monochord zither):
    Plucked fundamental with blooming warm chest/gourd-filtered harmonics (2x, 3x, 5x).
    """
    n_samples = int(duration_sec * SR)
    out = [0.0] * n_samples
    for i in range(n_samples):
        t = i / SR
        # Gentle gourd-opening resonance swell (wah-like warm harmonic bloom iconic to Kse Diev!)
        gourd_swell = 0.5 + 0.5 * math.sin(math.pi * min(1.0, t / (duration_sec * 0.55)))
        env = min(1.0, t / 0.03) * math.exp(-t * 0.95)
        vib = 1.0 + 0.0028 * math.sin(2 * math.pi * 4.2 * t) * min(1.0, t / 0.6)
        w = 2 * math.pi * freq * vib * t
        sig = (
            0.52 * math.sin(w)
            + 0.32 * gourd_swell * math.sin(2.0 * w + 0.2)
            + 0.16 * (gourd_swell ** 1.4) * math.sin(3.0 * w + 0.6)
            + 0.07 * gourd_swell * math.sin(5.0 * w)
        )
        out[i] = sig * env * amp
    return out


def angkor_kong_gong(freq, duration_sec, amp=0.6):
    """Deep, warm ceremonial Angkorian bronze Kong gong (soft felt mallet strike)."""
    n_samples = int(duration_sec * SR)
    out = [0.0] * n_samples
    # Authentic bronze gong inharmonic partial ratios
    partials = [
        (1.0, 0.65, 0.36),
        (1.502, 0.24, 0.55),
        (2.008, 0.28, 0.68),
        (2.74, 0.11, 1.05),
        (3.18, 0.06, 1.45),
    ]
    for i in range(n_samples):
        t = i / SR
        atk = 1.0 - math.exp(-t / 0.075)
        s = 0.0
        for ratio, weight, dec in partials:
            beat = 1.0 + 0.12 * math.sin(2 * math.pi * 0.85 * t * ratio)
            s += weight * math.sin(2 * math.pi * freq * ratio * t) * math.exp(-t * dec) * beat
        out[i] = s * atk * amp
    return out


def soft_chhing_bell(duration_sec=2.6, amp=0.14):
    """Ultra-delicate distant Khmer finger cymbal (Chhing) shimmer."""
    n_samples = int(duration_sec * SR)
    out = [0.0] * n_samples
    freqs = [2637.0, 3951.0, 5292.0, 6180.0]
    for i in range(n_samples):
        t = i / SR
        atk = min(1.0, t / 0.008)
        s = 0.0
        for idx, f in enumerate(freqs):
            s += (0.45 / (idx + 1)) * math.sin(2 * math.pi * f * t) * math.exp(-t * (1.8 + idx * 0.7))
        out[i] = s * atk * amp
    return out


def apply_temple_reverb(left, right):
    """Spacious stereo Angkor sandstone hall multi-tap algorithmic reverb."""
    n = len(left)
    out_l = list(left)
    out_r = list(right)
    # Prime-spaced stone hall reflections (seconds, gainL, gainR)
    taps = [
        (0.067, 0.22, 0.14),
        (0.113, 0.15, 0.24),
        (0.179, 0.20, 0.16),
        (0.263, 0.14, 0.19),
        (0.389, 0.15, 0.12),
        (0.547, 0.10, 0.13),
        (0.761, 0.08, 0.07),
        (1.031, 0.05, 0.06),
        (1.381, 0.035, 0.03),
    ]
    for delay_s, gl, gr in taps:
        d = int(delay_s * SR)
        lp_l = 0.0
        lp_r = 0.0
        for i in range(n):
            src_i = (i - d) % n  # Seamless loop wrap-around!
            lp_l = lp_l * 0.55 + left[src_i] * 0.45
            lp_r = lp_r * 0.55 + right[src_i] * 0.45
            out_l[i] += lp_l * gl + lp_r * (gr * 0.35)
            out_r[i] += lp_r * gr + lp_l * (gl * 0.35)
    return out_l, out_r


def add_stereo_wrapped(left, right, mono, start_sec, pan=0.0, gain=1.0):
    """Mix mono instrument into seamless looping stereo buffer."""
    n = len(left)
    start_idx = int(start_sec * SR)
    gl = gain * math.cos((pan + 1.0) * math.pi * 0.25)
    gr = gain * math.sin((pan + 1.0) * math.pi * 0.25)
    for i, s in enumerate(mono):
        pos = (start_idx + i) % n
        left[pos] += s * gl
        right[pos] += s * gr


def generate_sounds_of_angkor_ambient():
    """Creates a serene 36-second seamless Sounds-of-Angkor inspired acoustic Pinn & Kse Diev loop."""
    dur = 36.0
    n = int(dur * SR)
    left = [0.0] * n
    right = [0.0] * n

    # Soft, whisper-quiet temple morning breeze (barely audible organic room tone)
    rng = random.Random(802)
    b0 = b1 = 0.0
    for i in range(n):
        w = rng.random() * 2.0 - 1.0
        b0 = 0.992 * b0 + w * 0.04
        b1 = 0.975 * b1 + b0 * 0.12
        breathe = 0.65 + 0.35 * math.sin(2 * math.pi * i / (n * 0.5))
        left[i] += b1 * 0.032 * breathe
        right[i] += b0 * 0.026 * breathe

    # Traditional Khmer Pentatonic D-Major / Pinpeat tuning (Hz):
    # D3=146.83, E3=164.81, F#3=185.00, A3=220.00, B3=246.94
    # D4=293.66, E4=329.63, F#4=369.99, A4=440.00, B4=493.88, D5=587.33, E5=659.25
    D3, E3, Fs3, A3, B3 = 146.83, 164.81, 185.00, 220.00, 246.94
    D4, E4, Fs4, A4, B4, D5, E5 = 293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25

    # Two warm ceremonial Kong gongs anchoring the 36s cycle gently
    add_stereo_wrapped(left, right, angkor_kong_gong(D3, 11.0, 0.52), 0.3, pan=-0.12, gain=0.85)
    add_stereo_wrapped(left, right, angkor_kong_gong(A3 * 0.5, 10.5, 0.44), 18.2, pan=0.12, gain=0.78)

    # Expressive Kse Diev gourd-resonated monochord phrases (soulful Angkorian opening mood!)
    kse_notes = [
        (1.6, D4, 4.8, -0.25, 0.34),
        (7.4, A3, 5.2, 0.22, 0.32),
        (14.5, Fs4, 4.6, -0.18, 0.28),
        (20.0, E4, 5.0, 0.24, 0.31),
        (27.2, D4, 5.8, -0.15, 0.33),
    ]
    for t_s, freq, d_s, pan, g in kse_notes:
        add_stereo_wrapped(left, right, kse_diev_harmonic(freq, d_s, 0.65), t_s, pan=pan, gain=g)

    # Graceful Angkorian Pinn arched-harp plucked phrases with unhurried peaceful breathing spaces
    pinn_phrase = [
        # Opening sacred invocation (0..10s)
        (0.9, D3, 4.2, -0.35, 0.48),
        (2.1, A3, 3.8, -0.18, 0.42),
        (2.95, D4, 4.0, 0.08, 0.45),
        (3.85, Fs4, 4.2, 0.26, 0.42),
        (5.1, E4, 3.8, 0.14, 0.38),
        (6.4, D4, 4.4, -0.1, 0.40),
        # Second meditative cadence (10..18s)
        (9.6, B3, 4.0, -0.28, 0.42),
        (10.55, D4, 3.8, -0.08, 0.40),
        (11.45, A4, 4.4, 0.30, 0.44),
        (12.6, Fs4, 4.0, 0.18, 0.38),
        (13.8, E4, 4.2, -0.05, 0.36),
        # Rising temple sunrise arpeggio (18..27s)
        (19.0, A3, 4.4, -0.32, 0.45),
        (20.2, E4, 3.8, -0.12, 0.40),
        (21.1, A4, 4.0, 0.15, 0.42),
        (22.15, B4, 4.2, 0.34, 0.38),
        (23.4, D5, 4.6, 0.22, 0.36),
        (24.9, A4, 4.2, 0.04, 0.38),
        # Serene return home (27..35s)
        (28.0, Fs3, 4.5, -0.3, 0.44),
        (29.2, D4, 4.2, -0.1, 0.42),
        (30.3, E4, 3.8, 0.16, 0.36),
        (31.5, Fs4, 4.0, 0.26, 0.38),
        (33.1, D4, 4.8, 0.0, 0.42),
    ]
    for idx, (t_s, freq, d_s, pan, g) in enumerate(pinn_phrase):
        pluck = karplus_strong_pinn(freq, d_s, brightness=0.38, pluck_amp=0.95, seed=100 + idx)
        add_stereo_wrapped(left, right, pluck, t_s, pan=pan, gain=g)

    # Three whisper-soft Chhing finger cymbal glints
    for t_s, pan in [(3.85, 0.35), (14.5, -0.32), (23.4, 0.28)]:
        add_stereo_wrapped(left, right, soft_chhing_bell(2.4, 0.11), t_s, pan=pan, gain=0.65)

    # Wrap in spacious Angkor sandstone hall stereo reverb
    rev_l, rev_r = apply_temple_reverb(left, right)

    raw_wav = os.path.join(OUT_DIR, "angkor-pinn-ambient.raw.wav")
    out_mp3 = os.path.join(OUT_DIR, "angkor-pinn-ambient.mp3")
    write_stereo_wav(raw_wav, rev_l, rev_r)

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            raw_wav,
            "-af",
            "highpass=f=70,lowpass=f=6800,volume=0.82",
            "-b:a",
            "128k",
            out_mp3,
        ],
        check=True,
    )
    os.unlink(raw_wav)
    print(f"Generated {out_mp3} ({os.path.getsize(out_mp3)/1024:.1f} KB)")


def generate_mandala_stone_door_sfx():
    """
    Creates a hyper-realistic 4.2-second physical foley stereo track of a colossal
    ancient stone-and-bronze Angkor vault door cracking free & grinding open!
    """
    dur = 4.2
    n = int(dur * SR)
    left = [0.0] * n
    right = [0.0] * n
    rng = random.Random(1204)

    # 1. Heavy stone-on-stone stick-slip grinding base (sounds genuinely like massive carved slabs scraping!)
    lp1 = lp2 = hp_prev = 0.0
    for i in range(n):
        t = i / SR
        # Overall door-opening swell with subtle mechanical stick-slip pulses
        env = min(1.0, t / 0.12) * max(0.0, 1.0 - max(0.0, (t - 3.3) / 0.9))
        # Irregular stick-slip stone creak modulation (13..24 Hz mechanical shudder!)
        creak_rate = 14.5 + 7.5 * math.sin(2 * math.pi * 0.42 * t)
        stick_slip = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(2 * math.pi * creak_rate * t)) ** 2.2

        white = rng.random() * 2.0 - 1.0
        # Mid-grit sandstone friction band (260Hz - 1100Hz)
        lp1 = lp1 * 0.84 + white * 0.16
        lp2 = lp2 * 0.965 + white * 0.035
        mid_grit = lp1 - lp2

        # Deep stone slab groan resonance (110Hz -> 165Hz subtle creaking wood/stone formant)
        groan_f = 118.0 + 38.0 * math.sin(2 * math.pi * 0.35 * t)
        groan = (
            0.35 * math.sin(2 * math.pi * groan_f * t)
            + 0.22 * math.sin(2 * math.pi * (groan_f * 2.13) * t)
        ) * stick_slip

        # High gritty sand scrape texture
        hp = white - hp_prev
        hp_prev = white * 0.82 + hp_prev * 0.18
        sand_scrape = hp * 0.12 * stick_slip

        sig_l = (mid_grit * 1.9 * stick_slip + groan * 0.42 + sand_scrape) * env
        sig_r = (mid_grit * 1.75 * stick_slip + groan * 0.38 - sand_scrape * 0.85) * env
        left[i] += sig_l
        right[i] += sig_r

    # 2. Crisp dry stone fracture cracks & ancient seal-breaking snaps!
    crack_times = [0.06, 0.24, 0.49, 0.78, 1.12, 1.54, 1.98, 2.45, 2.92, 3.35]
    for idx, ct in enumerate(crack_times):
        c_idx = int(ct * SR)
        c_len = int(0.095 * SR)
        pan = -0.45 if idx % 2 == 0 else 0.45
        gl = math.cos((pan + 1.0) * math.pi * 0.25)
        gr = math.sin((pan + 1.0) * math.pi * 0.25)
        strength = 1.25 if idx in (0, 2, 5, 8) else 0.82
        p_lp = 0.0
        for j in range(c_len):
            pos = c_idx + j
            if pos >= n:
                break
            tj = j / SR
            # Sharp dry rock crack impulse + short rattling stone debris tail
            snap = math.exp(-tj * 145.0) * (rng.random() * 2.0 - 1.0)
            rattle = math.exp(-tj * 28.0) * (rng.random() * 2.0 - 1.0) * 0.35
            raw = snap + rattle
            p_lp = p_lp * 0.45 + raw * 0.55
            # Low stone thud right behind the crack
            thud = math.sin(2 * math.pi * (95.0 - tj * 260.0) * tj) * math.exp(-tj * 32.0) * 0.55
            val = (raw * 0.72 - p_lp * 0.25 + thud) * strength
            left[pos] += val * gl
            right[pos] += val * gr

    # 3. Short dark stone cavern echo so it sounds monumental, not flat!
    rev_l = list(left)
    rev_r = list(right)
    for d_s, g in [(0.048, 0.24), (0.105, 0.16), (0.19, 0.09)]:
        d = int(d_s * SR)
        for i in range(d, n):
            rev_l[i] += right[i - d] * g
            rev_r[i] += left[i - d] * g

    raw_wav = os.path.join(SFX_DIR, "mandala-door-crack.raw.wav")
    out_mp3 = os.path.join(SFX_DIR, "mandala-door-crack.mp3")
    write_stereo_wav(raw_wav, rev_l, rev_r)

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            raw_wav,
            "-af",
            "highpass=f=65,equalizer=f=1800:t=q:w=1.1:g=2.5,dynaudnorm=f=120:g=11:p=0.92",
            "-b:a",
            "128k",
            out_mp3,
        ],
        check=True,
    )
    os.unlink(raw_wav)
    print(f"Generated {out_mp3} ({os.path.getsize(out_mp3)/1024:.1f} KB)")


if __name__ == "__main__":
    generate_sounds_of_angkor_ambient()
    generate_mandala_stone_door_sfx()
    print("All acoustic Angkor soundscape & Mandala stone-door SFX generated cleanly!")
