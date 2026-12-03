import MssnPage from "@/components/layout/main/MssnPage";
import RecentEvents from "@/components/sections/events/RecentEvents";

export const metadata = { title: "Events | MSSN A-Zone" };

export default function Page() {
	return <MssnPage><RecentEvents /></MssnPage>;
}
