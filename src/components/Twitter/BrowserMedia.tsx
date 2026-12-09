import { MediaGrid, type FilmProps, type PictureProps } from "./MediaGrid";
import type { TwitterPostProps } from "@/types/TwitterPost";

function HtmlPicture({ src, alt, className }: PictureProps) {
  return <img src={src} alt={alt} className={className} />;
}

function HtmlFilm({ src }: FilmProps) {
  return (
    <video
      src={src}
      className="h-full w-full object-contain"
      controls
      autoPlay
      muted
      loop
      playsInline
    />
  );
}

export function BrowserMedia({ post, layout = "fill" }: { post: TwitterPostProps; layout?: "fill" | "card" }) {
  return <MediaGrid post={post} Picture={HtmlPicture} Film={HtmlFilm} layout={layout} />;
}
