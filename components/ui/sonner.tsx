"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      toastOptions={{
        classNames: {
          toast: "rounded-2xl border border-white/10 bg-[#0c1020]/90 text-sand backdrop-blur-xl",
          title: "text-sm font-medium",
          description: "text-sm text-sand/70",
        },
      }}
    />
  );
}
