import Footer2 from "@/components/layout/footer/Footer2";
import Header from "@/components/layout/header/Header";

export default function BlogsLoading() {
	return (
		<>
			<Header />
			<main className="mssn-news-main mssn-news-loading" aria-busy="true">
				<section className="mssn-news-intro">
					<div className="container">
						<p className="mssn-news-eyebrow">MSSN A-Zone / Newsroom</p>
						<h1>News &amp; Updates</h1>
						<p className="mssn-news-intro__description" role="status">Loading the latest updates…</p>
					</div>
				</section>
				<section className="container mssn-news-loading__content" aria-hidden="true">
					<div className="mssn-news-loading__feature" />
					<div className="mssn-news-loading__cards">
						<div />
						<div />
						<div />
					</div>
				</section>
			</main>
			<Footer2 />
		</>
	);
}
