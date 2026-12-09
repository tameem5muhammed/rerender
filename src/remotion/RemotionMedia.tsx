import { Img, Video, staticFile } from "remotion";
import { MediaGrid, type FilmProps, type PictureProps } from "../components/Twitter/MediaGrid";
import type { TwitterPostProps } from "../types/TwitterPost";

function publicFileSrc(src: string) {
  if (/^(https?:|blob:|data:)/.test(src)) return src;
  return staticFile(src.startsWith("/") ? src.slice(1) : src);
}

function RemotionPicture({ src, alt, className }: PictureProps) {
  return <Img src={publicFileSrc(src)} alt={alt} className={className} />;
}

function RemotionFilm({ src }: FilmProps) {
  return <Video src={publicFileSrc(src)} className="h-full w-full object-contain" />;
}

export function RemotionAvatar({ src, name, className }: { src: string; name: string; className?: string }) {
  return (
    <Img
      src={publicFileSrc(src)}
      alt={name}
      className={className ?? "h-12 w-12 shrink-0 rounded-full object-cover"}
    />
  );
}

export function RemotionImage({ src, className }: { src: string; className: string }) {
  return <Img src={publicFileSrc(src)} alt="" className={className} />;
}

export function RemotionMedia({ post, layout = "fill" }: { post: TwitterPostProps; layout?: "fill" | "card" }) {
  return <MediaGrid post={post} Picture={RemotionPicture} Film={RemotionFilm} layout={layout} />;
}
