/**
 * All stubbed game content lives here: the pet roster, care items, tricks,
 * the furniture catalog, Championship opponents, trophies and seed wallet
 * history. A later milestone moves the player-specific parts to Netlify
 * Database and serves opponents from real player entries.
 */

export type SpeciesId =
  | 'golden'
  | 'mainecoon'
  | 'lop'
  | 'macaw'
  | 'ferret'
  | 'fox'
  | 'lion'
  | 'cheetah'
  | 'gerbil'
  | 'hamster'
  | 'bengal'
  | 'ragdoll'
  | 'German Shepherd'
  | 'poodle'
  | 'Chihuahua'

export type BodyPlan = 'dog' | 'cat' | 'rabbit' | 'bird' | 'ferret' | 'fox'
export type ZoneId = 'nooks' | 'lounge' | 'backyard' | 'arena'
export type ContestType = 'agility' | 'tricks' | 'prestige'
export type AnimKey =
  | 'sit'
  | 'spin'
  | 'jump'
  | 'rollover'
  | 'beg'
  | 'wave'
  | 'bow'
  | 'hurdle'
  | 'weave'
  | 'tunnel'
  | 'beam'

export interface Coat {
  id: string
  name: string
  /** main fur / feather colour */
  primary: string
  /** belly, muzzle, chest */
  secondary: string
  /** ear tips, markings, beak, nose */
  accent: string
  /** sheen tint used by the fur material */
  sheen: string
  exotic?: boolean
}

export interface Species {
  id: SpeciesId
  name: string
  plan: BodyPlan
  image: string
  blurb: string
  temperament: string
  /** innate 1–10 aptitude per contest */
  aptitude: Record<ContestType, number>
  coats: Coat[]
  suggestedNames: string[]
}

export const EXOTIC_COATS: Coat[] = [
  {
    id: 'gilded',
    name: 'Gilded Sovereign',
    primary: '#d9a93f',
    secondary: '#f6dc8f',
    accent: '#8a5a12',
    sheen: '#ffe7a3',
    exotic: true,
  },
  {
    id: 'moonlit',
    name: 'Moonlit Silver',
    primary: '#b9c0cc',
    secondary: '#eef1f5',
    accent: '#4a5060',
    sheen: '#ffffff',
    exotic: true,
  },
  {
    id: 'aurora',
    name: 'Onyx Aurora',
    primary: '#1d1f2b',
    secondary: '#3a3f5c',
    accent: '#59e0c5',
    sheen: '#7fd8ff',
    exotic: true,
  },
]

export const SPECIES: Species[] = [
  {
    id: 'golden',
    name: 'Golden Retriever',
    plan: 'dog',
    image: '/img/pet-golden.jpg',
    blurb:
      'Eager, athletic and endlessly loyal — a natural on the agility course.',
    temperament: 'Loyal · Athletic',
    aptitude: { agility: 9, tricks: 8, prestige: 6 },
    coats: [
      {
        id: 'honey',
        name: 'Honey Gold',
        primary: '#c98d3e',
        secondary: '#e8c08a',
        accent: '#2b1d14',
        sheen: '#ffd9a0',
      },
      {
        id: 'cream',
        name: 'English Cream',
        primary: '#e6cfa6',
        secondary: '#f5e8d0',
        accent: '#2b1d14',
        sheen: '#fff1d6',
      },
      {
        id: 'red',
        name: 'Field Red',
        primary: '#a85a26',
        secondary: '#c98450',
        accent: '#22160f',
        sheen: '#ffb980',
      },
    ],
    suggestedNames: ['Biscuit', 'Maple', 'Sunny', 'Duke'],
  },
  {
    id: 'mainecoon',
    name: 'Maine Coon Cat',
    plan: 'cat',
    image: '/img/pet-mainecoon.jpg',
    blurb: 'A gentle giant with a lion’s ruff — dazzling in the prestige ring.',
    temperament: 'Regal · Gentle',
    aptitude: { agility: 6, tricks: 6, prestige: 10 },
    coats: [
      {
        id: 'tabby',
        name: 'Brown Tabby',
        primary: '#7a5a3c',
        secondary: '#c9ab88',
        accent: '#2a1e14',
        sheen: '#e9c9a0',
      },
      {
        id: 'silver',
        name: 'Silver Smoke',
        primary: '#8d8f94',
        secondary: '#d7d8db',
        accent: '#2c2d31',
        sheen: '#f2f4f8',
      },
      {
        id: 'ginger',
        name: 'Ginger',
        primary: '#c46a2b',
        secondary: '#eab07a',
        accent: '#5a2a0e',
        sheen: '#ffc490',
      },
    ],
    suggestedNames: ['Atlas', 'Juniper', 'Sable', 'Rumi'],
  },
  {
    id: 'lop',
    name: 'Holland Lop Rabbit',
    plan: 'rabbit',
    image: '/img/pet-lop.jpg',
    blurb: 'Pocket-sized and springy — surprising power over the hurdles.',
    temperament: 'Curious · Bouncy',
    aptitude: { agility: 8, tricks: 5, prestige: 8 },
    coats: [
      {
        id: 'fawn',
        name: 'Fawn',
        primary: '#d6b48a',
        secondary: '#f3e6d2',
        accent: '#7a5636',
        sheen: '#fff0db',
      },
      {
        id: 'broken',
        name: 'Broken Black',
        primary: '#f2efe9',
        secondary: '#ffffff',
        accent: '#26221f',
        sheen: '#ffffff',
      },
      {
        id: 'chocolate',
        name: 'Chocolate',
        primary: '#5c3d2a',
        secondary: '#8a6248',
        accent: '#2a1a10',
        sheen: '#c99c7c',
      },
    ],
    suggestedNames: ['Clover', 'Mochi', 'Pip', 'Hazel'],
  },
  {
    id: 'macaw',
    name: 'Blue-and-Gold Macaw',
    plan: 'bird',
    image: '/img/pet-macaw.jpg',
    blurb:
      'Brilliant, vocal and theatrical — the crowd favourite for trick shows.',
    temperament: 'Brilliant · Showy',
    aptitude: { agility: 7, tricks: 10, prestige: 8 },
    coats: [
      {
        id: 'classic',
        name: 'Classic Blue & Gold',
        primary: '#1f6fd1',
        secondary: '#f2b51d',
        accent: '#1b1b1b',
        sheen: '#8fd0ff',
      },
      {
        id: 'scarlet',
        name: 'Scarlet Flame',
        primary: '#c8231f',
        secondary: '#f5c227',
        accent: '#1d3f8f',
        sheen: '#ffb3a0',
      },
      {
        id: 'hyacinth',
        name: 'Hyacinth',
        primary: '#2d3a9c',
        secondary: '#f2d24a',
        accent: '#111111',
        sheen: '#a8b4ff',
      },
    ],
    suggestedNames: ['Kiwi', 'Sol', 'Echo', 'Indigo'],
  },
  {
    id: 'ferret',
    name: 'Ferret',
    plan: 'ferret',
    image: '/img/pet-ferret.jpg',
    blurb: 'Slinky and fearless — tunnels are its home turf.',
    temperament: 'Playful · Fearless',
    aptitude: { agility: 9, tricks: 7, prestige: 5 },
    coats: [
      {
        id: 'sable',
        name: 'Sable',
        primary: '#6e5038',
        secondary: '#e9dcc4',
        accent: '#2a1c12',
        sheen: '#d6b48c',
      },
      {
        id: 'albino',
        name: 'Champagne',
        primary: '#e8d9bd',
        secondary: '#fbf5ea',
        accent: '#c48a7a',
        sheen: '#fff6e6',
      },
      {
        id: 'panda',
        name: 'Panda',
        primary: '#3b3633',
        secondary: '#f6f3ee',
        accent: '#1a1715',
        sheen: '#bfb6ae',
      },
    ],
    suggestedNames: ['Noodle', 'Ziggy', 'Bandit', 'Wren'],
  },
  {
    id: 'fox',
    name: 'Red Fox',
    plan: 'fox',
    image: '/img/pet-fox.jpg',
    blurb: 'Quick, clever and striking — a rare, high-ceiling all-rounder.',
    temperament: 'Clever · Swift',
    aptitude: { agility: 9, tricks: 8, prestige: 9 },
    coats: [
      {
        id: 'red',
        name: 'Ember Red',
        primary: '#c4541c',
        secondary: '#f1e6d8',
        accent: '#231812',
        sheen: '#ffab70',
      },
      {
        id: 'arctic',
        name: 'Arctic Mist',
        primary: '#e9ecef',
        secondary: '#ffffff',
        accent: '#3a3a3a',
        sheen: '#ffffff',
      },
      {
        id: 'cross',
        name: 'Cross Fox',
        primary: '#8a4a26',
        secondary: '#d9c3a8',
        accent: '#141414',
        sheen: '#d79a6a',
      },
    ],
    suggestedNames: ['Rook', 'Saffron', 'Vixen', 'Fable'],
  },
  {
    id: 'lion',
    name: 'Lioness',
    plan: 'cat',
    image: '/img/pet-lioness.png',
    blurb:
      'Powerful, calm and regal — muscle over the whole agility course.',
    temperament: 'Regal · Mighty',
    aptitude: { agility: 8, tricks: 5, prestige: 10 },
    coats: [
      {
        id: 'tawny',
        name: 'Savanna Tawny',
        primary: '#c29a5e',
        secondary: '#e6d2a8',
        accent: '#5a3d20',
        sheen: '#ffe0b0',
      },
      {
        id: 'dusk',
        name: 'Dusk Lioness',
        primary: '#9a7248',
        secondary: '#cbb387',
        accent: '#3d2a14',
        sheen: '#ffd9a0',
      },
    ],
    suggestedNames: ['Nala', 'Sarabi', 'Amara', 'Zuri'],
  },
  {
    id: 'cheetah',
    name: 'Cheetah',
    plan: 'cat',
    image: '/img/pet-cheetah.png',
    blurb: 'Built for pure speed with unmatched agility and keen focus.',
    temperament: 'Swift · Alert',
    aptitude: { agility: 10, tricks: 6, prestige: 8 },
    coats: [
      { id: 'spotted', name: 'Savanna Spotted', primary: '#d99b52', secondary: '#f5e1c0', accent: '#1f1812', sheen: '#ffe4b5' },
      { id: 'king', name: 'King Cheetah', primary: '#c8863b', secondary: '#edd3a8', accent: '#140f0a', sheen: '#ffd79a' },
    ],
    suggestedNames: ['Jewels', 'Dash', 'Blitz', 'Savanna'],
  },
  {
    id: 'gerbil',
    name: 'Mongolian Gerbil',
    plan: 'ferret',
    image: '/img/pet-gerbil.png',
    blurb: 'Curious, social burrower with boundless energy and quick reflexes.',
    temperament: 'Curious · Nimble',
    aptitude: { agility: 8, tricks: 7, prestige: 5 },
    coats: [
      {
        id: 'agouti',
        name: 'Golden Agouti',
        primary: '#b57c44',
        secondary: '#f2e6d5',
        accent: '#2b1e14',
        sheen: '#ffdca8',
      },
      {
        id: 'dove',
        name: 'Dove Grey',
        primary: '#9a97a0',
        secondary: '#e8e6ea',
        accent: '#2e2c30',
        sheen: '#f2f0f4',
      },
    ],
    suggestedNames: ['Pip', 'Nugget', 'Scamper', 'Toby'],
  },
  {
    id: 'hamster',
    name: 'Golden Hamster',
    plan: 'ferret',
    image: '/img/pet-hamster.png',
    blurb: 'Round, cheeky and surprisingly quick on a sprint wheel.',
    temperament: 'Sweet · Busy',
    aptitude: { agility: 6, tricks: 7, prestige: 6 },
    coats: [
      {
        id: 'golden',
        name: 'Classic Golden',
        primary: '#d09a4e',
        secondary: '#f7ecd9',
        accent: '#4a3018',
        sheen: '#ffe6b8',
      },
      {
        id: 'panda-ham',
        name: 'Panda',
        primary: '#3b3633',
        secondary: '#f8f5f0',
        accent: '#1a1715',
        sheen: '#e8e0d4',
      },
    ],
    suggestedNames: ['Biscuit', 'Mochi', 'Poppy', 'Gus'],
  },
  {
    id: 'bengal',
    name: 'Bengal Cat',
    plan: 'cat',
    image: '/img/pet-bengal.png',
    blurb: 'A wild-pattern athlete that treats every obstacle like a jungle.',
    temperament: 'Athletic · Bold',
    aptitude: { agility: 9, tricks: 7, prestige: 8 },
    coats: [
      {
        id: 'rosette',
        name: 'Golden Rosette',
        primary: '#c98e4a',
        secondary: '#f0dfc0',
        accent: '#241708',
        sheen: '#ffe2a8',
      },
      {
        id: 'snow',
        name: 'Snow Marble',
        primary: '#d9c9b0',
        secondary: '#f5efe4',
        accent: '#6a5236',
        sheen: '#fff2dc',
      },
    ],
    suggestedNames: ['Raja', 'Jungle', 'Ember', 'Suki'],
  },
  {
    id: 'ragdoll',
    name: 'Ragdoll Cat',
    plan: 'cat',
    image: '/img/pet-ragdoll.png',
    blurb: 'A silken gentle giant with sky-blue eyes and show-ring poise.',
    temperament: 'Plush · Mellow',
    aptitude: { agility: 5, tricks: 7, prestige: 10 },
    coats: [
      {
        id: 'sealpoint',
        name: 'Seal Point',
        primary: '#e8ddcc',
        secondary: '#faf5ec',
        accent: '#3d2b20',
        sheen: '#fff6e8',
      },
      {
        id: 'bluepoint',
        name: 'Blue Point',
        primary: '#dde2e8',
        secondary: '#f7f9fb',
        accent: '#4a5560',
        sheen: '#ffffff',
      },
    ],
    suggestedNames: ['Willow', 'Cloud', 'Maple', 'Blue'],
  },
  {
    id: 'German Shepherd',
    name: 'German Shepherd',
    plan: 'dog',
    image: '/img/pet-shepherd.png',
    blurb: 'Focused, fearless and precise — a natural champion on course.',
    temperament: 'Brave · Focused',
    aptitude: { agility: 9, tricks: 8, prestige: 7 },
    coats: [
      {
        id: 'saddle',
        name: 'Classic Saddle',
        primary: '#6e5636',
        secondary: '#d9c39a',
        accent: '#1f1710',
        sheen: '#e0bd80',
      },
      {
        id: 'sable',
        name: 'Sable',
        primary: '#8a6a40',
        secondary: '#c9ab7c',
        accent: '#241a10',
        sheen: '#d9b070',
      },
    ],
    suggestedNames: ['Rex', 'Astra', 'Kaiser', 'Freya'],
  },
  {
    id: 'poodle',
    name: 'Standard Poodle',
    plan: 'dog',
    image: '/img/pet-poodle.png',
    blurb: 'Elegant and whip-smart, with a spring in every step.',
    temperament: 'Elegant · Sharp',
    aptitude: { agility: 8, tricks: 10, prestige: 9 },
    coats: [
      {
        id: 'pearl',
        name: 'Pearl White',
        primary: '#f2ede4',
        secondary: '#fbf8f1',
        accent: '#4a3a2c',
        sheen: '#ffffff',
      },
      {
        id: 'apricot',
        name: 'Apricot',
        primary: '#dfa45c',
        secondary: '#f4dcae',
        accent: '#5a3a1c',
        sheen: '#ffe4b0',
      },
    ],
    suggestedNames: ['Coco', 'Remy', 'Gigi', 'Preston'],
  },
  {
    id: 'Chihuahua',
    name: 'Chihuahua',
    plan: 'dog',
    image: '/img/pet-chihuahua.png',
    blurb: 'Tiny, bold and apple-headed — big heart, bigger ears.',
    temperament: 'Bold · Devoted',
    aptitude: { agility: 7, tricks: 9, prestige: 7 },
    coats: [
      {
        id: 'fawn',
        name: 'Fawn & Cream',
        primary: '#c99a62',
        secondary: '#f2e4cc',
        accent: '#3d2a1a',
        sheen: '#ffe6c0',
      },
      {
        id: 'blacktan',
        name: 'Black & Tan',
        primary: '#33291f',
        secondary: '#c99a62',
        accent: '#171008',
        sheen: '#c9a878',
      },
    ],
    suggestedNames: ['Tiro', 'Pepito', 'Luna', 'Coco'],
  },
]

export const speciesById = (id: SpeciesId) => SPECIES.find((s) => s.id === id)!

/* ------------------------------------------------------------------ care */

export type CareKind = 'feed' | 'groom' | 'train' | 'play'

export interface CareEffects {
  hunger?: number
  hygiene?: number
  energy?: number
  happiness?: number
  agility?: number
}

export interface FoodItem {
  id: string
  name: string
  tier: 'Everyday' | 'Treat' | 'Gourmet'
  price: number
  xp: number
  effects: CareEffects
  description: string
}

export const FOODS: FoodItem[] = [
  {
    id: 'kibble',
    name: 'Farmhouse Kibble',
    tier: 'Everyday',
    price: 5,
    xp: 12,
    effects: { hunger: 30, happiness: 2 },
    description: 'Balanced daily nutrition.',
  },
  {
    id: 'salmon-bites',
    name: 'Wild Salmon Bites',
    tier: 'Treat',
    price: 15,
    xp: 20,
    effects: { hunger: 12, happiness: 12 },
    description: 'Omega-rich, coat-boosting treat.',
  },
  {
    id: 'berry-crunch',
    name: 'Berry Crunch Biscuits',
    tier: 'Treat',
    price: 12,
    xp: 18,
    effects: { hunger: 10, happiness: 10, energy: 4 },
    description: 'Hand-baked with blueberries.',
  },
  {
    id: 'filet',
    name: 'Herb-Crusted Filet',
    tier: 'Gourmet',
    price: 45,
    xp: 40,
    effects: { hunger: 45, happiness: 18, energy: 8 },
    description: 'Chef-prepared, plated to order.',
  },
  {
    id: 'fruit-platter',
    name: 'Tropical Fruit Platter',
    tier: 'Gourmet',
    price: 38,
    xp: 36,
    effects: { hunger: 38, happiness: 16, hygiene: 3 },
    description: 'Mango, papaya and fresh greens.',
  },
]

export interface GroomItem {
  id: string
  name: string
  price: number
  xp: number
  effects: CareEffects
  description: string
}

export const GROOMING: GroomItem[] = [
  {
    id: 'brush',
    name: 'Boar-Bristle Brushing',
    price: 0,
    xp: 10,
    effects: { hygiene: 12, happiness: 4 },
    description: 'Detangles and lifts the coat.',
  },
  {
    id: 'bath',
    name: 'Oatmeal Bubble Bath',
    price: 18,
    xp: 24,
    effects: { hygiene: 35, happiness: -2, energy: -4 },
    description: 'Deep clean with gentle oat foam.',
  },
  {
    id: 'blowout',
    name: 'Salon Blow-Out',
    price: 25,
    xp: 28,
    effects: { hygiene: 20, happiness: 8 },
    description: 'Volume and shine for the show ring.',
  },
  {
    id: 'show-style',
    name: 'Championship Coat Styling',
    price: 60,
    xp: 50,
    effects: { hygiene: 40, happiness: 12 },
    description: 'Full show prep — maximum gloss.',
  },
]

export interface Trick {
  id: string
  name: string
  anim: AnimKey
  category: 'trick' | 'agility'
  difficulty: 1 | 2 | 3
  description: string
}

export const TRICKS: Trick[] = [
  {
    id: 'sit',
    name: 'Sit & Stay',
    anim: 'sit',
    category: 'trick',
    difficulty: 1,
    description: 'The foundation of every routine.',
  },
  {
    id: 'spin',
    name: 'Spin',
    anim: 'spin',
    category: 'trick',
    difficulty: 1,
    description: 'A crisp 360° turn on cue.',
  },
  {
    id: 'bow',
    name: 'Take a Bow',
    anim: 'bow',
    category: 'trick',
    difficulty: 2,
    description: 'A graceful finish for the judges.',
  },
  {
    id: 'wave',
    name: 'Wave Hello',
    anim: 'wave',
    category: 'trick',
    difficulty: 2,
    description: 'Paw — or wing — raised to greet.',
  },
  {
    id: 'beg',
    name: 'Stand Tall',
    anim: 'beg',
    category: 'trick',
    difficulty: 2,
    description: 'Balance up on the hind legs.',
  },
  {
    id: 'rollover',
    name: 'Roll Over',
    anim: 'rollover',
    category: 'trick',
    difficulty: 3,
    description: 'A full barrel roll.',
  },
  {
    id: 'backflip',
    name: 'Leap of Faith',
    anim: 'jump',
    category: 'trick',
    difficulty: 3,
    description: 'A soaring vertical leap.',
  },
  {
    id: 'hurdle',
    name: 'Hurdle Jumps',
    anim: 'hurdle',
    category: 'agility',
    difficulty: 1,
    description: 'Clear the bar cleanly at speed.',
  },
  {
    id: 'weave',
    name: 'Weave Poles',
    anim: 'weave',
    category: 'agility',
    difficulty: 2,
    description: 'Slalom through six poles.',
  },
  {
    id: 'tunnel',
    name: 'Tunnel Dash',
    anim: 'tunnel',
    category: 'agility',
    difficulty: 2,
    description: 'In and out without hesitation.',
  },
  {
    id: 'beam',
    name: 'Balance Beam',
    anim: 'beam',
    category: 'agility',
    difficulty: 3,
    description: 'Steady paws on a narrow plank.',
  },
]

export const MAX_TRICK_LEVEL = 5

export interface Toy {
  id: string
  name: string
  price: number
  showcases: AnimKey
  effects: CareEffects
  description: string
  color: string
}

export const TOYS: Toy[] = [
  {
    id: 'ball',
    name: 'Tennis Ball',
    price: 0,
    showcases: 'jump',
    effects: { happiness: 14, energy: -10 },
    description: 'Classic fetch.',
    color: '#d7e83a',
  },
  {
    id: 'rope',
    name: 'Braided Rope',
    price: 10,
    showcases: 'spin',
    effects: { happiness: 16, energy: -8 },
    description: 'Tug-of-war favourite.',
    color: '#c2402f',
  },
  {
    id: 'feather',
    name: 'Feather Wand',
    price: 14,
    showcases: 'beg',
    effects: { happiness: 18, energy: -9 },
    description: 'Irresistible to chase.',
    color: '#6a3fd6',
  },
  {
    id: 'puzzle',
    name: 'Treat Puzzle',
    price: 30,
    showcases: 'bow',
    effects: { happiness: 20, energy: -5, agility: 2 },
    description: 'Brain-teasing reward box.',
    color: '#2f8fd1',
  },
]

/* -------------------------------------------------------------- catalog */

export type SlotId =
  | 'bowl'
  | 'bed'
  | 'decor'
  | 'sofa'
  | 'rug'
  | 'feature'
  | 'fountain'
  | 'prop'
  | 'trees'
  | 'theme'
  | 'jumps'
  | 'collar'

export interface CatalogItem {
  id: string
  name: string
  slot: SlotId
  zone: ZoneId | 'pet'
  price: number
  /** awarded only through Championship wins (Creator Rewards) */
  reward?: boolean
  /** survives a Prestige reset and is shown with a star */
  prestige?: boolean
  /** colours consumed by the 3D scene */
  colors: { main: string; trim?: string; extra?: string }
  /** extra variant hint for the 3D scene */
  variant?: string
  /** contest bonus points granted while equipped */
  bonus?: Partial<Record<ContestType, number>>
  description: string
}

export const CATALOG: CatalogItem[] = [
  // Nooks — per pet
  {
    id: 'bowl-ceramic',
    name: 'Speckled Ceramic Bowls',
    slot: 'bowl',
    zone: 'nooks',
    price: 0,
    colors: { main: '#efe6d8', trim: '#3d6b58' },
    description: 'Hand-thrown stoneware.',
  },
  {
    id: 'bowl-steel',
    name: 'Brushed Steel Bowls',
    slot: 'bowl',
    zone: 'nooks',
    price: 80,
    colors: { main: '#b8bcc2', trim: '#6c7078' },
    variant: 'metal',
    description: 'Sleek and spotless.',
  },
  {
    id: 'bowl-gold',
    name: 'Gilded Luxury Bowls',
    slot: 'bowl',
    zone: 'nooks',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#d4a53c', trim: '#f4e1a1' },
    variant: 'metal',
    bonus: { prestige: 4 },
    description: 'Creator Reward · 24k finish.',
  },
  {
    id: 'bed-plush',
    name: 'Cloud Plush Bed',
    slot: 'bed',
    zone: 'nooks',
    price: 0,
    colors: { main: '#e9dfcf', trim: '#b9a78a' },
    description: 'Deep, sink-in comfort.',
  },
  {
    id: 'bed-velvet',
    name: 'Emerald Velvet Bed',
    slot: 'bed',
    zone: 'nooks',
    price: 150,
    colors: { main: '#1f5c47', trim: '#c9a24a' },
    description: 'Tufted with brass piping.',
  },
  {
    id: 'bed-royal',
    name: 'Royal Canopy Bed',
    slot: 'bed',
    zone: 'nooks',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#6b1f2e', trim: '#e0b84f' },
    variant: 'canopy',
    bonus: { prestige: 5 },
    description: 'Creator Reward · fit for a champion.',
  },
  {
    id: 'decor-fern',
    name: 'Potted Fern',
    slot: 'decor',
    zone: 'nooks',
    price: 0,
    colors: { main: '#3f7a3a', trim: '#b5643a' },
    variant: 'plant',
    description: 'A little green.',
  },
  {
    id: 'decor-lamp',
    name: 'Brass Reading Lamp',
    slot: 'decor',
    zone: 'nooks',
    price: 60,
    colors: { main: '#c79a45', trim: '#fff1c9' },
    variant: 'lamp',
    description: 'Warm glow for naps.',
  },
  {
    id: 'decor-shelf',
    name: 'Trophy Shelf',
    slot: 'decor',
    zone: 'nooks',
    price: 120,
    colors: { main: '#6b4a2f', trim: '#e2b64a' },
    variant: 'shelf',
    bonus: { tricks: 2 },
    description: 'Show off the silverware.',
  },

  // Lounge
  {
    id: 'sofa-linen',
    name: 'Linen Cloud Sofa',
    slot: 'sofa',
    zone: 'lounge',
    price: 0,
    colors: { main: '#ddd2c0', trim: '#7a5c3e' },
    description: 'Washable, cat-proof linen.',
  },
  {
    id: 'sofa-velvet',
    name: 'Emerald Velvet Chesterfield',
    slot: 'sofa',
    zone: 'lounge',
    price: 260,
    colors: { main: '#1e5a45', trim: '#3b2618' },
    description: 'Deep-buttoned luxury.',
  },
  {
    id: 'sofa-leather',
    name: 'Cognac Leather Sofa',
    slot: 'sofa',
    zone: 'lounge',
    price: 340,
    colors: { main: '#8a4b22', trim: '#2a1a10' },
    variant: 'leather',
    description: 'Ages beautifully.',
  },
  {
    id: 'rug-boucle',
    name: 'Cream Bouclé Rug',
    slot: 'rug',
    zone: 'lounge',
    price: 0,
    colors: { main: '#efe7da' },
    description: 'Soft woven wool.',
  },
  {
    id: 'rug-persian',
    name: 'Heritage Persian Rug',
    slot: 'rug',
    zone: 'lounge',
    price: 180,
    colors: { main: '#8c2f2a', trim: '#e2c78c' },
    description: 'Hand-knotted heirloom.',
  },
  {
    id: 'rug-champion',
    name: 'Champion’s Crest Rug',
    slot: 'rug',
    zone: 'lounge',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#1d2b52', trim: '#e0b84f' },
    description: 'Creator Reward · woven gold crest.',
  },
  {
    id: 'feature-post',
    name: 'Sisal Scratching Post',
    slot: 'feature',
    zone: 'lounge',
    price: 0,
    colors: { main: '#c8a978', trim: '#e9dfcf' },
    variant: 'post',
    description: 'Satisfies every claw.',
  },
  {
    id: 'feature-perch',
    name: 'Driftwood Perch Tree',
    slot: 'feature',
    zone: 'lounge',
    price: 140,
    colors: { main: '#8f7457', trim: '#3f7a3a' },
    variant: 'perch',
    description: 'For birds and climbers.',
  },
  {
    id: 'feature-tower',
    name: 'Grand Cat Tower',
    slot: 'feature',
    zone: 'lounge',
    price: 220,
    colors: { main: '#e9dfcf', trim: '#6b4a2f' },
    variant: 'tower',
    description: 'Four levels of lookout.',
  },

  // Backyard
  {
    id: 'fountain-stone',
    name: 'Weathered Stone Fountain',
    slot: 'fountain',
    zone: 'backyard',
    price: 0,
    colors: { main: '#bdb5a6', trim: '#8f877a' },
    description: 'Gentle trickling water.',
  },
  {
    id: 'fountain-marble',
    name: 'Tiered Marble Fountain',
    slot: 'fountain',
    zone: 'backyard',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#f1eee8', trim: '#d4a53c' },
    variant: 'tiered',
    description: 'Creator Reward · three cascading tiers.',
  },
  {
    id: 'prop-ballpit',
    name: 'Fetch Ball Basket',
    slot: 'prop',
    zone: 'backyard',
    price: 0,
    colors: { main: '#8f6a43', extra: '#d7e83a' },
    variant: 'basket',
    description: 'A basket of tennis balls.',
  },
  {
    id: 'prop-pool',
    name: 'Splash Pool',
    slot: 'prop',
    zone: 'backyard',
    price: 160,
    colors: { main: '#4fb0d9', trim: '#ffffff' },
    variant: 'pool',
    bonus: { agility: 2 },
    description: 'Cooling summer dips.',
  },
  {
    id: 'prop-gazebo',
    name: 'White Garden Gazebo',
    slot: 'prop',
    zone: 'backyard',
    price: 320,
    colors: { main: '#f4f1ea', trim: '#3f6b4f' },
    variant: 'gazebo',
    description: 'Shade for lazy afternoons.',
  },
  {
    id: 'trees-oak',
    name: 'English Oaks',
    slot: 'trees',
    zone: 'backyard',
    price: 0,
    colors: { main: '#3f6e34', trim: '#5a4030' },
    description: 'Broad summer canopy.',
  },
  {
    id: 'trees-blossom',
    name: 'Cherry Blossoms',
    slot: 'trees',
    zone: 'backyard',
    price: 200,
    colors: { main: '#f2b7c6', trim: '#4a3226' },
    description: 'Pink spring blooms.',
  },
  {
    id: 'trees-autumn',
    name: 'Autumn Maples',
    slot: 'trees',
    zone: 'backyard',
    price: 200,
    colors: { main: '#d0702a', trim: '#4a3226' },
    description: 'Fiery golden-hour leaves.',
  },

  // Arena
  {
    id: 'theme-classic',
    name: 'Classic Red & White',
    slot: 'theme',
    zone: 'arena',
    price: 0,
    colors: { main: '#c8342b', trim: '#f4f1ea' },
    description: 'Traditional course colours.',
  },
  {
    id: 'theme-royal',
    name: 'Royal Blue',
    slot: 'theme',
    zone: 'arena',
    price: 180,
    colors: { main: '#2449a8', trim: '#f4f1ea' },
    bonus: { agility: 1 },
    description: 'Competition-grade finish.',
  },
  {
    id: 'theme-gold',
    name: 'Championship Gold',
    slot: 'theme',
    zone: 'arena',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#d4a53c', trim: '#1d2b52' },
    bonus: { agility: 4 },
    description: 'Creator Reward · upgradeable.',
  },
  {
    id: 'jumps-standard',
    name: 'Standard Hurdles',
    slot: 'jumps',
    zone: 'arena',
    price: 0,
    colors: { main: '#f4f1ea' },
    description: 'Adjustable training bars.',
  },
  {
    id: 'jumps-pro',
    name: 'Carbon Pro Hurdles',
    slot: 'jumps',
    zone: 'arena',
    price: 0,
    reward: true,
    colors: { main: '#2b2f36', trim: '#59e0c5' },
    variant: 'pro',
    bonus: { agility: 5 },
    description: 'Creator Reward · upgradeable agility part.',
  },

  // Pet accessories
  {
    id: 'collar-leather',
    name: 'Tan Leather Collar',
    slot: 'collar',
    zone: 'pet',
    price: 0,
    colors: { main: '#8a5a32', trim: '#c9a24a' },
    description: 'Classic and supple.',
  },
  {
    id: 'collar-emerald',
    name: 'Emerald Silk Collar',
    slot: 'collar',
    zone: 'pet',
    price: 90,
    colors: { main: '#1f6b4f', trim: '#e0c070' },
    bonus: { prestige: 2 },
    description: 'With brass name tag.',
  },
  {
    id: 'collar-crown',
    name: 'Crown Jewel Collar',
    slot: 'collar',
    zone: 'pet',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#6b1f2e', trim: '#f1d27a' },
    bonus: { prestige: 6 },
    description: 'Creator Reward · gem-set gold.',
  },
  {
    id: 'collar-aurora',
    name: 'Aurora Halo Collar',
    slot: 'collar',
    zone: 'pet',
    price: 0,
    reward: true,
    prestige: true,
    colors: { main: '#1d1f2b', trim: '#59e0c5' },
    bonus: { prestige: 5, tricks: 2 },
    description: 'Creator Reward · iridescent glow.',
  },
]

export const catalogById = (id: string) => CATALOG.find((c) => c.id === id)

export const REWARD_POOL = CATALOG.filter((c) => c.reward)

/** Starter items every new estate owns. */
export const STARTER_ITEMS = CATALOG.filter(
  (c) => c.price === 0 && !c.reward,
).map((c) => c.id)

/* ------------------------------------------------------------ progression */

export const ESTATE_STAGES = [
  {
    name: 'Cozy Cottage',
    from: 1,
    to: 20,
    description: 'A snug home with a patch of lawn.',
  },
  {
    name: 'Garden Villa',
    from: 21,
    to: 40,
    description: 'Flower beds, lanterns and a proper patio.',
  },
  {
    name: 'Country Manor',
    from: 41,
    to: 60,
    description: 'Clipped topiary and a grand fountain plaza.',
  },
  {
    name: 'Grand Estate',
    from: 61,
    to: 80,
    description: 'Gold-trimmed halls and a pro-grade arena.',
  },
  {
    name: 'Prestige Palace',
    from: 81,
    to: 100,
    description: 'The pinnacle — and the gateway to Prestige.',
  },
] as const

export const MAX_LEVEL = 100

/* ---------------------------------------------------------- Championship */

export const DIVISIONS = [
  { id: 'bronze', name: 'Bronze League', minPoints: 0, color: '#b07a4a' },
  { id: 'silver', name: 'Silver League', minPoints: 300, color: '#9aa3ad' },
  { id: 'gold', name: 'Gold League', minPoints: 800, color: '#d4a53c' },
  {
    id: 'platinum',
    name: 'Platinum League',
    minPoints: 1600,
    color: '#7fb8c9',
  },
  { id: 'diamond', name: 'Diamond League', minPoints: 3000, color: '#8fd0ff' },
] as const

export const ELITE_DIVISION = {
  id: 'elite',
  name: 'Prestige Elite',
  minPoints: 0,
  color: '#e0b84f',
} as const

export const CONTESTS: {
  id: ContestType
  name: string
  description: string
}[] = [
  {
    id: 'agility',
    name: 'Agility Grand Prix',
    description:
      'Speed and precision through hurdles, weaves, tunnel and beam.',
  },
  {
    id: 'tricks',
    name: 'Trick Showcase',
    description: 'A judged freestyle routine of learned tricks.',
  },
  {
    id: 'prestige',
    name: 'Prestige Pageant',
    description: 'Coat gloss, grooming, poise and accessories.',
  },
]

export interface Opponent {
  id: string
  owner: string
  petName: string
  species: SpeciesId
  /** base rating 0–100 before division scaling */
  rating: number
  prestigeStars: number
  coat: string
}

export const OPPONENTS: Opponent[] = [
  {
    id: 'op1',
    owner: 'meadowbrook_kennels',
    petName: 'Sir Barkley',
    species: 'golden',
    rating: 62,
    prestigeStars: 0,
    coat: 'cream',
  },
  {
    id: 'op2',
    owner: 'velvetpaws',
    petName: 'Duchess Fluff',
    species: 'mainecoon',
    rating: 70,
    prestigeStars: 1,
    coat: 'silver',
  },
  {
    id: 'op3',
    owner: 'hopscotch.lops',
    petName: 'Thumper Royale',
    species: 'lop',
    rating: 55,
    prestigeStars: 0,
    coat: 'broken',
  },
  {
    id: 'op4',
    owner: 'aviary_atelier',
    petName: 'Captain Azure',
    species: 'macaw',
    rating: 74,
    prestigeStars: 2,
    coat: 'hyacinth',
  },
  {
    id: 'op5',
    owner: 'ferretfiesta',
    petName: 'Zoom Zoom',
    species: 'ferret',
    rating: 58,
    prestigeStars: 0,
    coat: 'panda',
  },
  {
    id: 'op6',
    owner: 'foxglove.estate',
    petName: 'Lady Ember',
    species: 'fox',
    rating: 78,
    prestigeStars: 1,
    coat: 'red',
  },
  {
    id: 'op7',
    owner: 'northwind_retrievers',
    petName: 'Comet',
    species: 'golden',
    rating: 66,
    prestigeStars: 0,
    coat: 'red',
  },
  {
    id: 'op8',
    owner: 'catsofkensington',
    petName: 'Mr. Whiskerton',
    species: 'mainecoon',
    rating: 60,
    prestigeStars: 0,
    coat: 'ginger',
  },
  {
    id: 'op9',
    owner: 'gildedgarden',
    petName: 'Solstice',
    species: 'fox',
    rating: 84,
    prestigeStars: 3,
    coat: 'arctic',
  },
]

export const LEADERBOARD = [
  {
    rank: 1,
    owner: 'gildedgarden',
    pets: 'Solstice, Orion, Belle',
    points: 4820,
    stars: 3,
  },
  {
    rank: 2,
    owner: 'aviary_atelier',
    pets: 'Captain Azure, Mango, Opal',
    points: 4410,
    stars: 2,
  },
  {
    rank: 3,
    owner: 'foxglove.estate',
    pets: 'Lady Ember, Rusty, Fern',
    points: 3995,
    stars: 1,
  },
  {
    rank: 4,
    owner: 'velvetpaws',
    pets: 'Duchess Fluff, Tux, Nova',
    points: 3540,
    stars: 1,
  },
  {
    rank: 5,
    owner: 'northwind_retrievers',
    pets: 'Comet, Aspen, Bolt',
    points: 2980,
    stars: 0,
  },
  {
    rank: 6,
    owner: 'hopscotch.lops',
    pets: 'Thumper Royale, Bun, Pebble',
    points: 2210,
    stars: 0,
  },
]

/* ---------------------------------------------------------- trophies */

export interface TrophyDef {
  id: string
  name: string
  description: string
  /** Prestige Cash value when traded in the Exchange Shop */
  valueCents: number
  counter: CounterKey
  target: number
}

export type CounterKey =
  | 'feeds'
  | 'grooms'
  | 'trainings'
  | 'plays'
  | 'wins'
  | 'contests'
  | 'level'
  | 'mastered'
  | 'purchases'

export const TROPHIES: TrophyDef[] = [
  {
    id: 'first-feast',
    name: 'First Feast',
    description: 'Feed a pet for the first time.',
    valueCents: 10,
    counter: 'feeds',
    target: 1,
  },
  {
    id: 'spa-regular',
    name: 'Spa Regular',
    description: 'Groom your pets 10 times.',
    valueCents: 25,
    counter: 'grooms',
    target: 10,
  },
  {
    id: 'dedicated-coach',
    name: 'Dedicated Coach',
    description: 'Complete 15 training sessions.',
    valueCents: 30,
    counter: 'trainings',
    target: 15,
  },
  {
    id: 'playmate',
    name: 'Best Playmate',
    description: 'Play with your pets 10 times.',
    valueCents: 20,
    counter: 'plays',
    target: 10,
  },
  {
    id: 'trick-master',
    name: 'Trick Master',
    description: 'Master any trick to level 5.',
    valueCents: 50,
    counter: 'mastered',
    target: 1,
  },
  {
    id: 'debut',
    name: 'Arena Debut',
    description: 'Enter your first Championship contest.',
    valueCents: 15,
    counter: 'contests',
    target: 1,
  },
  {
    id: 'first-win',
    name: 'First Rosette',
    description: 'Win a Championship contest.',
    valueCents: 40,
    counter: 'wins',
    target: 1,
  },
  {
    id: 'hat-trick',
    name: 'Hat Trick',
    description: 'Win 3 Championship contests.',
    valueCents: 75,
    counter: 'wins',
    target: 3,
  },
  {
    id: 'decorator',
    name: 'Interior Designer',
    description: 'Buy 3 estate items.',
    valueCents: 25,
    counter: 'purchases',
    target: 3,
  },
  {
    id: 'level-25',
    name: 'Garden Villa Owner',
    description: 'Reach Level 25.',
    valueCents: 100,
    counter: 'level',
    target: 25,
  },
  {
    id: 'level-50',
    name: 'Lord of the Manor',
    description: 'Reach Level 50.',
    valueCents: 200,
    counter: 'level',
    target: 50,
  },
  {
    id: 'level-100',
    name: 'Prestige Ready',
    description: 'Reach Level 100.',
    valueCents: 500,
    counter: 'level',
    target: 100,
  },
]

/* ---------------------------------------------------------- wallet */

export const WALLET_RULES = {
  /** minimum redeemable balance before a PayPal withdrawal is allowed */
  minWithdrawalCents: 1000,
  /** base reward for one completed rewarded video ad */
  adRewardCents: 5,
  dailyAdCap: 12,
  withdrawalOptionsCents: [1000, 2500, 5000],
} as const

export type TxType = 'ad' | 'pvp' | 'trophy' | 'withdrawal' | 'bonus'
export type TxStatus =
  'completed' | 'pending' | 'processing' | 'paid' | 'failed'

export interface Transaction {
  id: string
  type: TxType
  label: string
  amountCents: number
  status: TxStatus
  at: string
  reference?: string
}

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-welcome',
    type: 'bonus',
    label: 'Welcome to Paws & Prestige',
    amountCents: 150,
    status: 'completed',
    at: new Date('2026-12-10T15:00:00Z').toISOString(),
  },
]

export const CASH_START_CENTS = 150
export const COINS_START = 400
