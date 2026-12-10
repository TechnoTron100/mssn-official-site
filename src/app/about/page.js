import MssnPage from "@/components/layout/main/MssnPage";
import About3 from "@/components/sections/about/About3";
import { GetWebsiteAbout } from "@/libs/getWebsiteAbout";
import { connection } from "next/server";

export const metadata = { title: "About MSSN A-Zone | MSSN A-Zone" };

export default async function Page()
{
	await connection();
	const AboutContent = await GetWebsiteAbout();
	return <MssnPage><About3 AboutContent={AboutContent} /></MssnPage>;
}
