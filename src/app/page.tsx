import HeroSection from "@/components/HeroSection";

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      {/* spacer so we have scroll distance for the hero animation */}
      <section className="h-[120vh] bg-neutral-100 flex items-center justify-center">
        <p className="text-neutral-500 text-sm">Scroll to see the effect</p>
      </section>
    </main>
  );
}
