export type VenueVideo = {
  title: string
  publisher: string
} & ({ youtube: string } | { file: string; page: string })

export const venueVideos: Partial<Record<string, VenueVideo[]>> = {
  puls: [{ title: 'RBØR live on the PULS dance floor', publisher: 'RBØR', youtube: 'wQpBLqQazvc' }],
  opings: [{ title: 'Inside Oping’s at Tirana Castle', publisher: 'Kalaja e Tiranës', youtube: 'Lyr9qyogTkQ' }],
  salt: [{ title: 'The atmosphere at SALT Tirana', publisher: 'SALT Tirana',
    file: 'https://salt.al/assets/media/v_tirana.mp4', page: 'https://salt.al/tirana/' }],
  'sofra-ariut': [{ title: 'A look at the family spaces at Sofra e Ariut', publisher: 'Sofra e Ariut',
    file: 'https://sofraeariut.com/wp-content/uploads/2024/05/sofra-lojrat-reels-3.mp4', page: 'https://sofraeariut.com/our-place/' }],
  pyramid: [{ title: 'The redesigned Pyramid of Tirana', publisher: '1001 FUTURES TV', youtube: 'YUondaxOkLo' }],
  dajti: [
    { title: 'The cable car ride in 4K', publisher: 'RanmataPOV Ch.', youtube: 'FQ-qH4bwtMo' },
    { title: 'How to reach the lower station', publisher: 'Dajti Ekspres', youtube: 'VzcF6gqgXJg' },
  ],
  'dajti-adventure': [{ title: 'From the cable car to the adventure park', publisher: 'Dajti Ekspres', youtube: 'phxCOFAbgzQ' }],
  'petrela-zipline': [{ title: 'See the zip line above Petrelë', publisher: 'Top Channel Albania', youtube: 'KsT05mLpWG0' }],
  'arena-karting': [{ title: 'A look inside the karting circuit', publisher: 'Arena Karting Albania', youtube: 'Ch_PqkA9Sks' }],
  albaniannight: [{ title: 'An evening at Albanian Night', publisher: 'Albanian Night',
    file: 'https://albaniannight.com/wp-content/uploads/2026/06/desktop-video-compress.mp4', page: 'https://albaniannight.com/' }],
  bazaar: [{ title: 'Walk through the New Bazaar', publisher: 'Tirana Walks', youtube: '3Btgyi8Ihmo' }],
  bunkart1: [{ title: 'A visitor’s walk through Bunk’Art 1', publisher: 'WalkIn', youtube: 'anIu73X6Rbk' }],
  'house-of-leaves': [{ title: 'See the House of Leaves from outside', publisher: 'Want To Go', youtube: 'CyzTr3o2zjQ' }],
}
