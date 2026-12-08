"use client";
import { useEffect } from "react";
import { logClientError } from "../lib/diagnostics";
export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const register = async () => { try { await navigator.serviceWorker.register("/sw.js", { scope: "/" }); } catch (error) { logClientError("pwa-registration", error); } };
    void register();
    const onError = (event: ErrorEvent) => logClientError("window-error", event.error ?? event.message);
    const onRejection = (event: PromiseRejectionEvent) => logClientError("unhandled-rejection", event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => { window.removeEventListener("error", onError); window.removeEventListener("unhandledrejection", onRejection); };
  }, []);
  return null;
}