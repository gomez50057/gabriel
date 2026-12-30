import React from 'react';
import Navbar from '@/shared/Navbar';
import BlogMain from "@/components/portafolio/caseStudy/BlogMain";
import Footer from '@/shared/Footer';
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/caso-estudio", "Casos de estudio de desarrollo web",
  "Descubre el proceso, los objetivos y las decisiones de diseño y desarrollo de plataformas de planeación pública y servicios digitales.");

const News = () => {
  return (
    <div>
      <Navbar />
      <main><BlogMain /></main>
      <Footer />
    </div>
  );
};

export default News;
