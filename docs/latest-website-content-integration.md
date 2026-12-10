# Website content integration handoff

The portal supplies homepage hero content and published news updates. The public website is a separate application: its team must fetch and render these responses and deploy that integration. Saving content in the portal alone does not change a page that has not been integrated.

## Configuration

Use the deployed portal URL and the existing `X-Api-Key` header described in [public-updates-api.md](public-updates-api.md). Server-side requests keep the key out of browser bundles. For direct browser requests, configure the site's exact origin, `https://www.mssnazone.org`, in `PublicApi:AllowedOrigins` and understand that the key is visible to visitors. Do not hard-code an environment-specific URL.

## Homepage hero

`GET /api/public/website/hero` returns the currently saved content. It returns `404` until a content manager saves the hero for the first time; keep the website's existing content as a fallback until then and when the portal is temporarily unavailable. The response has this shape:

```json
{
  "heading": "MSSN A-Zone Uniting Muslim Students",
  "supportingText": "Building a community rooted in faith, knowledge, and brotherhood.",
  "imageUrl": "https://example.org/hero.jpg",
  "firstButtonText": "Discover Our Aims",
  "firstButtonUrl": "/aims",
  "secondButtonText": "Explore Programs",
  "secondButtonUrl": "/aims",
  "institutionCount": "1000+"
}
```

`imageUrl` can be null. Button URLs are site-relative paths or absolute HTTP(S) links. Render all text as text rather than HTML. Fetch at request time or revalidate periodically so updates do not require a website rebuild. The editor is at `/website/hero` and is restricted to the content-manager roles.

## News image links

The existing published update responses now include `imageUrls`, an ordered array of zero to twenty HTTP(S) image links. The existing `imageUrl` field remains the first image, or null, for compatibility with existing clients. The website can continue to use `imageUrl` as its cover and render `imageUrls` as an article gallery. Older updates with one link are returned as an array with one element. Drafts and deleted updates remain excluded. Links must point to images already hosted elsewhere; the portal does not upload or host files.

## Integration checks

1. Confirm portal migrations are applied and the API key is configured.
2. Save hero content in the portal; verify its API response and the website's fallback before and after saving.
3. Publish an update with two valid image links; check their order in the list and detail responses and on the website.
4. Confirm drafts and deleted updates are not shown and that an unavailable image does not break the page.
5. Check both desktop and mobile layouts and the website's refresh or cache policy.
