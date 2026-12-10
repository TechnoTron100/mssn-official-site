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
