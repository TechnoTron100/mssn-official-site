export function GetUpdateImages(Update)
{
	const Candidates = Array.isArray(Update.imageUrls) && Update.imageUrls.length
		? Update.imageUrls
		: [Update.imageUrl];

	return Candidates.filter((Value) =>
	{
		if (typeof Value !== "string") return false;
		try
		{
			return ["http:", "https:"].includes(new URL(Value).protocol);
		}
		catch
		{
			return false;
		}
	}).slice(0, 20);
}
