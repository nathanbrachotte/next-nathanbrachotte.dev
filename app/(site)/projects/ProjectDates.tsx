import { CalendarIcon } from '@radix-ui/react-icons'
import { cn } from '@/lib/utils'
import { type Project } from 'contentlayer/generated'
import { formatRoughDate, getRoughDuration } from 'helpers/dates'

interface ProjectDatesProps {
  startedAt: string
  stoppedAt?: string
  status?: Project['status']
  className?: string
}

// Start date, a short line, then the end date and how long it lasted:
// "Dec 2024, Nov 2025, 11 mo" for a project that ended, "Jul 2026, Now, 5 mo"
// for one that is still going.
export function ProjectDates({
  startedAt,
  stoppedAt,
  status,
  className,
}: ProjectDatesProps) {
  // Without an end date, only a project still being worked on runs up to today
  const isOngoing = stoppedAt == null && (status === 'live' || status === 'wip')
  const hasEnd = stoppedAt != null || isOngoing

  return (
    <p
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400',
        className,
      )}
    >
      <CalendarIcon
        className="h-3.5 w-3.5 flex-none text-slate-500"
        aria-hidden="true"
      />
      <time dateTime={startedAt} className="text-slate-200">
        {formatRoughDate(startedAt)}
      </time>
      {hasEnd ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              'h-px w-4 flex-none bg-gradient-to-r from-slate-600',
              isOngoing ? 'to-green-400' : 'to-slate-300',
            )}
          />
          <span className="sr-only">to</span>
          {stoppedAt != null ? (
            <time dateTime={stoppedAt} className="text-slate-200">
              {formatRoughDate(stoppedAt)}
            </time>
          ) : (
            <span className="text-green-400">Now</span>
          )}
          <span className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-px text-xs leading-5 text-slate-400">
            {getRoughDuration(startedAt, stoppedAt)}
          </span>
        </>
      ) : null}
    </p>
  )
}
