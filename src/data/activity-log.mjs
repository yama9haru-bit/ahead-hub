// 活動ログ（トップの「いま、動いている。」に新しい順で出る）。新しい活動は先頭に1件足す。
// lv: 対象のLv（1〜3の配列）。kind: 種類の短い名前。featured: true の1件だけ、絵つきで大きく出す。
export const activityLog = [
  { date: '2026.11.06', kind: '講習会', title: 'AI講習会 #1「お金とAIの話」', summary: 'AIが「相談相手」から「最後までやってくれる相手」に変わった話と、AIで仕組みを作る始め方。', lv: [1, 2], featured: true },
  { date: '2026.09', kind: 'LLC', title: '第2回LLC：自分の仕事をエージェントに任せる1週間', lv: [2] },
  { date: '2026.08', kind: 'コミュニティ', title: 'Discordにレベル制を導入', lv: [1, 2, 3] },
  { date: '2026.08', kind: '教材', title: 'エージェント基礎 7日間テキスト', lv: [2] },
  { date: '2026.08.03', kind: '記事', title: 'AIノート「モデル選びから環境づくりへ」', lv: [3], href: 'notes/model-to-harness-lv2-lv3' },
  { date: '2026.07.18', kind: '告知', title: '第2回LLC 参加者募集', lv: [2], href: 'news/llc-2026-recruit' },
  { date: '2026.06.21', kind: '総会', title: '第2回総会', lv: [1, 2, 3], href: 'reports/second-general-meeting' },
  { date: '2026.06.18', kind: '総会', title: '第1回総会', lv: [1, 2, 3], href: 'reports/first-general-meeting' },
];
