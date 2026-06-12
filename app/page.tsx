import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Metrics from "@/components/Metrics";
import PainPoints from "@/components/PainPoints";
import Solution from "@/components/Solution";
import Features from "@/components/Features";
import RiskTypes from "@/components/RiskTypes";
import UploadJsonPanel from "@/components/UploadJsonPanel";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Navbar />
      <Hero />
      <Metrics />
      <PainPoints />
      <Solution />
      <Features />
      <RiskTypes />
      <UploadJsonPanel />
      <FinalCTA />
      <Footer />
    </main>
  );
}
