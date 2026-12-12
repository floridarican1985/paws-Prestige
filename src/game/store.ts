import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  CASH_START_CENTS,
  CATALOG,
  COINS_START,
  DIVISIONS,
  ELITE_DIVISION,
  ESTATE_STAGES,
  FOODS,
  GROOMING,
  MAX_LEVEL,
  MAX_TRICK_LEVEL,
  SEED_TRANSACTIONS,
  STARTER_ITEMS,
  TOYS,
  TRICKS,
  TROPHIES,
  WALLET_RULES,
  catalogById,
  type AnimKey,
  type CareEffects,
  type CareKind,
  type ContestType,
  type CounterKey,
  type SlotId,
  type SpeciesId,
  type Transaction,
  type ZoneId,
} from './fixtures'

/* ----------------------------------------------------------------- types */

export interface PetStats {
  hunger: number
  hygiene: number
  energy: number
  happiness: number
  agility: number
}

export interface Pet {
  id: string
  name: string
  species: SpeciesId
  coat: string
  collar: string
  stats: PetStats
  /** trick id → mastery level 0–5 */
  tricks: Record<string, number>
  /** per-pet nook furnishing */
  nook: { bowl: string; bed: string; decor: string }
}

export interface PetAction {
  petId: string
  kind: CareKind | 'agility' | 'contest'
  anim?: AnimKey
  itemId?: string
  at: number
}

export interface ContestRecord {
  id: string
  contest: ContestType
  petId: string
  petName: string
  opponent: string
  opponentPet: string
  myScore: number
  theirScore: number
  won: boolean
  division: string
  at: string
  rewards: { coins: number; cashCents: number; xp: number; itemId?: string }
}

export interface AdoptionChoice {
  species: SpeciesId
  name: string
  coat: string
}

type LoungeSlots = { sofa: string; rug: string; feature: string }
type BackyardSlots = { fountain: string; prop: string; trees: string }
type ArenaSlots = { theme: string; jumps: string }

export interface GameState {
  hydrated: boolean
  adopted: boolean
  pets: Pet[]
  selectedPetId: string | null
  zone: ZoneId

  level: number
  xp: number
  prestigeStars: number

  coins: number
  cashCents: number

  owned: string[]
  gearLevels: Record<string, number>
  lounge: LoungeSlots
  backyard: BackyardSlots
  arena: ArenaSlots

  counters: Record<CounterKey, number>
  trophies: Record<string, 'earned' | 'traded'>

  champPoints: number
  contests: ContestRecord[]

  transactions: Transaction[]
  ads: { day: string; watched: number }

  lastAction: PetAction | null
  levelUpFlash: number | null

  /* actions */
  adopt: (choices: AdoptionChoice[]) => void
  resetGame: () => void
  selectPet: (id: string) => void
  setZone: (zone: ZoneId) => void
  feed: (petId: string, foodId: string) => ActionResult
  groom: (petId: string, groomId: string) => ActionResult
  train: (petId: string, trickId: string) => ActionResult
  play: (petId: string, toyId: string) => ActionResult
  tick: () => void
  buyItem: (itemId: string) => ActionResult
  equip: (itemId: string, petId?: string) => void
  upgradeGear: (itemId: string) => ActionResult
  setCoat: (petId: string, coatId: string) => void
  recordContest: (
    record: Omit<ContestRecord, 'id' | 'at' | 'division'>,
  ) => ContestRecord
  creditCash: (
    tx: Omit<Transaction, 'id' | 'at' | 'status'> & {
      status?: Transaction['status']
    },
  ) => void
  recordAdView: () => boolean
  tradeTrophy: (trophyId: string) => ActionResult
  recordWithdrawal: (tx: Transaction) => void
  updateTransaction: (id: string, patch: Partial<Transaction>) => void
  prestige: () => ActionResult
  dismissLevelUp: () => void
}

export type ActionResult =
  { ok: true; message: string } | { ok: false; message: string }

/* --------------------------------------------------------------- helpers */

export const xpToNext = (level: number) => Math.round(40 + level * 6)
export const stageForLevel = (level: number) =>
  Math.min(ESTATE_STAGES.length - 1, Math.floor((level - 1) / 20))
export const rewardMultiplier = (stars: number) => 1 + stars * 0.25
export const cashMultiplier = (stars: number) => 1 + stars * 0.2

export function divisionFor(points: number, stars: number) {
  if (stars > 0 && points >= DIVISIONS[DIVISIONS.length - 1].minPoints)
    return ELITE_DIVISION
  let d: (typeof DIVISIONS)[number] = DIVISIONS[0]
  for (const div of DIVISIONS) if (points >= div.minPoints) d = div
  return d
}

export const divisionIndex = (points: number) => {
  let i = 0
  DIVISIONS.forEach((d, idx) => {
    if (points >= d.minPoints) i = idx
  })
  return i
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n * 10) / 10))
const uid = (p: string) =>
  `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
const today = () => new Date().toISOString().slice(0, 10)

function applyEffects(stats: PetStats, e: CareEffects): PetStats {
  return {
    hunger: clamp(stats.hunger + (e.hunger ?? 0)),
    hygiene: clamp(stats.hygiene + (e.hygiene ?? 0)),
    energy: clamp(stats.energy + (e.energy ?? 0)),
    happiness: clamp(stats.happiness + (e.happiness ?? 0)),
    agility: clamp(stats.agility + (e.agility ?? 0)),
  }
}

const freshCounters = (): Record<CounterKey, number> => ({
  feeds: 0,
  grooms: 0,
  trainings: 0,
  plays: 0,
  wins: 0,
  contests: 0,
  level: 1,
  mastered: 0,
  purchases: 0,
})

const initialData = () => ({
  adopted: false,
  pets: [] as Pet[],
  selectedPetId: null as string | null,
  zone: 'nooks' as ZoneId,
  level: 1,
  xp: 0,
  prestigeStars: 0,
  coins: COINS_START,
  cashCents: CASH_START_CENTS,
  owned: [...STARTER_ITEMS],
  gearLevels: {} as Record<string, number>,
  lounge: { sofa: 'sofa-linen', rug: 'rug-boucle', feature: 'feature-post' },
  backyard: {
    fountain: 'fountain-stone',
    prop: 'prop-ballpit',
    trees: 'trees-oak',
  },
  arena: { theme: 'theme-classic', jumps: 'jumps-standard' },
  counters: freshCounters(),
  trophies: {} as Record<string, 'earned' | 'traded'>,
  champPoints: 0,
  contests: [] as ContestRecord[],
  transactions: [...SEED_TRANSACTIONS],
  ads: { day: today(), watched: 0 },
  lastAction: null as PetAction | null,
  levelUpFlash: null as number | null,
})

/** Award XP (with prestige multiplier) and roll over levels. */
function withXp(s: GameState, amount: number): Partial<GameState> {
  let xp = s.xp + Math.round(amount * rewardMultiplier(s.prestigeStars))
  let level = s.level
  let leveled = false
  while (level < MAX_LEVEL && xp >= xpToNext(level)) {
    xp -= xpToNext(level)
    level += 1
    leveled = true
  }
  if (level >= MAX_LEVEL) xp = Math.min(xp, xpToNext(MAX_LEVEL))
  return {
    xp,
    level,
    levelUpFlash: leveled ? level : s.levelUpFlash,
    counters: { ...s.counters, level },
  }
}

/** Mark any newly satisfied trophies as earned. */
function withTrophies(
  counters: Record<CounterKey, number>,
  trophies: GameState['trophies'],
) {
  const next = { ...trophies }
  for (const t of TROPHIES) {
    if (!next[t.id] && counters[t.counter] >= t.target) next[t.id] = 'earned'
  }
  return next
}

function updatePet(pets: Pet[], id: string, fn: (p: Pet) => Pet) {
  return pets.map((p) => (p.id === id ? fn(p) : p))
}

/* ------------------------------------------------------------------ store */

export const useGame = create<GameState>()(
  persist(
    (set, get) => {
      /** shared bookkeeping for every care action */
      const commit = (
        patch: Partial<GameState>,
        counter: CounterKey,
        xp: number,
        action: PetAction,
      ) => {
        const s = get()
        const counters = {
          ...s.counters,
          ...(patch.counters ?? {}),
          [counter]: s.counters[counter] + 1,
        }
        const merged = { ...s, ...patch, counters } as GameState
        const xpPatch = withXp(merged, xp)
        const finalCounters = { ...counters, level: xpPatch.level ?? s.level }
        set({
          ...patch,
          ...xpPatch,
          counters: finalCounters,
          trophies: withTrophies(finalCounters, s.trophies),
          lastAction: action,
          selectedPetId: action.petId,
        })
      }

      return {
        hydrated: false,
        ...initialData(),

        adopt: (choices) => {
          const pets: Pet[] = choices.map((c, i) => ({
            id: `pet-${i + 1}`,
            name: c.name.trim() || 'Buddy',
            species: c.species,
            coat: c.coat,
            collar: 'collar-leather',
            stats: {
              hunger: 72,
              hygiene: 64,
              energy: 88,
              happiness: 75,
              agility: 8,
            },
            tricks: Object.fromEntries(TRICKS.map((t) => [t.id, 0])),
            nook: {
              bowl: 'bowl-ceramic',
              bed: 'bed-plush',
              decor: 'decor-fern',
            },
          }))
          set({
            ...initialData(),
            adopted: true,
            pets,
            selectedPetId: pets[0]?.id ?? null,
          })
        },

        resetGame: () => set({ ...initialData() }),

        selectPet: (id) => set({ selectedPetId: id }),
        setZone: (zone) => set({ zone }),

        feed: (petId, foodId) => {
          const s = get()
          const food = FOODS.find((f) => f.id === foodId)
          const pet = s.pets.find((p) => p.id === petId)
          if (!food || !pet)
            return { ok: false, message: 'Pick a pet and a food first.' }
          if (s.coins < food.price)
            return { ok: false, message: `You need ${food.price} Gold Coins.` }
          if (pet.stats.hunger >= 98)
            return { ok: false, message: `${pet.name} is already full.` }
          commit(
            {
              coins: s.coins - food.price,
              pets: updatePet(s.pets, petId, (p) => ({
                ...p,
                stats: applyEffects(p.stats, food.effects),
              })),
            },
            'feeds',
            food.xp,
            { petId, kind: 'feed', itemId: foodId, at: Date.now() },
          )
          return { ok: true, message: `${pet.name} enjoyed the ${food.name}.` }
        },

        groom: (petId, groomId) => {
          const s = get()
          const g = GROOMING.find((x) => x.id === groomId)
          const pet = s.pets.find((p) => p.id === petId)
          if (!g || !pet) return { ok: false, message: 'Pick a pet first.' }
          if (s.coins < g.price)
            return { ok: false, message: `You need ${g.price} Gold Coins.` }
          commit(
            {
              coins: s.coins - g.price,
              pets: updatePet(s.pets, petId, (p) => ({
                ...p,
                stats: applyEffects(p.stats, g.effects),
              })),
            },
            'grooms',
            g.xp,
            { petId, kind: 'groom', itemId: groomId, at: Date.now() },
          )
          return { ok: true, message: `${pet.name}'s coat is gleaming.` }
        },

        train: (petId, trickId) => {
          const s = get()
          const trick = TRICKS.find((t) => t.id === trickId)
          const pet = s.pets.find((p) => p.id === petId)
          if (!trick || !pet)
            return { ok: false, message: 'Pick a pet and a skill.' }
          if (pet.stats.energy < 12)
            return {
              ok: false,
              message: `${pet.name} is too tired — let them rest or eat.`,
            }
          const lvl = pet.tricks[trickId] ?? 0
          if (lvl >= MAX_TRICK_LEVEL)
            return { ok: false, message: `${trick.name} is already mastered.` }
          const newLvl = lvl + 1
          const agilityGain =
            trick.category === 'agility' ? 4 + trick.difficulty : 1
          commit(
            {
              pets: updatePet(s.pets, petId, (p) => ({
                ...p,
                tricks: { ...p.tricks, [trickId]: newLvl },
                stats: applyEffects(p.stats, {
                  energy: -12,
                  happiness: 3,
                  hunger: -4,
                  agility: agilityGain,
                }),
              })),
              counters: {
                ...s.counters,
                mastered:
                  s.counters.mastered + (newLvl === MAX_TRICK_LEVEL ? 1 : 0),
              },
            },
            'trainings',
            25 + trick.difficulty * 10,
            {
              petId,
              kind: trick.category === 'agility' ? 'agility' : 'train',
              anim: trick.anim,
              itemId: trickId,
              at: Date.now(),
            },
          )
          return {
            ok: true,
            message: `${pet.name} improved ${trick.name} to level ${newLvl}.`,
          }
        },

        play: (petId, toyId) => {
          const s = get()
          const toy = TOYS.find((t) => t.id === toyId)
          const pet = s.pets.find((p) => p.id === petId)
          if (!toy || !pet)
            return { ok: false, message: 'Pick a pet and a toy.' }
          if (
            !s.owned.includes(`toy-${toy.id}`) &&
            toy.price > 0 &&
            s.coins < toy.price
          )
            return { ok: false, message: `You need ${toy.price} Gold Coins.` }
          if (pet.stats.energy < 8)
            return { ok: false, message: `${pet.name} needs a nap first.` }
          // Show off the best learned trick, falling back to the toy's signature move.
          const learned = TRICKS.filter(
            (t) => t.category === 'trick' && (pet.tricks[t.id] ?? 0) > 0,
          ).sort((a, b) => (pet.tricks[b.id] ?? 0) - (pet.tricks[a.id] ?? 0))
          const anim = learned.length
            ? learned[Math.floor(Math.random() * learned.length)].anim
            : toy.showcases
          const buying = toy.price > 0 && !s.owned.includes(`toy-${toy.id}`)
          commit(
            {
              coins: buying ? s.coins - toy.price : s.coins,
              owned: buying ? [...s.owned, `toy-${toy.id}`] : s.owned,
              pets: updatePet(s.pets, petId, (p) => ({
                ...p,
                stats: applyEffects(p.stats, toy.effects),
              })),
            },
            'plays',
            18,
            { petId, kind: 'play', anim, itemId: toyId, at: Date.now() },
          )
          return {
            ok: true,
            message: learned.length
              ? `${pet.name} shows off a learned trick!`
              : `${pet.name} loves the ${toy.name}.`,
          }
        },

        tick: () => {
          const s = get()
          if (!s.adopted) return
          set({
            pets: s.pets.map((p) => ({
              ...p,
              stats: {
                ...p.stats,
                hunger: clamp(p.stats.hunger - 0.6),
                hygiene: clamp(p.stats.hygiene - 0.3),
                energy: clamp(p.stats.energy + 0.8),
                happiness: clamp(
                  p.stats.happiness -
                    (p.stats.hunger < 30 || p.stats.hygiene < 25 ? 0.8 : 0.1),
                ),
              },
            })),
          })
        },

        buyItem: (itemId) => {
          const s = get()
          const item = catalogById(itemId)
          if (!item) return { ok: false, message: 'Unknown item.' }
          if (s.owned.includes(itemId))
            return { ok: false, message: 'Already owned.' }
          if (item.reward)
            return {
              ok: false,
              message: 'Creator Rewards are won in the Championship Arena.',
            }
          if (s.coins < item.price)
            return {
              ok: false,
              message: `You need ${item.price - s.coins} more Gold Coins.`,
            }
          const counters = {
            ...s.counters,
            purchases: s.counters.purchases + 1,
          }
          set({
            coins: s.coins - item.price,
            owned: [...s.owned, itemId],
            counters,
            trophies: withTrophies(counters, s.trophies),
            ...withXp(s, 30),
          })
          return { ok: true, message: `${item.name} added to your estate.` }
        },

        equip: (itemId, petId) => {
          const s = get()
          const item = catalogById(itemId)
          if (!item || !s.owned.includes(itemId)) return
          const slot = item.slot as SlotId
          if (slot === 'collar' || item.zone === 'nooks') {
            const target = petId ?? s.selectedPetId
            if (!target) return
            set({
              pets: updatePet(s.pets, target, (p) =>
                slot === 'collar'
                  ? { ...p, collar: itemId }
                  : {
                      ...p,
                      nook: { ...p.nook, [slot]: itemId } as Pet['nook'],
                    },
              ),
            })
            return
          }
          if (item.zone === 'lounge')
            set({ lounge: { ...s.lounge, [slot]: itemId } as LoungeSlots })
          if (item.zone === 'backyard')
            set({
              backyard: { ...s.backyard, [slot]: itemId } as BackyardSlots,
            })
          if (item.zone === 'arena')
            set({ arena: { ...s.arena, [slot]: itemId } as ArenaSlots })
        },

        upgradeGear: (itemId) => {
          const s = get()
          const lvl = s.gearLevels[itemId] ?? 1
          const cost = 150 * lvl
          if (!s.owned.includes(itemId))
            return { ok: false, message: 'Win this part first.' }
          if (lvl >= 5) return { ok: false, message: 'Already at max level.' }
          if (s.coins < cost)
            return { ok: false, message: `Upgrade costs ${cost} Gold Coins.` }
          set({
            coins: s.coins - cost,
            gearLevels: { ...s.gearLevels, [itemId]: lvl + 1 },
          })
          return { ok: true, message: `Upgraded to level ${lvl + 1}.` }
        },

        setCoat: (petId, coatId) =>
          set({
            pets: updatePet(get().pets, petId, (p) => ({ ...p, coat: coatId })),
          }),

        recordContest: (r) => {
          const s = get()
          const record: ContestRecord = {
            ...r,
            id: uid('match'),
            at: new Date().toISOString(),
            division: divisionFor(s.champPoints, s.prestigeStars).name,
          }
          const counters = {
            ...s.counters,
            contests: s.counters.contests + 1,
            wins: s.counters.wins + (r.won ? 1 : 0),
          }
          const merged = { ...s, counters } as GameState
          const xpPatch = withXp(merged, r.rewards.xp)
          const finalCounters = { ...counters, level: xpPatch.level ?? s.level }
          const owned =
            r.rewards.itemId && !s.owned.includes(r.rewards.itemId)
              ? [...s.owned, r.rewards.itemId]
              : s.owned
          const tx: Transaction[] =
            r.rewards.cashCents > 0
              ? [
                  {
                    id: uid('tx'),
                    type: 'pvp',
                    label: `Championship win · ${r.petName} vs ${r.opponentPet}`,
                    amountCents: r.rewards.cashCents,
                    status: 'completed',
                    at: record.at,
                  },
                ]
              : []
          set({
            ...xpPatch,
            counters: finalCounters,
            trophies: withTrophies(finalCounters, s.trophies),
            coins: s.coins + r.rewards.coins,
            cashCents: s.cashCents + r.rewards.cashCents,
            owned,
            gearLevels: r.rewards.itemId
              ? { ...s.gearLevels, [r.rewards.itemId]: 1 }
              : s.gearLevels,
            champPoints: Math.max(
              0,
              s.champPoints +
                (r.won ? 60 + Math.round(r.myScore - r.theirScore) : -15),
            ),
            contests: [record, ...s.contests].slice(0, 40),
            transactions: [...tx, ...s.transactions],
            pets: updatePet(s.pets, r.petId, (p) => ({
              ...p,
              stats: applyEffects(p.stats, {
                energy: -15,
                happiness: r.won ? 10 : -4,
                hunger: -6,
              }),
            })),
            lastAction: {
              petId: r.petId,
              kind: 'contest',
              anim: r.won ? 'jump' : 'sit',
              at: Date.now(),
            },
          })
          return record
        },

        creditCash: ({ status, ...tx }) => {
          const s = get()
          set({
            cashCents: s.cashCents + tx.amountCents,
            transactions: [
              {
                ...tx,
                id: uid('tx'),
                at: new Date().toISOString(),
                status: status ?? 'completed',
              },
              ...s.transactions,
            ],
          })
        },

        recordAdView: () => {
          const s = get()
          const ads =
            s.ads.day === today() ? s.ads : { day: today(), watched: 0 }
          if (ads.watched >= WALLET_RULES.dailyAdCap) return false
          set({ ads: { ...ads, watched: ads.watched + 1 } })
          return true
        },

        tradeTrophy: (trophyId) => {
          const s = get()
          const t = TROPHIES.find((x) => x.id === trophyId)
          if (!t || s.trophies[trophyId] !== 'earned')
            return { ok: false, message: 'Trophy not available to trade.' }
          const value = Math.round(
            t.valueCents * cashMultiplier(s.prestigeStars),
          )
          set({
            trophies: { ...s.trophies, [trophyId]: 'traded' },
            cashCents: s.cashCents + value,
            transactions: [
              {
                id: uid('tx'),
                type: 'trophy',
                label: `Trophy exchange · ${t.name}`,
                amountCents: value,
                status: 'completed',
                at: new Date().toISOString(),
              },
              ...s.transactions,
            ],
          })
          return { ok: true, message: `Traded ${t.name}.` }
        },

        recordWithdrawal: (tx) => {
          const s = get()
          set({
            cashCents: s.cashCents + tx.amountCents,
            transactions: [tx, ...s.transactions],
          })
        },

        updateTransaction: (id, patch) =>
          set({
            transactions: get().transactions.map((t) =>
              t.id === id ? { ...t, ...patch } : t,
            ),
          }),

        prestige: () => {
          const s = get()
          if (s.level < MAX_LEVEL)
            return { ok: false, message: 'Reach Level 100 to unlock Prestige.' }
          const keepOwned = s.owned.filter(
            (id) => STARTER_ITEMS.includes(id) || catalogById(id)?.prestige,
          )
          set({
            level: 1,
            xp: 0,
            prestigeStars: s.prestigeStars + 1,
            owned: keepOwned,
            coins: COINS_START + 500 * (s.prestigeStars + 1),
            counters: { ...s.counters, level: 1 },
            levelUpFlash: null,
          })
          return {
            ok: true,
            message: `1st Prestige achieved! ★ ${s.prestigeStars + 1}`,
          }
        },

        dismissLevelUp: () => set({ levelUpFlash: null }),
      }
    },
    {
      name: 'paws-prestige-save-v1',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { hydrated, lastAction, levelUpFlash, ...rest } = s
        return Object.fromEntries(
          Object.entries(rest).filter(([, v]) => typeof v !== 'function'),
        )
      },
      onRehydrateStorage: () => () => {
        useGame.setState({ hydrated: true })
      },
    },
  ),
)

/* -------------------------------------------------------------- selectors */

export const contestBonus = (s: GameState, pet: Pet, contest: ContestType) => {
  const equipped = [
    pet.collar,
    pet.nook.bowl,
    pet.nook.bed,
    pet.nook.decor,
    s.lounge.sofa,
    s.lounge.rug,
    s.lounge.feature,
    s.backyard.prop,
    s.arena.theme,
    s.arena.jumps,
  ]
  return equipped.reduce((sum, id) => {
    const item = catalogById(id)
    const base = item?.bonus?.[contest] ?? 0
    const lvl = s.gearLevels[id] ?? 1
    return sum + base * (item?.reward ? 1 + (lvl - 1) * 0.5 : 1)
  }, 0)
}

export const itemsForSlot = (slot: SlotId) =>
  CATALOG.filter((c) => c.slot === slot)
