import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Pocket Budget", description: "A calmer way to track spending, plan budgets, and reach savings goals." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" data-theme="dark"><body>{children}</body></html>; }