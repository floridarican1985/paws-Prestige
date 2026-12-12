import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  Crown,
  Dumbbell,
  Gem,
  Home,
  Medal,
  PawPrint,
  Sofa,
  Sparkles,
  Trees,
  Trophy,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/game/Logo'
import { CONTESTS, ESTATE_STAGES, SPECIES } from '@/game/fixtures'
import { useGame } from '@/game/store'
import { cdn } from '@/lib/img'

export const Route = createFileRoute('/')({
  component: Landing,
})

const ZONES = [
  {
    icon: Home,
    name: 'Pet Nooks',
    text: 'Each pet gets a personal alcove — bowls, treat jar, plush bed, toy box and décor, all yours to style.',
  },
  {
    icon: Sofa,
    name: 'The Lounge',
    text: 'A shared living room with sofas, rugs, scratching posts and perches where your trio unwinds together.',
  },
  {
    icon: Trees,
    name: 'The Backyard',
    text: 'Sun-drenched lawn, shade trees, a trickling fountain and play props for fetch and zoomies.',
  },
  {
    icon: Dumbbell,
    name: 'Agility Arena',
    text: 'Jumps, weave poles, tunnel and balance beam — practise every obstacle before you compete.',
  },
]

function Landing() {
  const adopted = useGame((s) => s.adopted && s.hydrated)
  const cta = adopted
    ? { to: '/estate' as const, label: 'Return to your estate' }
    : { to: '/adopt' as const, label: 'Adopt your trio' }

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative isolate min-h-[92vh] overflow-hidden text-white">
        <img
          src={cdn('/img/hero.jpg', 1920)}
          alt="A golden retriever, a maine coon cat and a holland lop rabbit resting on the lawn of a sunlit country estate"
          className="absolute inset-0 -z-20 size-full object-cover object-[70%_center]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[oklch(0.18_0.04_160/0.92)] via-[oklch(0.2_0.04_160/0.55)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-background to-transparent" />

        <header className="mx-auto flex max-w-content items-center justify-between px-6 py-5">
          <Logo light />
          <nav className="flex items-center gap-2">
            {adopted && (
              <Link
                to="/championship"
                className="hidden rounded-full px-4 py-2 text-sm font-semibold text-white/85 hover:text-white sm:block"
              >
                Championship
              </Link>
            )}
            <Button
              asChild
              variant="outline"
              className="rounded-full border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
            >
              <Link to={cta.to}>{adopted ? 'Play' : 'Start playing'}</Link>
            </Button>
          </nav>
        </header>

        <div className="mx-auto max-w-content px-6 pb-32 pt-[10vh]">
          <div className="max-w-xl animate-float-up">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-gold ring-1 ring-white/20 backdrop-blur">
              <Sparkles className="size-3.5" /> 3D pet estate · Championship
              season
            </p>
            <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              Raise three champions.{' '}
              <span className="gold-text italic">Build a legacy.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/80">
              Adopt a trio of lifelike pets, pamper them in a sunlit 3D estate,
              train them on a real agility course and take on other players’
              pets in the Championship Arena.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                asChild onClick={(e) => e.preventDefault(); netlifyIdentity.open(); }

                size="lg"
                className="h-12 rounded-full bg-gold px-7 text-base font-bold text-accent-foreground shadow-lg shadow-black/30 hover:bg-gold/90"
              >
                <Link to={cta.to}>
                  <PawPrint /> {cta.label} <ArrowRight />
                </Link>
              </Button>
              <span className="text-sm text-white/70">
                Free to play · Saves on this device
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Roster */}
      <section className="mx-auto max-w-content px-6 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">
              The roster
            </p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight">
              Choose any three to adopt
            </h2>
          </div>
          <p className="max-w-md text-muted-foreground">
            Every pet has its own name, needs and training. Each breed brings a
            different edge to agility, tricks or the prestige ring.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {SPECIES.map((s) => (
            <figure
              key={s.id}
              className="group overflow-hidden rounded-2xl bg-card ring-1 ring-border"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={cdn(s.image, 400, 500)}
                  alt={s.name}
                  loading="lazy"
                  className="size-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="p-3">
                <div className="font-display font-semibold leading-tight">
                  {s.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {s.temperament}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Zones */}
      <section className="bg-forest py-20 text-primary-foreground">
        <div className="mx-auto max-w-content px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            One seamless 3D estate
          </p>
          <h2 className="mt-2 max-w-2xl text-4xl font-semibold tracking-tight">
            Four zones, glide between them with a click
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {ZONES.map(({ icon: Icon, name, text }) => (
              <div key={name} className="bg-forest p-6">
                <Icon className="mb-5 size-7 text-gold" />
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mt-2 text-sm text-primary-foreground/75">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Championship + Prestige */}
      <section className="mx-auto grid max-w-content gap-6 px-6 py-20 lg:grid-cols-2">
        <div className="rounded-3xl bg-card p-8 ring-1 ring-border">
          <Trophy className="mb-4 size-8 text-gold-deep" />
          <h2 className="text-3xl font-semibold tracking-tight">
            The Championship Arena
          </h2>
          <p className="mt-3 text-muted-foreground">
            Enter your pets in asynchronous PvP contests against other players’
            pets and climb from Bronze to Diamond.
          </p>
          <ul className="mt-6 space-y-3">
            {CONTESTS.map((c) => (
              <li key={c.id} className="flex gap-3">
                <Medal className="mt-0.5 size-5 shrink-0 text-gold-deep" />
                <span>
                  <span className="font-semibold">{c.name}</span>
                  <span className="text-muted-foreground">
                    {' '}
                    — {c.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl bg-muted p-4 text-sm">
            Wins earn <strong>Creator Rewards</strong>: upgradeable agility
            parts, jewelled collars, gilded bowls and exclusive furniture.
          </p>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.3_0.06_162)] to-[oklch(0.2_0.04_160)] p-8 text-primary-foreground">
          <Crown className="mb-4 size-8 text-gold" />
          <h2 className="text-3xl font-semibold tracking-tight">
            Level 100 &amp; 1st Prestige
          </h2>
          <p className="mt-3 text-primary-foreground/75">
            Fast-paced XP takes your estate through five visual tiers. At Level
            100, Prestige for permanent stars, bigger multipliers and golden
            coats.
          </p>
          <ol className="mt-6 space-y-2">
            {ESTATE_STAGES.map((s, i) => (
              <li
                key={s.name}
                className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-2.5"
              >
                <span className="grid size-7 place-items-center rounded-full bg-gold text-xs font-extrabold text-accent-foreground">
                  {i + 1}
                </span>
                <span className="font-semibold">{s.name}</span>
                <span className="ml-auto text-xs tabular-nums text-primary-foreground/60">
                  Lv {s.from}–{s.to}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Economy */}
      <section className="mx-auto max-w-content px-6 pb-24">
        <div className="grid items-center gap-8 rounded-3xl bg-secondary p-8 md:grid-cols-[1.2fr_1fr] md:p-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">
              Two currencies
            </p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight">
              Spend Gold Coins. Earn Prestige Cash.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Gold Coins buy food, treats, grooming and upgrades. Prestige Cash
              is earned by winning Championships, trading in trophies and
              watching optional reward videos, then withdrawn through PayPal
              from your wallet.
            </p>
            <Button asChild size="lg" className="mt-7 rounded-full">
              <Link to={cta.to}>
                {cta.label} <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="grid gap-3">
            {[
              {
                icon: Trophy,
                t: 'PvP Championship wins',
                d: 'Cash on every victory, scaled by division',
              },
              {
                icon: Medal,
                t: 'Trophy Exchange',
                d: 'Trade achievements for redeemable cash',
              },
              {
                icon: Gem,
                t: 'Watch Ad for Cash Bonus',
                d: 'Optional, capped daily',
              },
              {
                icon: Wallet,
                t: 'Withdraw via PayPal',
                d: 'From a $10.00 minimum',
              },
            ].map(({ icon: Icon, t, d }) => (
              <div
                key={t}
                className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-border"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-forest text-gold">
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="text-sm text-muted-foreground">{d}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-6 text-sm text-muted-foreground">
          <Logo />
          <span>
            Cash rewards are subject to verification and the reward terms.
          </span>
        </div>
      </footer>
    </div>
  )
}
