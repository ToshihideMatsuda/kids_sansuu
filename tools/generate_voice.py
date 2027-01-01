"""Irodori-TTS で、まだ無い（または文が変わった）ナレーションだけを生成する。

  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice.py            # 差分だけ
  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice.py --only g1u01-s1 --seed 7   # 録り直し
"""
import argparse, hashlib, json, subprocess, sys, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / ".tools/Irodori-TTS"))
OUT = ROOT / "audio/voice"
MANIFEST = ROOT / "js/data/voice-manifest.js"
REF = ROOT / "tools/voice-reference.wav"
STYLE = "幼い子どもに語りかけるように、明るくやさしく、ゆっくりはっきりと話す。"
PREFIX = "globalThis.SANSUU_VOICE = "


def load():
    if not MANIFEST.exists():
        return {}
    return json.loads(MANIFEST.read_text().removeprefix(PREFIX).rstrip().rstrip(";"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", nargs="*", default=[])
    ap.add_argument("--seed", type=int, default=11)
    ap.add_argument("--batch", type=int, default=4)
    a = ap.parse_args()
    lines = json.loads(subprocess.check_output(["node", str(ROOT / "tools/collect-lines.js")]))
    done = {k: v for k, v in load().items() if k in lines and (OUT / f"{k}.mp3").exists()}
    digest = {k: hashlib.sha1(t.encode()).hexdigest()[:10] for k, t in lines.items()}
    todo = [k for k in lines if (k in a.only if a.only else done.get(k) != digest[k])]
    print(f"{len(todo)} / {len(lines)} clips to generate", flush=True)
    OUT.mkdir(parents=True, exist_ok=True)

    def save():
        MANIFEST.write_text(PREFIX + json.dumps(dict(sorted(done.items())), indent=0) + ";\n")

    save()
    if not todo:
        return
    from huggingface_hub import hf_hub_download
    from irodori_tts.inference_runtime import InferenceRuntime, RuntimeKey, save_wav
    from irodori_tts.request import SamplingRequest

    ckpt = hf_hub_download("Aratako/Irodori-TTS-v5-Small", "model.safetensors")
    rt = InferenceRuntime.from_key(RuntimeKey(checkpoint=ckpt, model_device="mps", codec_device="mps"))
    todo.sort(key=lambda k: len(lines[k]))  # 長さの近い文をまとめると速い
    t0 = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(0, len(todo), a.batch):
            keys = todo[i : i + a.batch]
            reqs = [SamplingRequest(text="[cheerful, warm]" + lines[k], ref_wav=str(REF), style_caption=STYLE,
                                    duration_scale=1.08, seed=a.seed) for k in keys]
            for k, r in zip(keys, rt.synthesize_batch(reqs)):
                wav = Path(tmp) / f"{k}.wav"
                save_wav(str(wav), r.audio, r.sample_rate)
                # 前後の無音を詰め、音量をそろえて MP3 にする
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af",
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse,"
                    "loudnorm=I=-17:TP=-1.5", "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "80k",
                    str(OUT / f"{k}.mp3")], check=True)
                done[k] = digest[k]
            save()
            print(f"{min(i + a.batch, len(todo))}/{len(todo)} {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
