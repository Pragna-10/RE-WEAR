import { CONDITION_META, cn } from '@/lib/utils'
import type { ConditionGrade } from '@/types'

export function ConditionBadge({
  condition,
  className,
}: {
  condition: ConditionGrade
  className?: string
}) {
  const meta = CONDITION_META[condition]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight',
        meta.badgeClass,
        className
      )}
      title={meta.shortDesc}
    >
      {meta.label}
    </span>
  )
}
