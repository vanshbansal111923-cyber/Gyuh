import json
import os
import re
import subprocess
import sys

VO_PATH = "public/audio/vo.mp3"
OUT_JSON = "src/data/sync.json"

def get_duration(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], text=True).strip()
    return float(out)

def main():
    if not os.path.exists(VO_PATH):
        print(f"Missing {VO_PATH}", file=sys.stderr)
        sys.exit(1)

    vo_dur = get_duration(VO_PATH)
    total_dur = round(vo_dur + 0.58, 2)

    os.makedirs("/tmp/whisper_out", exist_ok=True)
    subprocess.run([
        "whisper", VO_PATH,
        "--model", "base.en",
        "--output_format", "json",
        "--word_timestamps", "True",
        "--output_dir", "/tmp/whisper_out"
    ], check=True)

    with open("/tmp/whisper_out/vo.json", "r", encoding="utf-8") as f:
        raw = json.load(f)

    words = []
    for seg in raw.get("segments", []):
        for w in seg.get("words", []):
            txt = w["word"].strip()
            if txt:
                words.append({
                    "word": txt.lower(),
                    "clean": re.sub(r"[^a-z0-9']+", "", txt.lower()),
                    "start": round(float(w["start"]), 3),
                    "end": round(float(w["end"]), 3),
                })

    if not words:
        print("No words detected; keeping existing sync.json")
        return

    # Crisp 2-3 word lowercase subtitle chunks (matching reference channel cadence)
    chunks = []
    buf = []
    for w in words:
        buf.append(w)
        ends_punct = bool(re.search(r"[?.!,;:]$", w["word"]))
        char_len = sum(len(x["word"]) + 1 for x in buf)
        if len(buf) >= 3 or (ends_punct and len(buf) >= 2) or char_len >= 20:
            chunks.append({
                "start": buf[0]["start"],
                "end": buf[-1]["end"],
                "text": " ".join(x["word"] for x in buf)
            })
            buf = []
    if buf:
        chunks.append({
            "start": buf[0]["start"],
            "end": buf[-1]["end"],
            "text": " ".join(x["word"] for x in buf)
        })

    # Sequential phrase anchor finder (monotonically advances search cursor so repeated words never jump backward!)
    cursor = 0
    def find_next(phrase_options, fallback_t, min_t=0.0):
        nonlocal cursor
        for i in range(cursor, len(words)):
            w0 = words[i]["clean"]
            w1 = words[i + 1]["clean"] if i + 1 < len(words) else ""
            pair = f"{w0} {w1}".strip()
            for opt in phrase_options:
                if " " in opt:
                    if pair == opt and words[i]["start"] >= min_t:
                        cursor = i + 1
                        return round(max(min_t, words[i]["start"] - 0.08), 3)
                else:
                    if w0 == opt and words[i]["start"] >= min_t:
                        cursor = i + 1
                        return round(max(min_t, words[i]["start"] - 0.08), 3)
        return round(max(min_t, fallback_t), 3)

    shots = {}
    shots["s01_wakanda_drop"] = 0.0
    shots["s02_target_head"] = find_next(["instead of", "instead", "chest"], 2.3, 1.2)
    shots["s03_stormbreaker_beam"] = find_next(["thor arrives", "wakanda", "arrives"], 4.0, shots["s02_target_head"] + 1.1)
    shots["s04_thor_eyes_closeup"] = find_next(["but this", "this time", "mistake"], 8.0, shots["s03_stormbreaker_beam"] + 1.5)
    shots["s05_head_cleave"] = find_next(["stormbreaker strikes", "strikes", "directly"], 10.6, shots["s04_thor_eyes_closeup"] + 1.4)
    shots["s06_gauntlet_drop"] = find_next(["thanos falls", "falls", "gauntlet"], 13.0, shots["s05_head_cleave"] + 1.5)
    shots["s07_wakanda_victory"] = find_next(["thanos is", "dead", "half the"], 15.8, shots["s06_gauntlet_drop"] + 1.5)
    shots["s08_tony_returns"] = find_next(["tony returns", "returns", "tony"], 20.5, shots["s07_wakanda_victory"] + 2.2)
    shots["s09_peter_alive"] = find_next(["peter parker", "peter", "alive"], 22.8, shots["s08_tony_returns"] + 1.2)
    shots["s10_nyc_no_blip"] = find_next(["avengers celebrate", "celebrate", "world never"], 24.8, shots["s09_peter_alive"] + 1.2)
    shots["s11_space_problem"] = find_next(["but there's", "there's a", "problem"], 28.5, shots["s10_nyc_no_blip"] + 2.0)
    shots["s12_earth_cutaway"] = find_next(["without the", "celestial embryo", "embryo"], 30.5, shots["s11_space_problem"] + 1.2)
    shots["s13_earthquakes"] = find_next(["soon massive", "massive earthquakes", "earthquakes"], 34.5, shots["s12_earth_cutaway"] + 2.0)
    shots["s14_avengers_lab"] = find_next(["avengers discover", "discover", "about to"], 37.5, shots["s13_earthquakes"] + 1.8)
    shots["s15_tiamut_ocean"] = find_next(["threatening to", "threatening", "destroy"], 40.5, shots["s14_avengers_lab"] + 1.8)
    shots["s16_titan_twist"] = find_next(["but here's", "the twist", "twist"], 43.2, shots["s15_tiamut_ocean"] + 1.6)
    shots["s17_14_million"] = find_next(["doctor strange", "strange", "14"], 45.0, shots["s16_titan_twist"] + 1.1)
    shots["s18_vision_portal"] = find_next(["he knew", "killing thanos", "knew"], 48.0, shots["s17_14_million"] + 1.8)
    shots["s19_time_stone_trade"] = find_next(["that's why", "gave thanos", "time stone"], 51.0, shots["s18_vision_portal"] + 1.8)
    shots["s20_tony_kneeling"] = find_next(["he wasn't", "just trying", "save tony"], 53.6, shots["s19_time_stone_trade"] + 1.5)
    shots["s21_strange_closer"] = find_next(["he was", "setting events", "survive"], 55.4, shots["s20_tony_kneeling"] + 1.2)

    manifest = {
        "fps": 60,
        "voDurationSeconds": round(vo_dur, 3),
        "durationSeconds": total_dur,
        "shots": shots,
        "subtitles": chunks,
    }

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print("Whisper synced successfully. Shots:", json.dumps(shots, indent=2))

if __name__ == "__main__":
    main()
