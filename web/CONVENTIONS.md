# WatchStats web — conventions (for contributors & agents)

New frontend in `web/` (React 18 + TypeScript + Vite + Tailwind v4 + Radix/shadcn-style components + TanStack Query).
It talks to the UNCHANGED Express backend in `../backend` (routes in `backend/routes/*.js`). Build outputs to `../dist`.

## Rules
- Import alias `@/` = `web/src/`.
- Styling: Tailwind classes + design tokens only (`bg-card`, `text-muted-foreground`, `border`, `bg-primary/15`, `text-success|warning|danger|info`, `bg-muted`, `chart-1..6`). **No hex colors, no new CSS files.** Inline `style` only for dynamic values (widths, background-image).
- Must look right in dark (default) and light themes and at 360px width. Use responsive grids (`grid gap-4 sm:grid-cols-2 xl:grid-cols-4`).
- Every data view: Skeleton while loading, `EmptyState` when empty, `ErrorState` on error.
- Data fetching: `useQuery`/`useMutation` from `@tanstack/react-query`; HTTP via `get/post/del/http` from `@/lib/api` (auth header is automatic). Put endpoint wrappers + TS types in `src/api/<domain>.ts`.
- Toasts: `import { toast } from "sonner"`. Errors: `errorMessage(err)` from `@/lib/api`.
- Icons: `lucide-react` only.
- i18n: `useTranslation()`; reuse keys from `public/locales/en-GB/translation.json` whenever one fits. New keys go under `WS.*` and must be added to both `en-GB` and `pt-BR` (other locales fall back to en-GB).
- Page components are default exports in `src/features/<feature>/<name>-page.tsx` (routes already wired in `src/router.tsx`).

## Building blocks
- `components/ui/*`: button (variants default/destructive/outline/secondary/ghost/link; sizes sm/default/lg/icon/icon-sm), card (Card/CardHeader/CardTitle/CardDescription/CardContent/CardFooter), input (Input, Textarea), label, badge (default/secondary/outline/success/warning/danger/info), skeleton, separator, progress, switch, checkbox, tabs, dialog, sheet, alert-dialog, dropdown-menu, select, tooltip (`<Tooltip content=...>child</Tooltip>`), table, popover.
- `components/layout/page-header`: `PageHeader` (title/description/actions), `SectionTitle`.
- `components/states`: `EmptyState`, `ErrorState`, `FullScreenLoader`.
- `components/stat-card`: `RankCard` (top-N ranked list w/ bars + optional poster hero), `KpiCard` (big number tile).
- `components/period-select`: `PeriodSelect` (last N days).
- `components/media/poster`: `Poster` (item image via proxy w/ blurhash + fallback icon), `UserAvatar`.
- `components/media/recently-added`: `RecentlyAdded` (optional `libraryId`).
- `components/activity/activity-table`: `ActivityTable scope={{kind:"all"|"library"|"item"|"user", id}}` — full server-paginated playback history.
- `components/data-table/pagination`, `components/data-table/sort-header`.
- Hooks: `useConfig()`/`useServerName()` (`@/hooks/use-config`), `useSocketEvent(event, handler)` (`@/hooks/use-socket`), `useDebounce`, `usePref(key, default)` (`@/lib/prefs`, localStorage-backed).
- Formatting (`@/lib/format`): formatNumber, formatCompact, formatDuration(seconds), ticksToSeconds, formatClock, formatBytes, formatBitrate, formatDateTime, formatDate, formatTime, timeAgo.
- Images (`@/lib/images`): itemImage, backdropImage, userImage, deviceImage.
- Reference implementations: `src/features/home/*`, `src/components/activity/activity-table.tsx`.
