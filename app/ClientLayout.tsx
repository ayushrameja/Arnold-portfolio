"use client";

import { Toaster } from "@/components/ui/sonner";
import SmoothScroll from "@/components/SmoothScroll";
import Sky from "@/components/Sky";
import Dock from "@/components/Dock";
import Cursor from "@/components/Cursor";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <Sky />
      {children}
      <Dock />
      <Toaster />
      <Cursor />
    </SmoothScroll>
  );
}
