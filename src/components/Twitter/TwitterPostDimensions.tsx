import type { ReactNode, Ref } from "react";
import { ASPECT_RATIOS, type AspectRatio } from "@/lib/aspect";

export default function AspectRatioFrame({
  ratio,
  children,
  ref,
}: {
  ratio: AspectRatio;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}) {
  const size = ASPECT_RATIOS[ratio];

  return (
    <div
      ref={ref}
      className="relative max-w-full shrink-0 self-center overflow-hidden border border-twitter-border bg-twitter-bg shadow-2xl"
      style={{
        aspectRatio: `${size.w} / ${size.h}`,
        width: `min(100%, 36rem, calc((100dvh - 12rem) * ${size.w} / ${size.h}))`,
      }}
    >
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
