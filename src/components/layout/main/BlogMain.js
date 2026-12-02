import Link from "next/link";
import UpdateImage from "@/components/sections/blogs/UpdateImage";
import { FormatPublishedDate } from "@/libs/getPublicUpdates";

const BuildUpdateHref = (Update) => `/blogs/${encodeURIComponent(Update.id)}`;

const UpdateMeta = ({ Update }) => {
	const PublishedDate = FormatPublishedDate(Update.publishedAt);

	return (
		<div className="mssn-news-meta">
			<span className="mssn-news-meta__program">
				{Update.programName || "MSSN A-Zone"}
			</span>
			{PublishedDate ? (
				<time dateTime={Update.publishedAt}>{PublishedDate}</time>
			) : null}
		</div>
	);
};

const UpdateCard = ({ Update }) => (
	<article className="mssn-news-card">
		<Link href={BuildUpdateHref(Update)} className="mssn-news-card__image-link" aria-label={`Read ${Update.title}`}>
			<UpdateImage
				Src={Update.imageUrl}
				Alt={Update.title || "MSSN A-Zone update"}
				Variant="card"
			/>
		</Link>
		<div className="mssn-news-card__content">
			<UpdateMeta Update={Update} />
			<h3 className="mssn-news-card__title">
				<Link href={BuildUpdateHref(Update)}>{Update.title}</Link>
			</h3>
			<p className="mssn-news-card__body">{Update.body}</p>
			<Link href={BuildUpdateHref(Update)} className="mssn-news-read-link">
				Read update <span aria-hidden="true">→</span>
			</Link>
		</div>
	</article>
);

export default function BlogMain({ Updates, Status }) {
	const [FeaturedUpdate, ...OtherUpdates] = Updates;

	return (
		<div className="mssn-news-page" id="news">
			<section className="mssn-news-intro">
				<div className="container">
					<p className="mssn-news-eyebrow">MSSN A-Zone <span aria-hidden="true">/</span> Newsroom</p>
					<h1>News &amp; Updates</h1>
					<p className="mssn-news-intro__description">
						The latest stories, announcements, and moments from our community.
					</p>
				</div>
			</section>

			{Status !== "success" ? (
				<section className="mssn-news-state container" role="status">
					<span className="mssn-news-state__ornament" aria-hidden="true">✦</span>
					<h2>Updates are taking a moment</h2>
					<p>We can’t load the latest news right now. Please check back soon.</p>
				</section>
			) : Updates.length === 0 ? (
				<section className="mssn-news-state container" role="status">
					<span className="mssn-news-state__ornament" aria-hidden="true">✦</span>
					<h2>There are no updates yet</h2>
					<p>When new stories are published, they’ll appear here.</p>
				</section>
			) : (
				<>
					<section className="mssn-news-featured container" aria-labelledby="mssn-news-featured-title">
						<article className="mssn-news-featured__article">
							<Link href={BuildUpdateHref(FeaturedUpdate)} className="mssn-news-featured__image-link" aria-label={`Read ${FeaturedUpdate.title}`}>
								<UpdateImage
									Src={FeaturedUpdate.imageUrl}
									Alt={FeaturedUpdate.title || "Featured MSSN A-Zone update"}
									Variant="featured"
								/>
							</Link>
							<div className="mssn-news-featured__content">
								<UpdateMeta Update={FeaturedUpdate} />
								<p className="mssn-news-featured__label">Featured update</p>
								<h2 id="mssn-news-featured-title">
									<Link href={BuildUpdateHref(FeaturedUpdate)}>{FeaturedUpdate.title}</Link>
								</h2>
								<p className="mssn-news-featured__body">{FeaturedUpdate.body}</p>
								<Link href={BuildUpdateHref(FeaturedUpdate)} className="mssn-news-read-link">
									Read full update <span aria-hidden="true">→</span>
								</Link>
							</div>
						</article>
					</section>

					{OtherUpdates.length > 0 ? (
						<section className="mssn-news-latest" aria-labelledby="mssn-news-latest-title">
							<div className="container">
								<div className="mssn-news-section-heading">
									<div>
										<p className="mssn-news-eyebrow">From our community</p>
										<h2 id="mssn-news-latest-title">Latest updates</h2>
									</div>
								</div>
								<div className="mssn-news-grid">
									{OtherUpdates.map((Update) => (
										<UpdateCard key={Update.id} Update={Update} />
									))}
								</div>
							</div>
						</section>
					) : null}
				</>
			)}
		</div>
	);
}
