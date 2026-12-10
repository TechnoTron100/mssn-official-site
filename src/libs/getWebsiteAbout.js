import "server-only";
import { GetPortalApiSettings, GetRequestOptions } from "./portalApi";

const IsHttpUrl = (Value) =>
{
	if (typeof Value !== "string" || Value.length > 500) return false;
	try
	{
		return ["http:", "https:"].includes(new URL(Value).protocol);
	}
	catch
	{
		return false;
	}
};

const IsButtonUrl = (Value) =>
{
	if (typeof Value !== "string" || Value.length > 500 || /[\s\\\u0000-\u001f]/.test(Value)) return false;
	return (Value.startsWith("/") && !Value.startsWith("//")) || IsHttpUrl(Value);
};

export async function GetWebsiteAbout()
{
	const Settings = GetPortalApiSettings();
	if (!Settings) return null;

	try
	{
		const Response = await fetch(
			`${Settings.PortalBaseUrl}/api/public/website/about`,
			GetRequestOptions(Settings.ApiKey)
		);
		if (!Response.ok) return null;

		const Content = await Response.json();
		const TextLimits = { heading: 200, history: 8000, vision: 2000, mission: 2000, establishedLabel: 100, buttonText: 100 };
		if (!Content || !Object.entries(TextLimits).every(([Field, Limit]) =>
			typeof Content[Field] === "string" && Content[Field].trim() && Content[Field].length <= Limit)) return null;
		if (!IsButtonUrl(Content.buttonUrl)) return null;

		const HasImage = IsHttpUrl(Content.imageUrl) && typeof Content.imageAlt === "string" &&
			!!Content.imageAlt.trim() && Content.imageAlt.length <= 250;

		return {
			heading: Content.heading,
			history: Content.history,
			vision: Content.vision,
			mission: Content.mission,
			establishedLabel: Content.establishedLabel,
			imageUrl: HasImage ? Content.imageUrl : null,
			imageAlt: HasImage ? Content.imageAlt : null,
			buttonText: Content.buttonText,
			buttonUrl: Content.buttonUrl,
		};
	}
	catch
	{
		return null;
	}
}
