import "server-only";

export const GetPortalApiSettings = () =>
{
	const PortalBaseUrl = process.env.MSSN_PORTAL_BASE_URL?.trim().replace(/\/+$/, "");
	const ApiKey = process.env.MSSN_PUBLIC_UPDATES_API_KEY?.trim();

	if (!PortalBaseUrl || !ApiKey) return null;

	try
	{
		const ParsedBaseUrl = new URL(PortalBaseUrl);
		if (!["http:", "https:"].includes(ParsedBaseUrl.protocol)) return null;
	}
	catch
	{
		return null;
	}

	return { PortalBaseUrl, ApiKey };
};

export const GetRequestOptions = (ApiKey) => ({
	headers: { "X-Api-Key": ApiKey },
	next: { revalidate: 60 },
	signal: AbortSignal.timeout(8000),
});
