import type { TwitterPostProps } from "@/types/TwitterPost";

export function TwitterPostMetadata({
  timestamp,
  date,
  views,
  showViews,
  showFooter,
}: Pick<TwitterPostProps, "timestamp" | "date" | "views"> & {
  showViews: boolean;
  showFooter: boolean;
}) {
  const showViewsRow = showViews && Boolean(views);
  if (!timestamp && !date && !showViewsRow) return null;

  return (
    <div
      className={`mt-1 flex flex-wrap items-center gap-x-1 gap-y-1 py-3 text-[15px] leading-5 text-twitter-muted ${
        showFooter ? "border-b border-twitter-border" : ""
      }`}
    >
      {timestamp && <span className="whitespace-nowrap">{timestamp}</span>}
      {timestamp && date && <span className="text-[17px] leading-none font-black">·</span>}
      {date && <span className="whitespace-nowrap">{date}</span>}
      {showViewsRow && (
        <>
          {(timestamp || date) && <span className="text-[17px] leading-none font-black">·</span>}
          <span className="whitespace-nowrap font-bold text-twitter-text">
            {views} <span className="font-normal text-twitter-muted">Views</span>
          </span>
        </>
      )}
    </div>
  );
}
