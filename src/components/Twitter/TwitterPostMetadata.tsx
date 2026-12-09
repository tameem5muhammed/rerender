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
      className={`mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 py-3 text-[15px] text-twitter-muted ${
        showFooter ? "border-b border-twitter-border" : ""
      }`}
    >
      {timestamp && <span className="whitespace-nowrap">{timestamp}</span>}
      {timestamp && date && <span>·</span>}
      {date && <span className="whitespace-nowrap">{date}</span>}
      {showViewsRow && (
        <>
          {(timestamp || date) && <span>·</span>}
          <span className="whitespace-nowrap font-bold text-twitter-text">
            {views} <span className="font-normal text-twitter-muted">Views</span>
          </span>
        </>
      )}
    </div>
  );
}
