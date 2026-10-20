# 参加・問い合わせ

参加ページにはDiscordへの参加リンク、問い合わせページには連絡先のメールアドレスが出る。どちらも `src/site.config.mjs` の値（`discordInviteUrl`、`contactEmail`）で決まり、値が `null` の間は準備中の文面が出る。

## Sub-features

- `join-discord`：`discordInviteUrl` があれば「Discordに参加する」のリンク、なければ「参加用のDiscordリンクは現在準備中です。」。
- `contact-email`：`contactEmail` があれば `contact-email-link` の `mailto:` リンク、なければ「公開用の連絡窓口は現在整備中です。」で始まる文面。
- `socials`：`socials` に項目があれば、ヘッダーとフッターにリンクが出る。

## How to get to it (user POV)

- ヘッダーの「参加する」ボタンを押す。
- フッターの「お問い合わせ」を押す。
- `/ahead-hub/join`、`/ahead-hub/contact` を直接開く。

## Driving it with verify.sh

Preconditions:

- `verify.sh doctor` が `OK`。
- `src/site.config.mjs` の `discordInviteUrl`、`contactEmail`、`socials` の現在の値を確かめておく（2026-10-20時点ではすべて未設定）。

- **参加ページ。** トップでヘッダーのボタンを押す。`verify.sh link home "参加する ↗" join` を実行する。未設定なら `join.html` の `join-pending` が「参加用のDiscordリンクは現在準備中です。」。設定済みなら「Discordに参加する」のhrefが設定値と一致する。
- **問い合わせページ。** フッターのリンクを押す。`verify.sh link home "お問い合わせ" contact` を実行する。未設定なら `contact.html` に「公開用の連絡窓口は現在整備中です。」がある。設定済みなら `contact-email-link` のhrefが `mailto:<設定値>`。
- **SNS。** `socials` に項目があれば、`home.html` のヘッダーとフッターにその `label` と `url` のリンクがある。
- **証拠。** `home`、`join`、`contact` のDOMとPNG。

## Gotchas

- 「参加する」ボタンの文字には矢印（`↗`）が含まれる。`link` には `home.html` で確かめた実際の文字列を渡す。
- 値を設定したかどうかの検証のために `site.config.mjs` を書き換えない。検証は現在の値に対して行う。
- Discordの招待URLやメールは外部への入口。リンクは開かず、送信もしない。
