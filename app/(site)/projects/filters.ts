import { type Project } from 'contentlayer/generated'

export type ProjectStatusValue = NonNullable<Project['status']>

// The order the status toggles are shown in
export const PROJECT_STATUSES: ProjectStatusValue[] = [
  'live',
  'wip',
  'stopped',
  'abandoned',
]

export const PROJECT_SORTS = ['newest', 'oldest'] as const
export type ProjectSort = (typeof PROJECT_SORTS)[number]
export const DEFAULT_PROJECT_SORT: ProjectSort = 'newest'

export interface ProjectFilterState {
  tool?: string
  // Empty means every status, the same as no filter
  statuses: string[]
  sort: ProjectSort
}

// The `/projects` URL for a set of filters. Defaults are left out, so the
// unfiltered page keeps its plain URL.
export function getProjectsHref({ tool, statuses, sort }: ProjectFilterState) {
  const params = new URLSearchParams()

  if (tool != null) {
    params.set('tool', tool)
  }
  for (const status of statuses) {
    params.append('status', status)
  }
  if (sort !== DEFAULT_PROJECT_SORT) {
    params.set('sort', sort)
  }

  const query = params.toString()

  return query ? `/projects?${query}` : '/projects'
}

// Oldest first. Start dates only go down to the month, so projects started in
// the same month fall back to when their write-up was published.
export function compareProjectsByStart(a: Project, b: Project) {
  return (
    a.startedAt.localeCompare(b.startedAt) ||
    a.publishedAt.localeCompare(b.publishedAt)
  )
}
