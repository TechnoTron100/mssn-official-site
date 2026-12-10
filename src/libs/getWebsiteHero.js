import "server-only";
import { GetPortalApiSettings, GetRequestOptions } from "./portalApi";

const IsHttpUrl = (Value) =>
{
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
	if (typeof Value !== "string" || /[\s\\\u0000-\u001f]/.test(Value)) return false;
	return (Value.startsWith("/") && !Value.startsWith("//")) || IsHttpUrl(Value);
};

export async function GetWebsiteHero()
{
	const Settings = GetPortalApiSettings();
	if (!Settings) return null;

	try
	{
		const Response = await fetch(
			`${Settings.PortalBaseUrl}/api/public/website/hero`,
			GetRequestOptions(Settings.ApiKey)
		);
		if (!Response.ok) return null;

		const Content = await Response.json();
		const TextFields = ["heading", "supportingText", "firstButtonText", "secondButtonText", "institutionCount"];
		if (!Content || !TextFields.every((Field) => typeof Content[Field] === "string" && Content[Field].trim())) return null;
		if (!IsButtonUrl(Content.firstButtonUrl) || !IsButtonUrl(Content.secondButtonUrl)) return null;

		return {
			heading: Content.heading,
			supportingText: Content.supportingText,
			imageUrl: typeof Content.imageUrl === "string" && IsHttpUrl(Content.imageUrl) ? Content.imageUrl : null,
			firstButtonText: Content.firstButtonText,
			firstButtonUrl: Content.firstButtonUrl,
			secondButtonText: Content.secondButtonText,
			secondButtonUrl: Content.secondButtonUrl,
			institutionCount: Content.institutionCount,
		};
	}
	catch
	{
		return null;
	}
}
