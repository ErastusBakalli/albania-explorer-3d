export const tripInterests = {
  night: 'Nightlife & Clubs', food: 'Traditional Albanian Food', hiking: 'Adventure & Hiking', beach: 'Beaches & Swimming',
  hidden: 'Hidden Gems', culture: 'Culture & History', sport: 'Football & Sports', live: 'Live Music', shopping: 'Shopping',
  luxury: 'Luxury Experiences', local: 'Local Experiences', mountain: 'Mountain Escapes', photo: 'Photography',
  romance: 'Romantic Experiences', relaxing: 'Relaxation', family: 'Family Activities', rural: 'Rural Tourism',
  villages: 'Traditional Villages', farms: 'Local Farms & Agritourism', festivals: 'Festivals & Events',
} as const
export type TripInterest = keyof typeof tripInterests
