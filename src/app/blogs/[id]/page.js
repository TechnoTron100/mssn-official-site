import Footer2 from "@/components/layout/footer/Footer2";
import Header from "@/components/layout/header/Header";
import BlogDetailsMain from "@/components/layout/main/BlogDetailsMain";
import BackToTop from "@/components/shared/others/BackToTop";
import { GetPublicUpdate } from "@/libs/getPublicUpdates";
import { notFound } from "next/navigation";

export const revalidate = 60;
export const metadata = {
	title: "News Update | MSSN A-Zone",
	description: "Read the latest published update from MSSN A-Zone.",
};

export default async function BlogDetailsPage(PageProps) {
	const { id: Id } = await PageProps.params;
	const { Update, Status } = await GetPublicUpdate(Id);

	if (Status === "not-found") {
		notFound();
	}

	return (
		<>
			<BackToTop />
			<Header />
			<main className="mssn-news-main">
				<BlogDetailsMain Update={Update} />
			</main>
			<Footer2 />
		</>
	);
}
