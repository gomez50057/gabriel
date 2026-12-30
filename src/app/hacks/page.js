import React from 'react';
import Navbar from '@/shared/Navbar';
import HeroParallax from "@/shared/HeroParallax";
import Footer from '@/shared/Footer';
import { pageMetadata } from "@/lib/seo";

const description =
  "Tutoriales y notas prácticas sobre desarrollo web, Next.js, Django, DevOps, seguridad y optimización.";

export const metadata = pageMetadata("/hacks", "Hacks y tutoriales de desarrollo web", description);


const News = () => {
  return (
    <div>
      <Navbar />
      <main><HeroParallax debug={false} /></main>
      <Footer />
    </div>
  );
};

export default News;
