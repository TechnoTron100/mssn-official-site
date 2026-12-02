import Footer2 from "@/components/layout/footer/Footer2";
import Header from "@/components/layout/header/Header";
import BlogMain from "@/components/layout/main/BlogMain";
import BackToTop from "@/components/shared/others/BackToTop";
import { GetPublicUpdates } from "@/libs/getPublicUpdates";
import { connection } from "next/server";

export const revalidate = 60;
export const metadata = {
	title: "News & Updates | MSSN A-Zone",
	description: "The latest stories, announcements, and moments from MSSN A-Zone.",
};

export default async function BlogsPage() {
	await connection();
	const { Updates, Status } = await GetPublicUpdates();

	return (
		<>
			<BackToTop />
			<Header />
			<main className="mssn-news-main">
				<BlogMain Updates={Updates} Status={Status} />
			</main>
			<Footer2 />
		</>
	);
}
