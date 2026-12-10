import Link from "next/link";
import UpdateImage from "@/components/sections/blogs/UpdateImage";
import { FormatPublishedDate } from "@/libs/getPublicUpdates";

export default function BlogDetailsMain({ Update }) {
	if (!Update) {
		return (
			<section className="mssn-news-state mssn-news-state--detail container" role="status">
				<span className="mssn-news-state__ornament" aria-hidden="true">✦</span>
				<h1>We can’t load this update right now</h1>
				<p>Please check back soon.</p>
				<Link href="/blogs" className="mssn-news-read-link">Back to news</Link>
			</section>
		);
	}

	const PublishedDate = FormatPublishedDate(Update.publishedAt);

	return (
		<article className="mssn-update-detail container">
			<Link href="/blogs" className="mssn-update-detail__back">← All updates</Link>
			<header className="mssn-update-detail__header">
				<p className="mssn-news-eyebrow">{Update.programName || "MSSN A-Zone"}</p>
				<h1>{Update.title}</h1>
				{PublishedDate ? <time dateTime={Update.publishedAt}>{PublishedDate}</time> : null}
			</header>
			<div className="mssn-update-detail__image">
				<UpdateImage
					Src={Update.imageUrl}
					Alt={Update.title || "MSSN A-Zone update"}
					Variant="detail"
				/>
			</div>
			<div className="mssn-update-detail__body">{Update.body}</div>
		</article>
	);
}
