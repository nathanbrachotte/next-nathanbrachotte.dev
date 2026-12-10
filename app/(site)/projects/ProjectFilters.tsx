'use client'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import {
  PROJECT_SORTS,
  getProjectsHref,
  type ProjectFilterState,
  type ProjectSort,
} from 'app/(site)/projects/filters'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

// Same look as the testimonials filters
const toggleItemClassName = cn(
  'bg-transparent data-[state=on]:border-gradient-purple data-[state=on]:bg-slate-900',
  'transition-all hover:scale-105',
  'active:scale-95',
  'whitespace-nowrap',
)

const sortLabels: Record<ProjectSort, string> = {
  newest: 'Newest',
  oldest: 'Oldest',
}

export interface StatusOption {
  value: string
  label: string
  count: number
}

interface ProjectFiltersProps {
  statusOptions: StatusOption[]
  // Read from the URL on the server. Reading it here with useSearchParams
  // would opt the route out of prerendering, see the testimonials page.
  filters: ProjectFilterState
}

export function ProjectFilters({
  statusOptions,
  filters,
}: ProjectFiltersProps) {
  const router = useRouter()
  const allStatuses = statusOptions.map(({ value }) => value)

  // Toggles flip right away from local state while the server re-renders the
  // list. When the URL changes from somewhere else (back button, a tool chip),
  // the state is reset from the new props.
  const [current, setCurrent] = useState(filters)
  const filtersKey = getProjectsHref(filters)
  const [syncedKey, setSyncedKey] = useState(filtersKey)
  if (syncedKey !== filtersKey) {
    setSyncedKey(filtersKey)
    setCurrent(filters)
  }

  const applyFilters = (next: ProjectFilterState) => {
    setCurrent(next)
    router.push(getProjectsHref(next), { scroll: false })
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <ToggleGroup
        type="multiple"
        variant="outline"
        aria-label="Filter projects by status"
        className="flex-wrap justify-start gap-2"
        value={current.statuses.length > 0 ? current.statuses : allStatuses}
        onValueChange={(values) => {
          // Turning the last status off would show nothing, so it stays on
          if (values.length === 0) {
            return
          }
          applyFilters({
            ...current,
            statuses: values.length === allStatuses.length ? [] : values,
          })
        }}
      >
        {statusOptions.map(({ value, label, count }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className={toggleItemClassName}
          >
            {label} ({count})
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label="Sort projects by start date"
        className="justify-start gap-2"
        value={current.sort}
        onValueChange={(value) => {
          const sort = PROJECT_SORTS.find((option) => option === value)
          // Clicking the active sort sends an empty value, there is nothing to do
          if (sort == null) {
            return
          }
          applyFilters({ ...current, sort })
        }}
      >
        {PROJECT_SORTS.map((sort) => (
          <ToggleGroupItem
            key={sort}
            value={sort}
            className={toggleItemClassName}
          >
            {sortLabels[sort]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
