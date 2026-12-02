# 参加と古いURL

参加の行き先はトップの「まずは、Lv1から。」の節（`#join`）の1つだけ。ヘッダーの「参加する」、トップの「Lv1から参加する」、フッターの「参加する」はどれもここへ移動し、節の「代表に連絡する」は代表窓口（`src/site.config.mjs` の `contactUrl`）へ出る。Discordの招待リンクとメールアドレスは載せない（2026-12-02 本人判断）。2026-12-02に廃止したページ（AHEADとは・活動・メンバー・参加する・お問い合わせ・活動報告／お知らせ／Notesの一覧）は、古いURLを開くとトップの節か記事の一覧へ転送される。

## Sub-features

- `join-anchor`：ヘッダー・トップ・フッターの「参加する」系のリンクが `/ahead-hub/#join` を指す。
- `join-contact`：`#join` の「代表に連絡する」のhrefが `contactUrl` と一致し、新しいタブで開く。
- `old-urls`：`/about`→`/`、`/activities`→`/#act`、`/members`→`/#lv`、`/join`・`/contact`→`/#join`、`/reports`・`/notes`・`/news`→`/articles`。転送ページは `noindex`。
- `socials`：`socials` に項目があれば、ヘッダーとフッターにリンクが出る（2026-12-02時点では未設定）。

## How to get to it (user POV)

- どのページでも、ヘッダーの「参加する」を押す。
- トップの「Lv1から参加する」を押す。
- 古いURL（共有された `/ahead-hub/join` や、記事本文の `/ahead-hub/contact` へのリンク）を開く。

## Driving it with verify.sh

Preconditions:

- `verify.sh doctor` が `OK`。
- `src/site.config.mjs` の `contactUrl` の現在の値を確かめておく。

- **参加の行き先。** 記事ページを開き、ヘッダーの「参加する」を押す。`verify.sh page /ahead-hub/articles/ articles` の後に `verify.sh link articles "参加する" join` を実行する。`join.html` がトップで、`id="join"` の節がある。
- **代表窓口。** `join.html` の `#join` 内の「代表に連絡する」のhrefが `contactUrl` と一致し、`target="_blank"`。リンクは開かない。
- **古いURL。** `verify.sh page /ahead-hub/members/ old-members` などで開き、保存したDOMの `meta http-equiv="refresh"` の `url=` が上の対応表どおり。
- **証拠。** `articles`、`join`、`old-*` のDOMとPNG。

## Gotchas

- 転送ページはJavaScriptで即座に移動するので、`--dump-dom` の結果は移動先のページになることがある。対応表は `dist/<旧パス>/index.html` の `meta refresh` でも確かめられる。
- 「参加する」はヘッダーとフッターに同じ文字列がある。`link` は最初に見つかったもの（ヘッダー）を使う。
- 代表窓口は外部への入口。リンクは開かず、送信もしない。
