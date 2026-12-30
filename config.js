/* 공개 설정만 넣는 파일이에요. 비밀 키는 절대 넣지 마세요. / Public settings only. Never put secret keys here. */
window.MC_CONFIG = {
  GA4_ID: 'G-B5BGR5PRFN',
  // web | itch | crazygames. tools/build-stores.js writes the store builds with their own value.
  PLATFORM: 'web',
  // Our own play counter (counts only, nothing personal). Empty = off. KEY is the Supabase anon (public) key, never the service key.
  // supabase/counters.sql makes the table insert-only for this key. Off in the CrazyGames build.
  COUNTER: { URL: '', KEY: '' },
  // Our own sites on the blimp in the sky. Not shown on CrazyGames, which doesn't allow cross-promotion.
  HOUSE_ADS: [
    { id: 'aicostdesk', url: 'https://aicostdesk.com/?utm_source=spore_siege&utm_medium=sky_blimp', brand: 'aicostdesk.com',
      ko: 'AI 요금, 얼마 나올까? 계산기', en: 'What is AI costing you?', color: '#ffd25e' },
    { id: 'yecheukpan', url: 'https://yecheukpan.kr/?utm_source=spore_siege&utm_medium=sky_blimp', brand: 'yecheukpan.kr',
      ko: '예측판 · 시장이 매긴 확률', en: 'Market odds on coins and AI', color: '#8ff0d0' }
  ]
};
