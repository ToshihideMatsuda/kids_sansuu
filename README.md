# ルナの ほしの さんすう

5歳から使える、小学校算数の学習アプリ（HTML / CSS / JavaScript のみ、ビルド不要）。
**1〜3年生の40単元・185種類の型から、毎回ちがう問題をその場で作って出題**します。4〜6年生は準備中で、画面には出していません（`js/data/gradeN.js` を作ると自動で出ます）。

## iPad で開く

https://toshihidematsuda.github.io/kids_sansuu/ を Safari で開きます。
「共有 → ホーム画面に追加」で全画面のアプリのように使えます。一度開けば、画面はオフラインでも開けます（声はオフラインでは出ません）。

`master` に push すると、GitHub Pages のサイトも数分で新しくなります。手元で試すときは次を実行し、表示された `http://192.168.x.x:8080/` を同じ Wi-Fi の iPad で開きます。

```sh
node tools/serve.js
```

## しくみ

| ファイル | 役割 |
| --- | --- |
| `js/gen.js` | 自動作問の道具（乱数、まちがい選択肢、重複よけ） |
| `js/data/grade1.js` | 1年生の単元・説明アニメ・ルナのせりふ |
| `js/data/grade1-make.js` | 1年生の問題の型 |
| `js/data/grade2.js` `grade3.js` | 2・3年生の単元と問題の型 |
| `js/data/curriculum.js` | 4〜6年生の単元一覧 |
| `js/visuals.js` | りんご、時計、10の束などの絵 |
| `js/avatar.js` | 案内役ルナ（表情: talk / happy / think） |
| `js/audio.js` | BGM・効果音（その場で合成）と声の再生 |
| `js/app.js` | 画面の流れ、星、記録 |
| `docs/roadmap.md` | 学年ごとの計画と、まだ入っていない内容 |
| `AGENTS.md` `CLAUDE.md` | AI に開発を頼むときの決まり（本文は `AGENTS.md`） |

- **問題を足す**: 単元の `make` に「よぶたびに新しい問題を返す関数」を1つ足し、`node tools/check-data.js` で点検する（大量に作らせて、式から答えを計算しなおす）。
- **答え方**: 答えが数の問題は、入力欄の下に1列に並ぶ数字ボタンで打ちこみます（「1もじ けす」「こたえる」）。大小・図形・見えている中から選ぶ問題は選択式です。`choices` の正解の文字から自動で決まり、選択式のままにしたい問題は `pick: true` を付けます。小数や分数の単元には `dot: true` を付けます。
- **ルナの声**: 全画面の上にある「こえ」ボタンで、いつでもオン・オフできます（設定は端末に残ります）。
- **星**: 学年ごとに数えます。
- **保護者のパスコード**: 「おうちの方へ」に初めて入るときに4けたで決めます。忘れたら、かけ算の確認に答えて決めなおせます。端末の中だけの簡単な鍵です。
- **出題**: 1回5問。最近出た50問と同じ問題は避けます。「おまかせ」は学年の全単元から混ぜて出します。
- **説明アニメ**: 1年生だけにあり、いつでも「とばす」で問題へ進めます。
- **説明を本物の動画にする**: `video/` に mp4 を置き、単元に `video: 'video/g1u04.mp4'` と書く。アニメの代わりに再生されます。

## 声（Irodori-TTS）

ルナの声で録ってあるのは、あいさつ・ほめ言葉・1年生の説明アニメの46本です。自動で作る問題文とヒントに声は付きません（文字だけ）。端末の読み上げ機能は使いません。

文を直したら、次で変わった分だけ生成されます。

```sh
.tools/Irodori-TTS/.venv/bin/python tools/generate_voice.py
.tools/Irodori-TTS/.venv/bin/python tools/generate_voice.py --only g1u01-s1 --seed 7   # 1本だけ録り直し
```

`tools/voice-reference.wav` がルナの声の見本です。別の声の見本に差し替えると、全体の声を変えられます。

`.tools/` は git に入りません。別の Mac での準備:

```sh
git clone https://github.com/Aratako/Irodori-TTS .tools/Irodori-TTS
cd .tools/Irodori-TTS && uv sync --extra cpu      # uv と ffmpeg が必要
```

## 教材について

「小学校学習指導要領（平成29年告示）解説 算数編」（文部科学省）をもとにした独自教材です。文部科学省の認定・監修を受けたものではありません。
