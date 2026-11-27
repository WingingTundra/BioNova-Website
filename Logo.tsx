import logo from '@/assets/logo.png'
import logoLight from '@/assets/logo-light.png'

export function Logo({ light = false, className = 'h-16 w-auto' }: { light?: boolean; className?: string }) {
  return (
    <img
      src={light ? logoLight : logo}
      alt="بایونوا"
      className={className}
    />
  )
}