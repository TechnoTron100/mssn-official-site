import Link from "next/link";
import Header from "@/components/layout/header/Header";
import Footer2 from "@/components/layout/footer/Footer2";
import Hero2 from "@/components/sections/hero/Hero2";
import BackToTop from "@/components/shared/others/BackToTop";
import { GetWebsiteHero } from "@/libs/getWebsiteHero";
import { connection } from "next/server";

const Pages = [
	{ Href: "/about", Title: "About us", Description: "Discover our history, mission and values." },
	{ Href: "/aims", Title: "Aims & programmes", Description: "Explore the purpose and programmes that guide our work." },
	{ Href: "/structure", Title: "Our structure", Description: "Learn how our society is organised." },
	{ Href: "/leadership", Title: "Leadership", Description: "Meet the people serving our community." },
	{ Href: "/impact", Title: "Our impact", Description: "See our work across the community." },
	{ Href: "/events", Title: "Events", Description: "Explore events and activities across our society." },
	{ Href: "/gallery", Title: "Gallery", Description: "See moments from our programmes and activities." },
	{ Href: "/faq", Title: "Frequently asked questions", Description: "Find answers to common questions." },
	{ Href: "/blogs", Title: "News & updates", Description: "Read the latest news from MSSN A-Zone." },
	{ Href: "/contact", Title: "Contact us", Description: "Get in touch with our team." },
];

export default async function HomePage() {
	await connection();
	const HeroContent = await GetWebsiteHero();
	return (
		<div className="page-wrapper">
			<BackToTop />
			<Header />
			<main>
				<Hero2 HeroContent={HeroContent} />
				<section className="mssn-page-directory" id="home-links">
					<div className="container">
						<p className="mssn-page-directory__eyebrow">Discover MSSN A-Zone</p>
						<h2>Explore our community</h2>
						<div className="mssn-page-directory__grid">
							{Pages.map((Page) => (
								<Link href={Page.Href} className="mssn-page-directory__card" key={Page.Href}>
									<h3>{Page.Title}</h3>
									<p>{Page.Description}</p>
									<span aria-hidden="true">→</span>
								</Link>
							))}
						</div>
					</div>
				</section>
			</main>
			<Footer2 />
		</div>
	);
}
