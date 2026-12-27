import json
import os
import wave
import numpy as np
from scipy.signal import butter, filtfilt

SYNC_JSON = "src/data/sync.json"
OUT_WAV = "public/audio/sfx_bed.wav"
SR = 44100

def lowpass(sig, cutoff, order=3):
    b, a = butter(order, min(0.99, cutoff / (SR * 0.5)), btype="low")
    return filtfilt(b, a, sig)

def bandpass(sig, lo, hi, order=2):
    b, a = butter(order, [max(0.001, lo / (SR * 0.5)), min(0.99, hi / (SR * 0.5))], btype="band")
    return filtfilt(b, a, sig)

def add_at(buf_l, buf_r, start_sec, sig_l, sig_r=None):
    if sig_r is None:
        sig_r = sig_l
    idx = int(max(0, start_sec) * SR)
    end = min(len(buf_l), idx + len(sig_l))
    if end > idx:
        buf_l[idx:end] += sig_l[:end - idx]
        buf_r[idx:end] += sig_r[:end - idx]

def make_boom(dur=1.4, f_hi=105.0, f_lo=28.0, amp=0.36):
    n = int(dur * SR)
    it = np.arange(n) / SR
    freq = f_lo + (f_hi - f_lo) * np.exp(-it * 8.5)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-it * 2.5) * amp

def make_whoosh(rng, dur=0.45, lo=250, hi=2200, amp=0.14):
    n = int(dur * SR)
    st = np.arange(n) / SR
    noise = bandpass(rng.standard_normal(n), lo, hi)
    return noise * (np.sin(np.pi * st / dur) ** 1.5) * amp

def generate(sync_path=SYNC_JSON, out_path=OUT_WAV):
    with open(sync_path, "r", encoding="utf-8") as f:
        sync = json.load(f)

    dur = float(sync["durationSeconds"])
    s = sync["shots"]
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(2026)

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # --- 4-ACT ADAPTIVE CINEMATIC SCORE BED (softly mixed under Todd VO) ---
    # Act 1 (Wakanda): Heroic driving D-minor pulse
    # Act 2 (Compound/NYC): Warm bright D-major triumphant synth pad
    # Act 3 (Celestial): Deep ominous sub-drone + low pulse
    # Act 4 (Titan/Strange): Mystical suspended minor-9th cosmic shimmer
    act1_mask = np.clip((s["s08_tony_returns"] - t) / 0.8, 0, 1)
    act2_mask = np.clip((t - s["s07_wakanda_victory"]) / 1.2, 0, 1) * np.clip((s["s11_space_problem"] - t) / 0.4, 0, 1)
    act3_mask = np.clip((t - s["s11_space_problem"]) / 0.5, 0, 1) * np.clip((s["s16_titan_twist"] - t) / 0.5, 0, 1)
    act4_mask = np.clip((t - s["s16_titan_twist"]) / 0.6, 0, 1)

    fade_in = np.minimum(1.0, t / 0.5)
    fade_out = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.7))

    # Heroic pulse (Act 1)
    pulse = 0.55 + 0.45 * np.sin(2 * np.pi * 2.0 * t)
    pad1 = (
        0.5 * np.sin(2 * np.pi * 73.42 * t)
        + 0.3 * np.sin(2 * np.pi * 110.0 * t)
        + 0.2 * np.sin(2 * np.pi * 146.83 * t)
    ) * (0.7 + 0.3 * pulse) * act1_mask * 0.11

    # Warm major victory pad (Act 2)
    pad2 = (
        0.45 * np.sin(2 * np.pi * 146.83 * t)
        + 0.30 * np.sin(2 * np.pi * 185.00 * t)  # F#3 major third!
        + 0.25 * np.sin(2 * np.pi * 220.00 * t)  # A3
        + 0.15 * np.sin(2 * np.pi * 293.66 * t)  # D4
    ) * act2_mask * 0.095

    # Dread sub-drone + rising tension (Act 3)
    pad3 = (
        0.65 * np.sin(2 * np.pi * 36.71 * t)
        + 0.35 * np.sin(2 * np.pi * 73.42 * t + 0.3 * np.sin(2 * np.pi * 0.4 * t))
        + 0.20 * np.sin(2 * np.pi * 77.78 * t)  # dissonant minor second!
    ) * act3_mask * 0.14

    # Mystical Titan/Strange pad (Act 4)
    pad4 = (
        0.45 * np.sin(2 * np.pi * 55.0 * t)
        + 0.30 * np.sin(2 * np.pi * 110.0 * t)
        + 0.22 * np.sin(2 * np.pi * 164.81 * t)
        + 0.18 * np.sin(2 * np.pi * 246.94 * t)
        + 0.12 * np.sin(2 * np.pi * 329.63 * t)
    ) * act4_mask * 0.105

    bed = lowpass((pad1 + pad2 + pad3 + pad4) * fade_in * fade_out, 580)
    left += bed
    right += np.roll(bed, 220)

    # --- ACT 1 SFX: WAKANDA FOREST + STORMBREAKER + HEAD CLEAVE + GAUNTLET DROP ---
    # Bright forest breeze
    w_len = int(max(1.0, s["s08_tony_returns"]) * SR)
    breeze = bandpass(rng.standard_normal(w_len), 260, 1100) * 0.016
    add_at(left, right, 0.0, breeze, np.roll(breeze, 310))

    # Stormbreaker electric crackle on drop & throw
    cr_dur = max(1.0, s["s06_gauntlet_drop"] - 0.1)
    cn = int(cr_dur * SR)
    spikes = (rng.random(cn) > 0.9965).astype(np.float64) * rng.uniform(0.5, 1.3, cn)
    crackle = bandpass(rng.standard_normal(cn) * 0.1 + spikes * 1.6, 1700, 6800) * 0.06
    add_at(left, right, 0.1, crackle, np.roll(crackle, 80))

    # Throw whoosh
    add_at(left, right, s["s03_stormbreaker_beam"] + 0.1, make_whoosh(rng, 0.55, 220, 2600, 0.16))

    # Massive Stormbreaker head impact boom + thunder crack + steel ring
    imp_t = s["s05_head_cleave"] + 0.42
    imp_boom = make_boom(1.5, 115.0, 28.0, 0.40)
    it = np.arange(len(imp_boom)) / SR
    clang = (np.sin(2 * np.pi * 640 * it) * 0.4 + np.sin(2 * np.pi * 1240 * it) * 0.3) * np.exp(-it * 10.0) * 0.15
    thunder = bandpass(rng.standard_normal(len(imp_boom)), 90, 2400) * np.exp(-it * 3.8) * 0.24
    add_at(left, right, imp_t, imp_boom + clang + thunder, imp_boom + np.roll(clang, 30) + np.roll(thunder, 110))

    # Gauntlet drops onto Wakanda dirt/leaves (metallic clank + dull bounce)
    g_t = s["s06_gauntlet_drop"] + 0.52
    gn = int(0.8 * SR)
    gt = np.arange(gn) / SR
    g_thud = np.sin(2 * np.pi * (46 + 60 * np.exp(-gt * 18)) * gt) * np.exp(-gt * 8.0) * 0.28
    g_gold = (np.sin(2 * np.pi * 540 * gt) * 0.45 + np.sin(2 * np.pi * 1020 * gt) * 0.3) * np.exp(-gt * 13.0) * 0.13
    add_at(left, right, g_t, g_thud + g_gold)
    add_at(left, right, g_t + 0.24, (g_thud + g_gold) * 0.35)

    # --- ACT 2 SFX: BENATAR THRUSTER LANDING + CHEER SHIMMER ---
    add_at(left, right, s["s08_tony_returns"], make_whoosh(rng, 0.9, 140, 950, 0.12))
    # Subtle chime on "NO BLIP" timeline graphic
    cn2 = int(0.45 * SR)
    ct2 = np.arange(cn2) / SR
    ui_chime = (np.sin(2 * np.pi * 880 * ct2) * 0.5 + np.sin(2 * np.pi * 1320 * ct2) * 0.35) * np.exp(-ct2 * 9.5) * 0.08
    add_at(left, right, s["s10_nyc_no_blip"] + 0.2, ui_chime)

    # --- ACT 3 SFX: SPACE DROP + CELESTIAL HEARTBEAT + EARTHQUAKE + LAB ALARM + OCEAN EMERGENCE ---
    # Hard ominous sub-drop on "But, there's a problem"
    add_at(left, right, s["s11_space_problem"], make_boom(1.8, 92.0, 26.0, 0.42))

    # Deep Celestial embryo heartbeat pulses in Earth's core
    for k in range(3):
        hb_t = s["s12_earth_cutaway"] + 0.35 + k * 0.95
        add_at(left, right, hb_t, make_boom(0.35, 72.0, 32.0, 0.24))
        add_at(left, right, hb_t + 0.22, make_boom(0.42, 62.0, 28.0, 0.18))

    # Violent low-frequency earthquake rumble
    eq_dur = max(1.2, s["s14_avengers_lab"] - s["s13_earthquakes"] + 0.3)
    eqn = int(eq_dur * SR)
    eqt = np.arange(eqn) / SR
    eq = lowpass(rng.standard_normal(eqn), 130) * 0.36 * np.sin(np.pi * np.minimum(1.0, eqt / eq_dur)) ** 0.5
    cracks = bandpass(rng.standard_normal(eqn), 600, 2800) * (rng.random(eqn) > 0.992) * 0.35
    add_at(left, right, s["s13_earthquakes"], eq + cracks, np.roll(eq, 95) + cracks)

    # Avengers Lab red alert sonar / seismograph ping
    for k in range(3):
        pt = s["s14_avengers_lab"] + 0.25 + k * 0.72
        pn = int(0.32 * SR)
        pt_arr = np.arange(pn) / SR
        ping = np.sin(2 * np.pi * 1140 * pt_arr) * np.exp(-pt_arr * 12.0) * 0.085
        add_at(left, right, pt, ping)

    # Colossal Tiamut ocean eruption boom + roaring waves
    add_at(left, right, s["s15_tiamut_ocean"] + 0.15, make_boom(2.1, 88.0, 24.0, 0.44))
    oc_n = int(max(1.0, s["s16_titan_twist"] - s["s15_tiamut_ocean"]) * SR)
    ocean = bandpass(rng.standard_normal(oc_n), 180, 1400) * 0.11
    add_at(left, right, s["s15_tiamut_ocean"], ocean, np.roll(ocean, 180))

    # --- ACT 4 SFX: TITAN TWIST + 14,000,605 TIME WHIPS + ELDRITCH PORTAL + GREEN TIME STONE ---
    add_at(left, right, s["s16_titan_twist"], make_whoosh(rng, 0.5, 320, 2800, 0.15))

    # Rapid flickering mystical chimes during 14,000,605 futures
    for k in range(8):
        ft = s["s17_14_million"] + 0.2 + k * 0.28
        fn = int(0.22 * SR)
        ft_a = np.arange(fn) / SR
        freq = 587.33 * (1.0 + 0.12 * (k % 4))
        tw = np.sin(2 * np.pi * freq * ft_a) * np.exp(-ft_a * 14.0) * 0.065
        add_at(left, right, ft, tw)

    # Portal crackle whoosh
    add_at(left, right, s["s18_vision_portal"], make_whoosh(rng, 0.75, 450, 3600, 0.14))

    # Crystalline Emerald Time Stone chime
    ts_n = int(1.6 * SR)
    ts_t = np.arange(ts_n) / SR
    time_chime = (
        0.45 * np.sin(2 * np.pi * 659.25 * ts_t)
        + 0.35 * np.sin(2 * np.pi * 987.77 * ts_t)
        + 0.25 * np.sin(2 * np.pi * 1318.51 * ts_t)
    ) * np.exp(-ts_t * 2.1) * 0.11
    add_at(left, right, s["s19_time_stone_trade"] + 0.35, time_chime, np.roll(time_chime, 60))

    # Quiet resonant final hit on closer
    add_at(left, right, s["s21_strange_closer"], make_boom(1.6, 68.0, 28.0, 0.22))

    # Soft-limit & write 16-bit stereo WAV
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.74:
        stereo = stereo * (0.74 / peak)
    pcm = (np.tanh(stereo * 1.1) * 32767 * 0.80).astype(np.int16)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Generated {out_path}: {dur:.2f}s stereo 44.1kHz ({os.path.getsize(out_path):,} bytes)")

if __name__ == "__main__":
    generate()
