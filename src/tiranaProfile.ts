export const interests = ['Culture & history', 'Albanian food', 'Sports & matches', 'Live music', 'Clubs', 'Social spots', 'Nature', 'Photography', 'Shopping', 'Kids’ activities', 'Quiet walks'] as const
export const companions = ['Solo', 'Couple', 'Friends', 'Family', 'Group'] as const
export const atmospheres = ['Quiet', 'Social', 'Lively'] as const
export const diets = ['Vegetarian', 'Vegan', 'Gluten-free', 'Halal'] as const
export const ages = ['Under 18', '18–19', '20–24', '25–39', '40–64', '65+', 'Mixed ages', '18–24', '25–34', '35–44', '45–59', '60+'] as const
type Interest = typeof interests[number]

export const moods = [
  { id: 'match', title: 'Match day', photo: 'arena', interests: ['Sports & matches'] },
  { id: 'food', title: 'Local flavors', photo: 'oda', interests: ['Albanian food'] },
  { id: 'night', title: 'After dark', photo: 'puls', interests: ['Clubs', 'Live music'] },
  { id: 'culture', title: 'Culture', photo: 'bunkart', interests: ['Culture & history'] },
  { id: 'slow', title: 'Slow day', photo: 'dajti', interests: ['Quiet walks', 'Nature'] },
] as const satisfies readonly { id: string; title: string; photo: string; interests: readonly Interest[] }[]

export type Profile = {
  companion: typeof companions[number]; size: number; age: typeof ages[number] | ''; interests: Interest[]
  atmosphere: typeof atmospheres[number] | ''; dietary: typeof diets[number][]
  date: string; start: string; end: string; budget: number | null; origin: string; transport: 'walk' | 'taxi' | 'car'; walking: number | null
  accessibility?: string[]
  moods: (typeof moods[number]['id'])[]; when: 'today' | 'tonight' | 'date'
  childrenUpToThree?: number
  ageDeclared?: boolean
}

