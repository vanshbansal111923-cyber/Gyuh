import json, os
fps = int(os.environ.get("FPS", "30"))
p = "src/data/sync.json"
d = json.load(open(p))
d["fps"] = fps
json.dump(d, open(p, "w"), indent=2)
print("sync.json fps set to", fps)
