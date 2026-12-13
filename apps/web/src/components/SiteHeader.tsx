import Link from 'next/link'
import { AuthButton } from './AuthButton'
import { NotificationButton } from './NotificationButton'
import { LogoMark } from './LogoMark'

export function SiteHeader() {
  return (
    <header className="relative z-30 flex items-center justify-between px-6 py-6 sm:px-10 sm:py-8">
      <Link href="/" className="group flex items-center gap-3">
        <LogoMark className="h-9 w-9 text-white/90 transition-colors group-hover:text-white" />
        <span className="font-display text-sm tracking-[0.4em] text-white/85">
          DOTA REPLAY HUB
        </span>
      </Link>

      <nav className="hidden items-center gap-8 text-xs uppercase tracking-[0.3em] text-white/60 sm:flex">
        <Link href="/search" className="transition-colors hover:text-white">
          Search
        </Link>
        <Link href="/streamers" className="transition-colors hover:text-white">
          Streamers
        </Link>
        <NotificationButton />
        <AuthButton />
      </nav>
    </header>
  )
}
