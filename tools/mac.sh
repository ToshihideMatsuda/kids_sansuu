#!/bin/bash
# 手元の Mac でしかできない作業をまとめたもの。Mac の Claude Code が実行する（利用者に手で打たせない）。
#   tools/mac.sh status             今の状態と、残っている作業を見る（何も変えない）
#   tools/mac.sh tags    [ブランチ]  足りないバージョンのタグを作って GitHub へ送る
#   tools/mac.sh publish [ブランチ]  点検してから master に取り込み、タグと一緒に送る（公開サイトが変わる）
#   tools/mac.sh voice               まだ無い（文が変わった）録音だけを作る（Irodori-TTS。時間がかかる）
#   tools/mac.sh parts [--limit N]   問題文の声の部品（切れ端と数字）のうち、まだ無いものだけを作る
#   tools/mac.sh install 端末名      ios/ のアプリを作って、つながっている iPhone / iPad に入れる（端末名は一部だけでよい）
#   tools/mac.sh wa                  助詞の「は」を「ハ」と読んでいる録音だけを録り直す（上書き）
# ブランチを省くと、master にまだ入っていない origin/claude/* のうち一番新しいものを使う。
# 新しい作業ができたら、ここに関数を足して一番下の case に並べる。macOS の bash 3.2 で動く書き方にする。
set -euo pipefail
cd "$(dirname "$0")/.."

say() { printf '%s\n' "$*"; }
die() { printf '中止: %s\n' "$*" >&2; exit 1; }

version_at() { git show "$1:index.html" 2>/dev/null | sed -n 's/.*<meta name="version" content="\([^"]*\)".*/\1/p'; }
# 取り込み待ちのブランチ（新しい順）
waiting() { git for-each-ref --sort=-committerdate --no-merged=origin/master --format='%(refname:short)' 'refs/remotes/origin/claude/*'; }
# 使うブランチを決める。取り込み待ちが無ければ origin/master
target() {
  local b="${1:-}"
  if [ -n "$b" ]; then b="origin/${b#origin/}"; git rev-parse -q --verify "$b^{commit}" >/dev/null || die "$b が見つからない"; say "$b"; return; fi
  b="$(waiting | sed -n 1p)"; say "${b:-origin/master}"
}
# バージョンと、その番号に上げたコミットの一覧（古い順）
versions() {
  local prev="" v h
  for h in $(git log --reverse --format=%H "$1" -- index.html); do
    v="$(version_at "$h")"; if [ -n "$v" ] && [ "$v" != "$prev" ]; then say "$v $h"; prev="$v"; fi
  done
}
# 送り先にあるタグが指すコミット（無ければ空）
remote_tag() { git ls-remote --tags origin "refs/tags/$1" "refs/tags/$1^{}" | sort -k2 | tail -1 | cut -f1; }

need_clean() { [ -z "$(git status --porcelain)" ] || { git status --short; die 'コミットしていない変更がある。先に片付ける'; }; }
need_noreply() { case "$(git config user.email || true)" in *@users.noreply.github.com) ;; *) die 'git config user.email を GitHub の noreply アドレスにする' ;; esac; }

make_tags() { # 足りないタグを手元に作る。同じ番号が別のコミットを指していたら止める（上書きしない）
  need_noreply
  local v h now
  while read -r v h; do
    [ -n "$v" ] || continue
    now="$(git rev-parse -q --verify "refs/tags/v$v^{commit}" || true)"
    if [ -z "$now" ]; then git tag -a "v$v" -m "$(git log -1 --format=%s "$h")" "$h"; say "タグを作った: v$v"
    elif [ "$now" != "$h" ]; then die "v$v が別のコミット $now を指している（正しくは $h）"; fi
  done <<EOF
$(versions "$1")
EOF
}

send_tags() {
  local v h there
  while read -r v h; do
    [ -n "$v" ] || continue
    there="$(remote_tag "v$v")"
    if [ -z "$there" ]; then git push origin "refs/tags/v$v" </dev/null; say "タグを送った: v$v"
    elif [ "$there" != "$h" ]; then die "GitHub の v$v が別のコミット $there を指している（正しくは $h）"; fi
  done <<EOF
$(versions "$1")
EOF
}

check() { # 取り込む中身を、別の場所に取り出して点検する（今の作業フォルダは変えない）
  command -v node >/dev/null || die 'node が無い'
  local dir f pids="" p ok=1 n
  dir="$(mktemp -d)"; git archive "$1" js tools index.html | tar -x -C "$dir"
  for f in "$dir"/js/*.js "$dir"/js/data/*.js "$dir"/tools/*.js; do node --check "$f" || ok=0; done
  [ ! -f "$dir/tools/check-day.js" ] || node "$dir/tools/check-day.js" > "$dir/day" 2>&1 || { tail -5 "$dir/day"; ok=0; }
  for n in 1 2 3; do node "$dir/tools/check-data.js" 170 > "$dir/log$n" 2>&1 & pids="$pids $!"; done # 合わせて1つの型に約500問
  for p in $pids; do wait "$p" || ok=0; done
  for n in 1 2 3; do grep -q '問を作って点検: 問題なし' "$dir/log$n" || { sed -n '/問を作って点検/,$p' "$dir/log$n"; tail -3 "$dir/log$n" | cut -c1-300; ok=0; }; done
  rm -rf "$dir"
  [ "$ok" = 1 ] || die '点検で問題が見つかった。master は変えていない'
  say '点検: 問題なし'
}

do_status() {
  local b t v h miss=""
  git fetch -q origin; t="$(target "${1:-}")"
  say "今のブランチ: $(git rev-parse --abbrev-ref HEAD)"
  say "コミットしていない変更: $(git status --porcelain | wc -l | tr -d ' ') 件"
  say "公開中（origin/master）: v$(version_at origin/master)"
  say '取り込み待ちのブランチ:'; waiting | while read -r b; do say "  $b  v$(version_at "$b")  $(git rev-list --count "origin/master..$b") コミット"; done
  while read -r v h; do [ -z "$v" ] || [ -n "$(remote_tag "v$v")" ] || miss="$miss v$v"; done <<EOF
$(versions "$t")
EOF
  say "GitHub に無いタグ:${miss:- なし}"
}

do_tags() { local t; git fetch -q origin; t="$(target "${1:-}")"; say "対象: $t"; make_tags "$t"; send_tags "$t"; say 'タグ: 完了'; }

do_voice() { # 録音は手元の Mac でだけ作れる（mps）。差分だけ作って js/data/voice-manifest.js を直す
  [ -x .tools/Irodori-TTS/.venv/bin/python ] || die '録音の環境（.tools/Irodori-TTS）が無い'
  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice.py "$@"
}

do_parts() { # 問題文の声の部品（ことばの切れ端と数字）。まだ無いものだけ作る。--limit N で試しに少し
  [ -x .tools/Irodori-TTS/.venv/bin/python ] || die '録音の環境（.tools/Irodori-TTS）が無い'
  .tools/Irodori-TTS/.venv/bin/python tools/generate_voice_parts.py "$@"
}

do_install() { # 同じアプリが入っていれば上書きになる（学習の記録は残る）。アプリを自動では開かない
  [ -n "${1:-}" ] || die '端末名（一部でよい）を付ける。例: tools/mac.sh install iphone'
  [ -f ios/Local.xcconfig ] || die 'ios/Local.xcconfig に DEVELOPMENT_TEAM を書く（README の「iOS アプリ」）'
  local tmp found id name app=ios/build/Build/Products/Release-iphoneos/HoshiSansuu.app bundle
  tmp="$(mktemp -d)"; mkdir -p ios/build
  xcrun devicectl list devices --json-output "$tmp/devices" >/dev/null || die '端末の一覧を取れない'
  found="$(node -e '
    const all = JSON.parse(require("fs").readFileSync(process.argv[1])).result.devices, want = process.argv[2].normalize("NFC").toLowerCase();
    for (const d of all) { const h = d.hardwareProperties, n = d.deviceProperties.name.normalize("NFC");
      if (h.reality === "physical" && n.toLowerCase().includes(want)) console.log(h.udid + "\t" + n); }' "$tmp/devices" "$1")"
  rm -rf "$tmp"
  [ -n "$found" ] || die "「$1」という名前の端末が見つからない"
  [ "$(say "$found" | wc -l | tr -d ' ')" = 1 ] || { say "$found" | cut -f2; die '当てはまる端末が2台以上ある。名前をくわしく書く'; }
  id="$(say "$found" | cut -f1)"; name="$(say "$found" | cut -f2)"; say "入れる端末: $name"
  xcodebuild -project ios/HoshiSansuu.xcodeproj -scheme HoshiSansuu -configuration Release -destination "id=$id" \
    -derivedDataPath ios/build -allowProvisioningUpdates build > ios/build/install.log 2>&1 || { grep -E 'error:|BUILD FAILED' ios/build/install.log | sort -u | head -8; die 'アプリを作れなかった（ios/build/install.log を見る）'; }
  say 'アプリを作った'
  xcrun devicectl device install app --device "$id" "$app" > ios/build/install.log 2>&1 || { tail -8 ios/build/install.log; die '端末に入れられなかった。画面のロックを外し、同じ Wi-Fi につなぐか、ケーブルでつなぐ'; }
  bundle="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist")"
  xcrun devicectl device info apps --device "$id" --bundle-id "$bundle" 2>/dev/null | grep -q "$bundle" || die '入れたあとの確かめで、アプリが見つからない'
  say "入れた: $name"
  say "使える期限（署名の期限。過ぎたら入れ直す）: $(security cms -D -i "$app/embedded.mobileprovision" 2>/dev/null | plutil -extract ExpirationDate raw -o - -)"
}

WA_SURE='かずは てんは よこは ぷんは はりは めんは ひは はこは ますは みずは おゆは どは しょうは こは かどは ごごは かは せんは
  きんはかの きんはすいの すいはかの すいはきんの すいはげつの すいはもくの もくはきんの もくはげつの すいえいはやきゅうの'
WA_MAYBE='は あおは そのほかは へんは かはげつの かはもくの きんはげつの きんはもくの'
do_wa() { # 「は」を「わ」と書いて録り直す。部品と、説明アニメの1本（g1u05-s3。台本が変わったので voice で作られる）
  # shellcheck disable=SC2086
  do_parts --only $WA_SURE $WA_MAYBE "$@"
  do_voice
}

do_publish() {
  local t; need_clean; need_noreply; git fetch -q origin; t="$(target "${1:-}")"
  [ "$t" != origin/master ] || die '取り込み待ちのブランチは無い'
  git merge-base --is-ancestor origin/master "$t" || die "$t は今の master より前から分かれている。先に master を $t に取り込む"
  git merge-base --is-ancestor master "$t" || die "手元の master に、$t に無いコミットがある。先に確かめる"
  say "対象: ${t} （v$(version_at origin/master) → v$(version_at "$t")）"; git log --oneline "origin/master..$t"
  check "$t"
  make_tags "$t"; git checkout -q master; git merge -q --ff-only "$t"
  git push origin master; send_tags "$t"
  say "公開: v$(version_at master) を送った。数分で https://toshihidematsuda.github.io/kids_sansuu/ に反映される"
}

case "${1:-status}" in
  status) do_status "${2:-}" ;;
  tags) do_tags "${2:-}" ;;
  publish) do_publish "${2:-}" ;;
  voice) shift; do_voice "$@" ;;
  parts) shift; do_parts "$@" ;;
  install) do_install "${2:-}" ;;
  wa) shift; do_wa "$@" ;;
  *) sed -n '2,10p' "$0"; exit 2 ;;
esac
