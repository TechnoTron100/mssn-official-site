import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Hero2 from "../src/components/sections/hero/Hero2";

mock.module("server-only", () => ({}));
const { GetWebsiteHero } = await import("../src/libs/getWebsiteHero");
const { GetUpdateImages } = await import("../src/libs/updateImages");

const OriginalFetch = globalThis.fetch;
const OriginalBaseUrl = process.env.MSSN_PORTAL_BASE_URL;
const OriginalKey = process.env.MSSN_PUBLIC_UPDATES_API_KEY;
const Hero = {
	heading: "A new heading <strong>as text</strong>",
	supportingText: "First line\nSecond line",
	imageUrl: null,
	firstButtonText: "Our aims",
	firstButtonUrl: "/aims",
	secondButtonText: "Portal",
	secondButtonUrl: "https://portal.example.org/programs",
	institutionCount: "1200+",
};

beforeEach(() =>
{
	process.env.MSSN_PORTAL_BASE_URL = "https://portal.example.org/";
	process.env.MSSN_PUBLIC_UPDATES_API_KEY = "test-only-key";
});

afterEach(() =>
{
	globalThis.fetch = OriginalFetch;
	if (OriginalBaseUrl === undefined) delete process.env.MSSN_PORTAL_BASE_URL;
	else process.env.MSSN_PORTAL_BASE_URL = OriginalBaseUrl;
	if (OriginalKey === undefined) delete process.env.MSSN_PUBLIC_UPDATES_API_KEY;
	else process.env.MSSN_PUBLIC_UPDATES_API_KEY = OriginalKey;
});

test("hero uses server configuration and 60-second revalidation, preserving plain text", async () =>
{
	globalThis.fetch = mock(async () => Response.json(Hero));
	expect(await GetWebsiteHero()).toEqual(Hero);
	const [Url, Options] = globalThis.fetch.mock.calls[0];
	expect(Url).toBe("https://portal.example.org/api/public/website/hero");
	expect(Options.headers["X-Api-Key"]).toBe("test-only-key");
	expect(Options.next.revalidate).toBe(60);
});

test("missing configuration falls back without a request", async () =>
{
	delete process.env.MSSN_PUBLIC_UPDATES_API_KEY;
	globalThis.fetch = mock();
	expect(await GetWebsiteHero()).toBeNull();
	expect(globalThis.fetch).not.toHaveBeenCalled();
});

test.each([404, 401, 503])("HTTP %s falls back to the existing hero", async (Status) =>
{
	globalThis.fetch = mock(async () => new Response(null, { status: Status }));
	expect(await GetWebsiteHero()).toBeNull();
});

test("network failure or malformed JSON falls back", async () =>
{
	globalThis.fetch = mock(async () => { throw new Error("Offline"); });
	expect(await GetWebsiteHero()).toBeNull();
	globalThis.fetch = mock(async () => new Response("invalid JSON"));
	expect(await GetWebsiteHero()).toBeNull();
	globalThis.fetch = mock(async () => Response.json({ heading: "Incomplete" }));
	expect(await GetWebsiteHero()).toBeNull();
});

test.each(["javascript:alert(1)", "//other.example.org", "/\\other.example.org"])("invalid button URL %s falls back", async (Url) =>
{
	globalThis.fetch = mock(async () => Response.json({ ...Hero, firstButtonUrl: Url }));
	expect(await GetWebsiteHero()).toBeNull();
});

test("invalid hero image becomes null while valid hero text is retained", async () =>
{
	globalThis.fetch = mock(async () => Response.json({ ...Hero, imageUrl: "invalid" }));
	expect(await GetWebsiteHero()).toEqual(Hero);
});

test("gallery preserves image order and supports legacy covers and missing images", () =>
{
	const Images = ["https://example.org/first.jpg", "http://example.org/second.jpg"];
	expect(GetUpdateImages({ imageUrls: Images, imageUrl: Images[0] })).toEqual(Images);
	expect(GetUpdateImages({ imageUrl: Images[0] })).toEqual([Images[0]]);
	expect(GetUpdateImages({ imageUrls: [], imageUrl: Images[0] })).toEqual([Images[0]]);
	expect(GetUpdateImages({ imageUrl: null })).toEqual([]);
	expect(GetUpdateImages({ imageUrls: [null, "bad", ...Images] })).toEqual(Images);
});

test("hero renders the hardcoded image when the API supplies no resource, while retaining portal content", () =>
{
	const Markup = renderToStaticMarkup(createElement(Hero2, { HeroContent: Hero }));
	expect(Markup).toContain('src="/images/mssn/hero.jpeg"');
	expect(Markup).toContain("A new heading &lt;strong&gt;as text&lt;/strong&gt;");
	expect(Markup).toContain("1200+");
	const FallbackMarkup = renderToStaticMarkup(createElement(Hero2));
	expect(FallbackMarkup).toContain('src="/images/mssn/hero.jpeg"');
	expect(FallbackMarkup).toContain("Uniting Muslim Students");
});

test("hero renders the portal image when one is supplied", () =>
{
	const Markup = renderToStaticMarkup(createElement(Hero2, { HeroContent: { ...Hero, imageUrl: "https://example.org/hero.jpg" } }));
	expect(Markup).toContain('src="https://example.org/hero.jpg"');
});
