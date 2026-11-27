import { cn } from '@/lib/utils'

export function SectionHeading({
  kicker,
  title,
  light = false,
  className,
}: {
  kicker: string
  title: string
  light?: boolean
  className?: string
}) {
  return (
    <div className={cn("academic-section-heading",className)}>
      <p
        className={cn(
          'font-latin mb-2 text-xs font-semibold uppercase tracking-[0.28em]',
          light ? 'text-violet-300' : 'text-primary'
        )}
      >
        {kicker}
      </p>
      <h2 className={cn('text-3xl md:text-4xl font-extrabold', light ? 'text-white' : 'text-navy dark:text-white')}>{title}</h2>
    </div>
  )
}
