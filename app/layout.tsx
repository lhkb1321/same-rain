// Importing globals.css is what pulls the Tailwind theme into Next's CSS
// pipeline (compiled, hashed, and linked into the document head). PageRenderer
// owns <html>/<head>, but Next 16 hoists imported stylesheets into the
// rendered head via React's stylesheet precedence, so the link lands beside
// the site's recipe sheet.
import "./globals.css";

export const metadata = {
  title: "Same Rain — write one line, meet a situation like yours",
  description:
    "Write one line about how you feel right now. Same Rain answers with a sentence that names it more precisely, draws it as a card, and shows three real notes from people who have been somewhere close.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
