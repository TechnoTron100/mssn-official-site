import Link from "next/link";
import UpdateImage from "@/components/sections/blogs/UpdateImage";
import { FormatPublishedDate } from "@/libs/getPublicUpdates";
import { GetUpdateImages } from "@/libs/updateImages";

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
	const Images = GetUpdateImages(Update);

	return (
		<article className="mssn-update-detail container">
			<Link href="/blogs" className="mssn-update-detail__back">← All updates</Link>
			<header className="mssn-update-detail__header">
				<p className="mssn-news-eyebrow">{Update.programName || "MSSN A-Zone"}</p>
				<h1>{Update.title}</h1>
				{PublishedDate ? <time dateTime={Update.publishedAt}>{PublishedDate}</time> : null}
			</header>
			{Images.length ? <div className="mssn-update-detail__image">
				<UpdateImage
					key={Images[0]}
					Src={Images[0]}
					Alt={Update.title || "MSSN A-Zone update"}
					Variant="detail"
					OmitOnFailure
				/>
			</div> : null}
			<div className="mssn-update-detail__body">{Update.body}</div>
			{Images.length > 1 ? (
				<section className="mssn-update-detail__gallery" aria-label="More images from this update">
					{Images.slice(1).map((Src, Index) => (
						<UpdateImage
							key={`${Index}-${Src}`}
							Src={Src}
							Alt={`${Update.title || "MSSN A-Zone update"} — image ${Index + 2}`}
							Variant="gallery"
							OmitOnFailure
						/>
					))}
				</section>
			) : null}
		</article>
	);
}
