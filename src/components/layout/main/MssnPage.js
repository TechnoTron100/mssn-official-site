import Header from "@/components/layout/header/Header";
import Footer2 from "@/components/layout/footer/Footer2";
import BackToTop from "@/components/shared/others/BackToTop";

export default function MssnPage({ children }) {
	return (
		<div className="page-wrapper">
			<BackToTop />
			<Header />
			<main className="mssn-content-page">{children}</main>
			<Footer2 />
		</div>
	);
}
