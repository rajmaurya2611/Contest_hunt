import Footer from "../components/homepage/footer";
import HackathonSection from "../components/Hackathons/hackathons";
import HeaderComponent from "../components/homepage/header";

export default function Contestpage() {
  return (
    <>
    <HeaderComponent/>
    <main>
      <HackathonSection />
    </main>
    <Footer/>
    </>
  )
}