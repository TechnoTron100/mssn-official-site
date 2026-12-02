# Landing page public updates integration handoff

## Goal

Integrate the portal's published public updates into the organisation's public landing page. Use this document with the API contract in [public-updates-api.md](public-updates-api.md). This checkout contains the MSSN portal and its update editor; I did not find a separate public landing-page application here. Start by locating the landing-page source and confirming its framework, rendering mode, deployment host, and existing news section before changing code.

## What the portal already provides

- Dashboard users with content-management access create, edit, publish, unpublish, and delete updates through `/publicupdates` and `/publicupdates/edit`.
- The public API is read-only. It returns only records that are published, not deleted, and have a publication date. Results are newest first. Drafts and deleted records are excluded.
- Publishing or deleting an update affects what the API returns. The API does not define a cache duration; avoid a build-time-only fetch if updates should appear soon after publication.
- The API response deliberately omits the author's identity and internal dashboard fields.

## API contract

Use the deployed portal base URL supplied by the site owner; do not hard-code a development URL.

| Request | Purpose |
|---|---|
| `GET {PortalBaseUrl}/api/public/updates?skip=0&take=5` | Fetch a small newest-first set for the landing page. `programId` is optional. |
| `GET {PortalBaseUrl}/api/public/updates/{id}` | Fetch one published update if the landing page has a detail view. Returns `404` if it is unavailable. |

Every request requires `X-Api-Key: <configured key>`. The list response is a JSON array, not a wrapper object. `take` is capped at 50 (default 20); `skip` is for paging. Use a small `take` that fits the existing design, commonly 3–5.

Each list item has this shape:

```json
{
  "id": "576dfc61-efb9-4ed8-9196-8f128b1a0e71",
  "title": "Camp registration is open",
  "body": "Registration is now open.\nSee the portal for details.",
  "imageUrl": "https://example.org/camp.png",
  "programEventId": null,
  "programName": null,
  "publishedAt": "2026-10-21T16:08:18.5274163",
  "updatedAt": null
}
```

| Field | Handling |
|---|---|
| `id` | Stable update identifier; use for a detail request only if a detail page exists. |
| `title` | Required plain text, up to 200 characters. |
| `body` | Required plain text, up to 8,000 characters. Render as text, never as HTML; preserve line breaks with an equivalent of `white-space: pre-line`. |
| `imageUrl` | Optional absolute HTTP(S) URL. Omit the image when null or when it fails to load. |
| `programEventId`, `programName` | Optional program association. |
| `publishedAt` | Publication time; API documentation says UTC. Verify the actual deployed JSON format before formatting because the existing API reference's sample omits the UTC suffix. Do not parse a suffix-free timestamp as the browser's local time. |
| `updatedAt` | Optional edit time; use only if the design needs to say an update was edited. |

## Fetch strategy options

Choose based on the landing page's hosting and rendering model. Keep the API key out of client bundles unless the site owner explicitly chooses a browser call.

| Strategy | Benefits | Trade-offs |
|---|---|---|
| Server-side fetch or a same-origin backend proxy (preferred when available) | Keeps the API key in server configuration; avoids browser CORS setup; works with server-rendered pages. | Requires server-side code or a proxy route, and a cache/revalidation choice. |
| Direct browser fetch | Fits a static-only site and updates on browser visits without adding a backend route. | The key is visible in the built page and browser tools. Because the endpoint only exposes already-public updates, this may be acceptable to the site owner; it is still not a secret. The portal must also allow the landing page's exact origin through CORS. |

The portal reads its key from `PublicApi:ApiKey` (`PublicApi__ApiKey`) and browser origins from `PublicApi:AllowedOrigins` (`PublicApi__AllowedOrigins__0`, `__1`, ...). The CORS policy allows only `GET` and the `X-Api-Key` header. Configure exact origins such as `https://mssn.example.org` with no trailing slash. A server-to-server call does not need CORS.

Expected API errors: `401` means the key is missing or incorrect; `503` means the portal has no key configured and has closed the API. For a browser call, a missing CORS allowance can appear as a browser CORS error instead of exposing the HTTP response.

## Integration checklist

1. Locate the landing page's current updates/news section and follow its existing component, styling, and data-loading conventions.
2. Add the portal base URL and API key to the site's deployment configuration. Keep the key server-side for server-rendered/proxy fetching. For a direct browser call, document that the key is public and coordinate the exact origin with the portal deployment.
3. Fetch a small number of items, newest first. Use the existing site's cache/revalidation conventions, but ensure new publications become visible without requiring a fresh site build.
4. Render title, body, optional image, and publication date. Keep body text as text and preserve line breaks. Do not assume optional fields are present.
5. Handle loading, empty, and error states so a failed updates request does not prevent the rest of the landing page from rendering. Do not ship placeholder news as if it came from the API.
6. If a detail route is part of the existing design, request an item by `id`; otherwise, link cards only where the current landing page already has a sensible destination.
7. Verify with one published item, one draft, and a deleted/unpublished item. Only the published item should be displayed. Also verify the deployed key/configuration and, for direct browser fetching, the browser origin/CORS behavior.

## Source files in this checkout

- API routes, API key filter, and CORS policy: `MSSNPortal/MSSNPortal/Controllers/PublicUpdatesController.cs`
- API response DTO: `MSSNPortal.Domain/Models/DTOs/PublicUpdateDTO.cs`
- Published filtering, ordering, and response mapping: `MSSNPortal.Infrastracture/Services/PublicUpdates/PublicUpdateServices.cs`
- API key and allowed-origin configuration: `MSSNPortal/MSSNPortal/Program.cs`
- Dashboard editor: `MSSNPortal/MSSNPortal/Components/Pages/PublicUpdates/PublicUpdateEditor.razor` and `.razor.cs`
- Existing service behavior checks: `MSSNPortal.Infrastracture.Tests/PublicUpdates/PublicUpdateServicesTests.cs`

## Further reading

- [Microsoft: Enable Cross-Origin Requests (CORS) in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/security/cors?view=aspnetcore-10.0) — origin, header, and middleware behavior for the optional browser-fetch path.
- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — request headers, response status checks, and JSON parsing.
