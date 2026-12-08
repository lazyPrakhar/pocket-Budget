import type { Metadata } from "next";
import "./globals.css";
import PwaRegister from "./pwa-register";
export const metadata: Metadata = { title: "Pocket Budget", description: "A calmer way to track spending, plan budgets, and reach savings goals.", applicationName: "Pocket Budget", appleWebApp: { capable: true, statusBarStyle: "default", title: "Pocket Budget" }, icons: { icon: "/icon.svg" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" data-theme="dark"><body><PwaRegister />{children}</body></html>; }