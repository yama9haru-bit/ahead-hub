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
  tagline: '人間の知性とAIをつなぎ、仲間とともに、一歩先へ進む学生AIコミュニティ。',
  discordInviteUrl: null,
  contactEmail: null,
  socials: [],
  // いいね機能フロント仕込み(非表示)。有効化する時はtrueにし、likesWorkerUrlにWorkerのURLを入れる。
  likesEnabled: false,
  likesWorkerUrl: null,
};
