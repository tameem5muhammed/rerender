import { TwitterImageDisplay } from "./TwitterImageDisplay";
import { TwitterVideoPlayer } from "./TwitterVideoPlayer";

export default function TwitterPostMedia({
  type,
  url,
  urls,
  poster,
}: {
  type: "video" | "image" | null;
  url?: string;
  urls?: string[];
  poster?: string;
}) {
  if (!type) return null;

  if (type === "video" && url) {
    return (
      <div className="w-full flex-1 min-h-0 flex flex-col">
        <TwitterVideoPlayer url={url} poster={poster} />
      </div>
    );
  }

  if (type === "image") {
    const imageArray = urls || (url ? [url] : []);

    if (imageArray.length === 0) return null;

    return (
      <div className="w-full flex-1 min-h-0 flex flex-col">
        <TwitterImageDisplay urls={imageArray} />
      </div>
    );
  }

  return null;
}