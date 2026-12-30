# Rendering decisions

Server Components are the default. A file is a Client Component only when it needs state, events or browser APIs.

| Page | Strategy | Reason |
|------|----------|--------|
| `/` | SSG (static) | The text is the same for everyone and needs no data, so it is built once and served from the CDN. |
| `/resources` | SSR (`force-dynamic`, `no-store`) | The result depends on the search text and page number of each request, and availability should be current. |
| `/resources/[id]` | ISR (`revalidate = 60`) with `generateStaticParams` | Room details change rarely. Cached pages are fast, and a change shows within about a minute. Unknown ids call `notFound()`, which returns a real 404 with a custom page. |
| `/dashboard` | SSR shell plus a Client Component | The page is private to one user, so it must not be cached. The booking list uses TanStack Query for loading and error states and optimistic updates, which need the browser. |
| `/staff` | SSR (`force-dynamic`) | Private staff data that must always be fresh. The role is checked on the server for every request. |
| `/login` | SSG shell plus a Client Component | The page itself is static. The form calls `signIn` and shows errors, which needs the browser. |

## Other choices

- **The browser never calls the booking API directly.** It calls route handlers under `/api/*`, which read the session,
  check the role and forward the request with the access token. The token and `API_BASE_URL` stay on the server.
- **Role checks happen twice.** `middleware.ts` redirects early. The staff page and the staff route handler check the role
  again, so staff data is still protected if the middleware matcher is changed or bypassed.
- **Middleware runs on the Node.js runtime** because pino does not run on the Edge runtime.
- **The navigation bar reads the session in the browser.** Reading cookies in the root layout would force every page to
  render dynamically and SSG and ISR would be lost.
