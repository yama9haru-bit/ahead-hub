// 記事タグの固定語彙(1箇所で定義。content.config.ts のschemaとscripts/配下の検証スクリプトが参照する)
export const ALLOWED_TAGS = ['生成AI', 'AI活用', '勉強会', 'イベント', '総会', '告知', 'ロードマップ', 'コミュニティ'];

// タグ→URLセーフslug(/articles/tags/<slug>/ のページ生成・絞り込みリンクに使用)
export const TAG_SLUGS = {
  '生成AI': 'generative-ai',
  'AI活用': 'ai-usage',
  '勉強会': 'study-session',
  'イベント': 'event',
  '総会': 'general-meeting',
  '告知': 'announcement',
  'ロードマップ': 'roadmap',
  'コミュニティ': 'community',
};

export const siteConfig = {
  name: 'AHEAD',
  tagline: 'AIを武器に、仲間と学び、差をつけ、稼げるようになる。京都大学を中心にした学生のAIコミュニティ。',
  discordInviteUrl: null,
  contactEmail: null,
  // 代表窓口（参加の連絡先）。Discordの招待リンクはサイトに載せない（2026-12-02 本人判断）
  contactUrl: 'https://portfolio-site-beta-pink-87.vercel.app/card',
  socials: [],
  // いいね機能フロント仕込み(非表示)。有効化する時はtrueにし、likesWorkerUrlにWorkerのURLを入れる。
  likesEnabled: false,
  likesWorkerUrl: null,
};
