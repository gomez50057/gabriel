import "./globals.css";
import { Bodoni_Moda, Montserrat } from "next/font/google";
import GoogleAnalytics from "@/shared/GoogleAnalytics/GoogleAnalytics";
import PageActions from "@/shared/PageActions";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/config/site";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni-moda",
  display: "swap",
});

const title = "Gabriel Gómez | Desarrollador web";
const description =
  "Desarrollo plataformas y sitios web funcionales, accesibles y orientados a resultados, desde el diseño hasta el despliegue.";
const socialImageUrl = new URL(
  "/img/social/gabriel-gomez-open-graph.png",
  SITE_URL
).toString();
const socialImageAlt = "Gabriel Gómez — Desarrollo web y plataformas digitales";
const socialImage = {
  url: socialImageUrl,
  secureUrl: socialImageUrl,
  type: "image/png",
  width: 1200,
  height: 630,
  alt: socialImageAlt,
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s | Gabriel Gómez",
  },
  description,
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: "Gabriel Gómez", statusBarStyle: "default" },
  keywords: [
    "desarrollo web",
    "desarrollador web en Hidalgo",
    "plataformas web",
    "JavaScript",
    "React",
    "Next.js",
    "Pachuca",
    "Hidalgo",
  ],
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  openGraph: {
    title,
    description,
    url: SITE_URL,
    type: "website",
    locale: "es_MX",
    siteName: SITE_NAME,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: socialImageUrl, alt: socialImageAlt }],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/pwa/apple-touch-icon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E7BD70" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${montserrat.variable} ${bodoniModa.variable}`}>
        <GoogleAnalytics />
        {children}
        <PageActions />
      </body>
    </html>
  );
}
