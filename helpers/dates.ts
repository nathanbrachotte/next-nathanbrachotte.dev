import { formatDistanceToNow } from 'date-fns'

export function getDateWithDistance(date: string) {
  const targetDate = new Date(date)

  const fullDate = targetDate.toLocaleString('en-us', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return `${fullDate} (${formatDistanceToNow(targetDate)} ago)`
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

interface RoughDate {
  year: number
  // 1 to 12, missing when only the year is known
  month?: number
}

// Rough dates are written as 'YYYY-MM', or 'YYYY' when the month isn't known
function parseRoughDate(date: string): RoughDate {
  const [year, month] = date.split('-').map(Number)

  return { year, month: month >= 1 && month <= 12 ? month : undefined }
}

export function formatRoughDate(date: string) {
  const { year, month } = parseRoughDate(date)

  return month == null ? `${year}` : `${MONTH_NAMES[month - 1]} ${year}`
}

// Time between two rough dates, up to today when there is no end: "8 mo",
// "1 yr 3 mo". Counted in whole years as soon as one side has no month.
export function getRoughDuration(startDate: string, endDate?: string) {
  const start = parseRoughDate(startDate)
  const now = new Date()
  const end =
    endDate != null
      ? parseRoughDate(endDate)
      : { year: now.getFullYear(), month: now.getMonth() + 1 }

  if (start.month == null || end.month == null) {
    return `${Math.max(end.year - start.year, 1)} yr`
  }

  const months = (end.year - start.year) * 12 + (end.month - start.month)

  if (months < 1) {
    return '< 1 mo'
  }

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  return [
    years > 0 ? `${years} yr` : null,
    remainingMonths > 0 ? `${remainingMonths} mo` : null,
  ]
    .filter(Boolean)
    .join(' ')
}
