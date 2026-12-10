import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import About3 from "../src/components/sections/about/About3";

mock.module("server-only", () => ({}));
const { GetWebsiteAbout } = await import("../src/libs/getWebsiteAbout");
const OriginalFetch = globalThis.fetch;
const OriginalBaseUrl = process.env.MSSN_PORTAL_BASE_URL;
const OriginalKey = process.env.MSSN_PUBLIC_UPDATES_API_KEY;
const About = {
	heading: "Our story <strong>as text</strong>",
	history: "First paragraph.\n\nSecond paragraph.",
	vision: "Our vision.\nAnother line.",
	mission: "Our mission.",
	establishedLabel: "Established 1954",
	imageUrl: null,
	imageAlt: null,
	buttonText: "Explore our aims",
	buttonUrl: "/aims",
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

test("About reads the authenticated endpoint with the existing refresh interval", async () =>
{
	globalThis.fetch = mock(async () => Response.json(About));
	expect(await GetWebsiteAbout()).toEqual(About);
	const [Url, Options] = globalThis.fetch.mock.calls[0];
	expect(Url).toBe("https://portal.example.org/api/public/website/about");
	expect(Options.headers["X-Api-Key"]).toBe("test-only-key");
	expect(Options.next.revalidate).toBe(60);
});

test("missing settings retains existing content without sending a request", async () =>
{
	delete process.env.MSSN_PUBLIC_UPDATES_API_KEY;
	globalThis.fetch = mock();
	expect(await GetWebsiteAbout()).toBeNull();
	expect(globalThis.fetch).not.toHaveBeenCalled();
});

test.each([401, 404, 503])("About falls back on HTTP %s", async (Status) =>
{
	globalThis.fetch = mock(async () => new Response(null, { status: Status }));
	expect(await GetWebsiteAbout()).toBeNull();
});

test("network and malformed response failures retain existing content", async () =>
{
	globalThis.fetch = mock(async () => { throw new Error("Offline"); });
	expect(await GetWebsiteAbout()).toBeNull();
	globalThis.fetch = mock(async () => new Response("Invalid JSON"));
	expect(await GetWebsiteAbout()).toBeNull();
	for (const Content of [null, {}, { ...About, mission: null }, { ...About, history: " " }, { ...About, heading: "x".repeat(201) }])
	{
		globalThis.fetch = mock(async () => Response.json(Content));
		expect(await GetWebsiteAbout()).toBeNull();
	}
});

test.each(["javascript:alert(1)", "//other.example.org", "/\\other.example.org"])("invalid button destination %s retains fallback", async (Url) =>
{
	globalThis.fetch = mock(async () => Response.json({ ...About, buttonUrl: Url }));
	expect(await GetWebsiteAbout()).toBeNull();
});

test("optional image errors retain portal text, and valid images preserve their descriptions", async () =>
{
	for (const ImageFields of [{}, { imageUrl: null }, { imageUrl: "invalid" }, { imageUrl: "https://example.org/community.jpg", imageAlt: null }])
	{
		globalThis.fetch = mock(async () => Response.json({ ...About, ...ImageFields }));
		expect(await GetWebsiteAbout()).toEqual(About);
	}
	const Content = { ...About, imageUrl: "https://example.org/community.jpg", imageAlt: "Members gathering" };
	globalThis.fetch = mock(async () => Response.json(Content));
	expect(await GetWebsiteAbout()).toEqual(Content);
});

test("About renders all saved fields as text with paragraph breaks and the existing photo fallback", () =>
{
	const Markup = renderToStaticMarkup(createElement(About3, { AboutContent: About }));
	expect(Markup).toContain("Our story &lt;strong&gt;as text&lt;/strong&gt;");
	expect(Markup).toContain(About.history);
	expect(Markup).toContain(About.vision);
	expect(Markup).toContain(About.mission);
	expect(Markup).toContain(About.establishedLabel);
	expect(Markup).toContain(About.buttonText);
	expect(Markup).toContain('href="/aims"');
	expect(Markup).toContain('src="/images/mssn/Community.jpeg"');
	expect(Markup).toContain('alt="MSSN A-Zone Community Gathering"');
});

test("About retains the original content when the endpoint supplies no usable content", () =>
{
	const Markup = renderToStaticMarkup(createElement(About3));
	expect(Markup).toContain("A Revolution That");
	expect(Markup).toContain("Quietly Crept Into Nigeria");
	expect(Markup).toContain("April 18th, 1954");
	expect(Markup).toContain('src="/images/mssn/Community.jpeg"');
});

test("About displays a provided image with its supplied description and absolute button link", () =>
{
	const Content = { ...About, imageUrl: "https://example.org/photo.jpg", imageAlt: "Community gathering", buttonUrl: "https://portal.example.org/programs" };
	const Markup = renderToStaticMarkup(createElement(About3, { AboutContent: Content }));
	expect(Markup).toContain('src="https://example.org/photo.jpg"');
	expect(Markup).toContain('alt="Community gathering"');
	expect(Markup).toContain('href="https://portal.example.org/programs"');
});
