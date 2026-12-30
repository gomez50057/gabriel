import Navbar from '@/shared/Navbar';
import AguinaldoCalculator from '@/components/aguinaldo/AguinaldoCalculator';
import { pageMetadata, structuredPage } from "@/lib/seo";
import JsonLd from "@/shared/JsonLd";

export const metadata = pageMetadata("/aguinaldo", "Calculadora de aguinaldo por nivel",
  "Consulta el desglose estimado de aguinaldo según el nivel y el sueldo mensual de referencia en esta calculadora interactiva.");

export default function PageAguinaldoCalculator() {
  return (
    <div>
      <Navbar />
      <JsonLd data={structuredPage(metadata, "WebApplication", { operatingSystem: "Web" })} />
      <main><AguinaldoCalculator /></main>
    </div>
  );
};
