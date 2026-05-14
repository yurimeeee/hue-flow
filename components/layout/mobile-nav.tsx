'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Palette, Heart, Sparkles, Droplets } from 'lucide-react'
import { motion } from 'framer-motion'

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass-strong">
      <div className="flex items-center justify-around h-16 px-4">
        <MobileNavLink href="/" active={pathname === '/'} icon={<Sparkles className="h-5 w-5" />} label="Tools" />
        <MobileNavLink href="/#harmony" active={false} icon={<Palette className="h-5 w-5" />} label="Harmony" />
        <MobileNavLink href="/#gradient" active={false} icon={<Droplets className="h-5 w-5" />} label="Gradient" />
        <MobileNavLink href="/collection" active={pathname === '/collection'} icon={<Heart className="h-5 w-5" />} label="Saved" />
      </div>
    </nav>
  )
}

function MobileNavLink({ 
  href, 
  active, 
  icon, 
  label 
}: { 
  href: string
  active: boolean
  icon: React.ReactNode
  label: string 
}) {
  return (
    <Link href={href} className="flex-1">
      <motion.div
        className={`flex flex-col items-center gap-1 py-2 rounded-xl transition-colors relative ${
          active 
            ? 'text-primary' 
            : 'text-muted-foreground hover:text-foreground'
        }`}
        whileTap={{ scale: 0.9 }}
      >
        {active && (
          <motion.div
            className="absolute inset-0 bg-primary/10 rounded-xl"
            layoutId="mobileNavBg"
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        )}
        <span className="relative z-10">{icon}</span>
        <span className="relative z-10 text-[10px] font-medium">{label}</span>
      </motion.div>
    </Link>
  )
}
