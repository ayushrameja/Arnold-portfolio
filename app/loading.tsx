export default function Loading() {
  return (
    <main role="status" aria-live="polite" aria-label="Loading" className="flex min-h-dvh items-center justify-center">
      <p className="font-logo text-[clamp(4rem,14vw,10rem)] leading-none text-sand/90 [animation:twinkle_1.8s_ease-in-out_infinite]">AKD</p>
    </main>
  );
}
