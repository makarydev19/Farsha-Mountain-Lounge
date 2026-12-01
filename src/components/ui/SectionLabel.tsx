import { cn } from '@/src/libs/utils'

/** Small enamel tag used above section titles. */
export default function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p data-reveal='up' className={cn('plaque plaque-screws eyebrow inline-flex items-center px-6 py-2', className)}>
      {children}
    </p>
  )
}
