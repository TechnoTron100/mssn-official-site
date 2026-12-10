import "server-only";

import { GetPortalApiSettings, GetRequestOptions } from "./portalApi";

export async function GetPublicUpdates() {
	const PortalApiSettings = GetPortalApiSettings();
	if (!PortalApiSettings) {
		return { Updates: [], Status: "unconfigured" };
	}

	const { PortalBaseUrl, ApiKey } = PortalApiSettings;
	const Query = new URLSearchParams({ skip: "0", take: "5" });

	try {
		const Response = await fetch(
			`${PortalBaseUrl}/api/public/updates?${Query.toString()}`,
			GetRequestOptions(ApiKey)
		);

		if (!Response.ok) {
			return { Updates: [], Status: "unavailable" };
		}

		const Data = await Response.json();
		if (!Array.isArray(Data)) {
			return { Updates: [], Status: "unavailable" };
		}

		return { Updates: Data.filter((Update) => Update && Update.id != null), Status: "success" };
	} catch {
		return { Updates: [], Status: "unavailable" };
	}
}

export async function GetPublicUpdate(Id) {
	const PortalApiSettings = GetPortalApiSettings();
	if (!PortalApiSettings) {
		return { Update: null, Status: "unconfigured" };
	}

	const { PortalBaseUrl, ApiKey } = PortalApiSettings;

	try {
		const Response = await fetch(
			`${PortalBaseUrl}/api/public/updates/${encodeURIComponent(Id)}`,
			GetRequestOptions(ApiKey)
		);

		if (Response.status === 404) {
			return { Update: null, Status: "not-found" };
		}

		if (!Response.ok) {
			return { Update: null, Status: "unavailable" };
		}

		const Update = await Response.json();
		if (!Update || typeof Update !== "object" || Update.id == null) {
			return { Update: null, Status: "unavailable" };
		}

		return { Update, Status: "success" };
	} catch {
		return { Update: null, Status: "unavailable" };
	}
}

export function FormatPublishedDate(PublishedAt) {
	if (typeof PublishedAt !== "string") {
		return "";
	}

	const DateParts = PublishedAt.match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (!DateParts) {
		return "";
	}

	const UtcDate = new Date(`${DateParts[1]}-${DateParts[2]}-${DateParts[3]}T00:00:00Z`);
	if (
		Number.isNaN(UtcDate.getTime()) ||
		UtcDate.getUTCFullYear() !== Number(DateParts[1]) ||
		UtcDate.getUTCMonth() + 1 !== Number(DateParts[2]) ||
		UtcDate.getUTCDate() !== Number(DateParts[3])
	) {
		return "";
	}

	return new Intl.DateTimeFormat("en-NG", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(UtcDate);
}
