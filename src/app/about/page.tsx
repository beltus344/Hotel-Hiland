import { Suspense } from "react";
import AboutHero from "@/components/about/AboutHero";
import OurStory from "@/components/about/OurStory";
import OurCommitment from "@/components/about/OurCommitment";

export default function AboutPage() {
  return (
    <main className="flex-1">
      <Suspense fallback={null}><AboutHero /></Suspense>
      <Suspense fallback={null}><OurStory /></Suspense>
      <OurCommitment />
    </main>
  );
}
