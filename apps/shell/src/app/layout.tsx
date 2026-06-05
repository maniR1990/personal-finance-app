import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "@personalfinance/platform/styles/global.scss";
import { PfToaster } from "@personalfinance/platform";
import { GeistMono, GeistSans, fontDmSans, fontInter, fontLora } from "./fonts";

export const metadata: Metadata = {
  title: "Personal finance",
  description: "Personal finance dashboard",
};

// Restores saved theme, font, and font size before React hydration to prevent flash.
const antiFlashScript = `(function(){try{
  var t=localStorage.getItem('pf-theme');
  var f=localStorage.getItem('pf-font');
  var s=localStorage.getItem('pf-font-size');
  var fm={'geist':'var(--font-geist-sans)','inter':'var(--font-inter)','dm-sans':'var(--font-dm-sans)','lora':'var(--font-lora)'};
  var sp={'sm':'12px','md':'14px','lg':'16px'};
  if(t)document.documentElement.setAttribute('data-theme',t);
  if(f&&fm[f])document.documentElement.style.setProperty('--pf-font-sans',fm[f]);
  if(s&&sp[s])document.documentElement.style.setProperty('--pf-base-font-size',sp[s]);
}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="greige"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${fontInter.variable} ${fontDmSans.variable} ${fontLora.variable}`}
    >
      <head suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: antiFlashScript }} />
      </head>
      <body className={GeistSans.className}>
        {children}
        <PfToaster />
      </body>
    </html>
  );
}
