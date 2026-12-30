import Navbar from '@/shared/Navbar';
import Footer from "@/shared/Footer";
import { PROJECT_EMAIL } from "@/config/site";
import ImageBoard from "@/components/portafolio/ImageBoard";


export default function Pageportafolio() {
  return (
    <>
      <Navbar />
      <main>
        <ImageBoard />
      </main>
      <Footer email={PROJECT_EMAIL} />
    </>
  );
};

