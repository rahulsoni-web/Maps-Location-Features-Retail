import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FreshMart | Neighbourhood Supermarket & Delivery Finder",
    template: "%s | FreshMart",
  },
  description:
    "Find your nearest FreshMart supermarket in Ahmedabad, check instant delivery-radius eligibility, and explore store hours and locations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
