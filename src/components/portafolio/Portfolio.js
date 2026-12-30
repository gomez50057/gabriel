import Navbar from "@/shared/Navbar";
import Footer from "@/shared/Footer";
import ImageBoard from "./ImageBoard";

export default function Portfolio({ projectId }) {
  return (
    <>
      <Navbar />
      <main>
        <ImageBoard initialProject={projectId} />
      </main>
      <Footer />
    </>
  );
}
