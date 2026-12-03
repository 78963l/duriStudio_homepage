import Hero from "@/components/Hero";
import Services from "@/components/Services";
import SelectedWork from "@/components/SelectedWork";
import Approach from "@/components/Approach";
import AboutPreview from "@/components/AboutPreview";
import ContactCTA from "@/components/ContactCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <SelectedWork />
      <Services />
      <Approach />
      <AboutPreview />
      <ContactCTA />
    </>
  );
}
