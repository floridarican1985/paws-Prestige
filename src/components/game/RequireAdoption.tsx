import { Link } from '@tanstack/react-router'
import { Loader2, PawPrint } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useGame } from '@/game/store'

/** Gate for game screens: waits for the save to load and asks new players to adopt first. */
export function RequireAdoption({ children }: { children: React.ReactNode }) {
  const hydrated = useGame((s) => s.hydrated)
  const adopted = useGame((s) => s.adopted)
  if (!hydrated)
    return (
      <div className="grid min-h-[70vh] place-items-center text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
      </div>
    )
  if (!adopted)
    return (
      <div className="grid min-h-[70vh] place-items-center px-6">
        <div className="max-w-md text-center">
          <PawPrint className="mx-auto mb-4 size-10 text-gold-deep" />
          <h1 className="mb-2 text-3xl font-semibold">
            Your estate is waiting
          </h1>
          <p className="mb-6 text-muted-foreground">
            Adopt your trio of pets to unlock the estate, the Championship Arena
            and your wallet.
          </p>
          <Button asChild size="lg">
            <Link to="/adopt">Adopt your pets</Link>
          </Button>
        </div>
      </div>
    )
  return <>{children}</>
}
