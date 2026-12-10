# News & Updates page configuration

The `/blogs` page reads published updates from the portal on the server. Configure these environment variables in each deployment environment:

| Variable | Value |
| --- | --- |
| `MSSN_PORTAL_BASE_URL` | Portal origin, for example `https://portal.example.org` |
| `MSSN_PUBLIC_UPDATES_API_KEY` | The key configured by the portal administrator for the public updates API |

Keep both variables server-side. Do not rename the key with a `NEXT_PUBLIC_` prefix. The page sends it as `X-Api-Key` and refreshes cached results at most 60 seconds after the last successful fetch.

The list requests the newest five published updates. Selecting an update requests its published detail by ID. A missing configuration or failed request shows the page's unavailable state; an empty successful response shows the empty state. No sample posts are presented as live updates.

Publication dates use the UTC calendar date from `publishedAt`, avoiding browser-local date shifts for timestamps without a timezone suffix. Update bodies render as text and preserve line breaks.

See [the integration handoff](public-updates-landing-page-handoff.md) for the API contract and portal-side settings.

## Homepage hero and article galleries

The homepage now uses `GET /api/public/website/hero` with the same server configuration, eight-second request timeout, and 60-second revalidation as news. Revalidation happens on visits after the cache expires; this is not a background polling interval. No website rebuild is needed for portal edits.

Before the first hero save (404), or on missing configuration, invalid responses, or portal failures, the existing homepage content is used. A null or unavailable hero image uses the existing local background. The founded badge and motto remain part of the site design; the portal controls the heading, supporting text, two buttons, image, and institution count. The heading renders as plain text with natural wrapping, and supports line breaks.

News listings keep their cover image. Article details use the first image as the cover and show the remaining `imageUrls` in order in a responsive gallery below the body, without repeating the cover. Legacy `imageUrl` responses still work. Missing or failed article images are omitted. Gallery images retain their proportions and stack on small screens.

Run `bun test` for the mocked API contract and gallery checks, then `bun run build` for the production build. Live verification still requires the portal migrations, saved hero, and published multi-image update described in [the latest handoff](latest-website-content-integration.md).
