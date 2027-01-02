"""問題文の声の部品を Irodori-TTS で作る。ことばの切れ端（p-*.mp3）と、数字の読み（n-*.mp3）。

  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice_parts.py             # まだ無い部品だけ
  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice_parts.py --limit 8   # 試しに少しだけ
  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice_parts.py --only かずは てんは   # 録り直し（上書き）

部品の一覧（ファイル名 → 読ませる文）は tools/collect-parts.js が作る。
作ったあとに js/data/voice-parts.js（今ある部品の一覧）を書き直す。
"""
import argparse, json, subprocess, sys, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / ".tools/Irodori-TTS"))
OUT = ROOT / "audio/parts"
MANIFEST = ROOT / "js/data/voice-parts.js"
REF = ROOT / "tools/voice-reference.wav"
STYLE = "幼い子どもに語りかけるように、明るくやさしく、ゆっくりはっきりと話す。"
PREFIX = "globalThis.SANSUU_PARTS = "


def write_manifest(items):
    # 今回の問題サンプルで使った部品だけでなく、フォルダにある録音すべて（サンプルは毎回変わるため、漏れると読み上げが端末の声に戻る）
    have = sorted(p.name for p in OUT.glob("*.mp3"))
    MANIFEST.write_text(PREFIX + json.dumps(have, ensure_ascii=False, indent=0) + ";\n")
    return have


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=11)
    ap.add_argument("--batch", type=int, default=4)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--only", nargs="*", default=[])
    a = ap.parse_args()
    items = json.loads(subprocess.check_output(["node", str(ROOT / "tools/collect-parts.js"), *a.only]))
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [f for f in items if a.only or not (OUT / f).exists()]
    if a.limit:
        todo = todo[: a.limit]
    print(f"{len(todo)} / {len(items)} parts to generate", flush=True)
    if todo:
        from huggingface_hub import hf_hub_download
        from irodori_tts.inference_runtime import InferenceRuntime, RuntimeKey, save_wav
        from irodori_tts.request import SamplingRequest

        ckpt = hf_hub_download("Aratako/Irodori-TTS-v5-Small", "model.safetensors")
        rt = InferenceRuntime.from_key(RuntimeKey(checkpoint=ckpt, model_device="mps", codec_device="mps"))
        todo.sort(key=lambda f: len(items[f]))  # 長さの近い部品をまとめると速い
        t0 = time.time()
        with tempfile.TemporaryDirectory() as tmp:
            for i in range(0, len(todo), a.batch):
                files = todo[i : i + a.batch]
                reqs = [SamplingRequest(text="[cheerful, warm]" + items[f], ref_wav=str(REF), style_caption=STYLE,
                                        duration_scale=1.08, seed=a.seed) for f in files]
                for f, r in zip(files, rt.synthesize_batch(reqs)):
                    wav = Path(tmp) / f"{f}.wav"
                    save_wav(str(wav), r.audio, r.sample_rate)
                    # 前後の無音を詰め、音量をそろえて MP3 にする（文の録音と同じ）
                    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af",
                        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,"
                        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,"
                        "loudnorm=I=-17:TP=-1.5", "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k",
                        str(OUT / f)], check=True)
                print(f"{min(i + a.batch, len(todo))}/{len(todo)} {time.time() - t0:.0f}s", flush=True)
    have = write_manifest(items)
    print(f"部品 {len(have)} / {len(items)} 個を js/data/voice-parts.js に書いた", flush=True)


if __name__ == "__main__":
    main()
