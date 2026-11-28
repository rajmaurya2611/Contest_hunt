import BugBountySection from "../components/Bugbounties/bugbounty";
import Footer from "../components/homepage/footer";
import HeaderComponent from "../components/homepage/header";

export default function BugBountyPage() {
  return (
    <>
      <HeaderComponent />
      <main>
        <BugBountySection />
      </main>
      <Footer />
    </>
  )
}