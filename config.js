/* 공개 설정만 넣는 파일이에요. 비밀 키는 절대 넣지 마세요. / Public settings only. Never put secret keys here. */
window.MC_CONFIG = {
  GA4_ID: 'G-B5BGR5PRFN',
  // web | itch | crazygames. tools/build-stores.js writes the store builds with their own value.
  PLATFORM: 'web',
  // Our own sites on the blimp in the sky. Not shown on CrazyGames, which doesn't allow cross-promotion.
  HOUSE_ADS: [
    { id: 'aicostdesk', url: 'https://aicostdesk.com/?utm_source=spore_siege&utm_medium=sky_blimp', brand: 'aicostdesk.com',
      ko: 'AI 요금, 얼마 나올까? 계산기', en: 'What is AI costing you?', color: '#ffd25e' },
    { id: 'cheatkey', url: 'https://cheatkey.kr/?utm_source=spore_siege&utm_medium=sky_blimp', brand: 'cheatkey.kr',
      ko: '직장인 치트키 · AI 꿀팁', en: 'Work smarter with AI', color: '#8ff0d0' }
  ]
};
