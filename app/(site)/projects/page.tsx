import { H1, H2 } from 'app/components/Typography'
import { ProjectCard } from 'app/(site)/projects/ProjectCard'
import {
  ProjectFilters,
  type StatusOption,
} from 'app/(site)/projects/ProjectFilters'
import { ToolFilter, getToolLabel } from 'app/(site)/projects/ToolFilter'
import {
  DEFAULT_PROJECT_SORT,
  PROJECT_SORTS,
  PROJECT_STATUSES,
  compareProjectsByStart,
  type ProjectFilterState,
  type ProjectStatusValue,
} from 'app/(site)/projects/filters'
import { allProjects, type Project } from 'contentlayer/generated'
import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'N8 - Projects',
  description: "Some of my side projects and apps I've worked on",
  // The `?tool=`, `?status=` and `?sort=` filters show a subset of this page,
  // not pages of their own.
  alternates: { canonical: '/projects' },
}

type SearchParam = string | string[] | undefined

interface ProjectsPageProps {
  searchParams: { tool?: SearchParam; status?: SearchParam; sort?: SearchParam }
}

export default function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const tools = getToolCounts(allProjects)
  const statusOptions = getStatusOptions(allProjects)
  const filters = getFilters(searchParams, tools, statusOptions)

  const filteredProjects = allProjects
    .filter(
      (project) =>
        filters.tool == null || (project.tools ?? []).includes(filters.tool),
    )
    .filter(
      (project) =>
        filters.statuses.length === 0 ||
        (project.status != null && filters.statuses.includes(project.status)),
    )
    .sort((a, b) =>
      filters.sort === 'oldest'
        ? compareProjectsByStart(a, b)
        : compareProjectsByStart(b, a),
    )
  const sideProjects = filteredProjects.filter(
    (project) => project.isSideProject,
  )
  const workProjects = filteredProjects.filter(
    (project) => !project.isSideProject,
  )

  return (
    <section>
      <H1>{metadata.description}</H1>
      <div className="flex flex-col gap-4">
        <ProjectFilters statusOptions={statusOptions} filters={filters} />
        <ToolFilter tools={tools} filters={filters} />
        <p className="text-xs text-slate-400">
          Showing {filteredProjects.length}{' '}
          {filteredProjects.length === 1 ? 'project' : 'projects'}
        </p>
      </div>
      {filteredProjects.length === 0 ? (
        <p className="mt-10 text-slate-300">
          No project matches these filters.{' '}
          <Link href="/projects" scroll={false} className="underline">
            Show all projects
          </Link>
        </p>
      ) : null}
      {sideProjects.length > 0 ? (
        <>
          <H2 className="mb-2 mt-10">My side projects</H2>
          <div className="grid grid-cols-1 grid-rows-1 gap-8 md:grid-cols-2">
            {sideProjects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </>
      ) : null}
      {workProjects.length > 0 ? (
        <>
          <H2 className="mb-2 mt-10">
            Apps I've worked on at work that you may know of
          </H2>
          <div className="grid grid-cols-1 grid-rows-1 gap-8 md:grid-cols-2">
            {workProjects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </>
      ) : null}
    </section>
  )
}

const statusLabels: Record<ProjectStatusValue, string> = {
  live: 'Live',
  wip: 'In progress',
  stopped: 'Stopped',
  abandoned: 'Abandoned',
}

// Filters come from the URL, so anything that isn't a known value is dropped
function getFilters(
  searchParams: ProjectsPageProps['searchParams'],
  tools: { name: string }[],
  statusOptions: StatusOption[],
): ProjectFilterState {
  const requestedStatuses = toArray(searchParams.status)
  const statuses = statusOptions
    .map(({ value }) => value)
    .filter((value) => requestedStatuses.includes(value))

  return {
    tool: tools.find(({ name }) => name === searchParams.tool)?.name,
    // Every status selected is the same as no status filter
    statuses: statuses.length === statusOptions.length ? [] : statuses,
    sort:
      PROJECT_SORTS.find((sort) => sort === searchParams.sort) ??
      DEFAULT_PROJECT_SORT,
  }
}

function toArray(value: SearchParam) {
  if (value == null) {
    return []
  }
  return Array.isArray(value) ? value : [value]
}

// Every status at least one project has, with how many projects have it
function getStatusOptions(projects: Project[]): StatusOption[] {
  return PROJECT_STATUSES.map((status) => ({
    value: status,
    label: statusLabels[status],
    count: projects.filter((project) => project.status === status).length,
  })).filter(({ count }) => count > 0)
}

// Every tool used across projects, most used first
function getToolCounts(projects: Project[]) {
  const counts = new Map<string, number>()
  for (const project of projects) {
    for (const tool of project.tools ?? []) {
      counts.set(tool, (counts.get(tool) ?? 0) + 1)
    }
  }

  return Array.from(counts, ([name, count]) => ({ name, count })).sort(
    (a, b) =>
      b.count - a.count ||
      getToolLabel(a.name).localeCompare(getToolLabel(b.name)),
  )
}
