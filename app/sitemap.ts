import { SITE_URL } from 'app/constants'
import { routes as allRoutes } from 'app/routes'
import { allProjects } from 'contentlayer/generated'
import { releasedBlogs } from 'helpers/posts'

export default async function sitemap() {
  const blogs = releasedBlogs.map((post) => ({
    url: `${SITE_URL}/${post.slug}`,
    lastModified: post.publishedAt,
  }))

  const projects = allProjects.map((post) => ({
    url: `${SITE_URL}/${post.slug}`,
    lastModified: post.publishedAt,
  }))

  // `allRoutes` already holds '/', so the home page needs no entry of its own.
  const routes = Object.keys(allRoutes).map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date().toISOString().split('T')[0],
  }))

  return [...routes, ...projects, ...blogs]
}
