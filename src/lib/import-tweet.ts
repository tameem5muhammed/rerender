import type { QuotedPost, TwitterPostProps } from "@/types/TwitterPost";
import { tweetIdFromLink } from "@/lib/tweet-link";
import { MAX_UPLOAD_BYTES, UPLOAD_EXTENSIONS, saveUpload } from "@/lib/uploads";

const MEDIA_HOSTS = new Set(["pbs.twimg.com", "video.twimg.com"]);
const MAX_VIDEO_BITRATE = 2_500_000;

type MediaFile = {
  type?: string;
  url?: string;
  thumbnail_url?: string;
  formats?: { url?: string; container?: string; bitrate?: number | null }[];
};

type RemoteTweet = {
  text?: string;
  created_timestamp?: number;
  replies?: number;
  retweets?: number;
  likes?: number;
  bookmarks?: number;
  views?: number | null;
  author?: {
    name?: string;
    screen_name?: string;
    avatar_url?: string;
    verification?: { verified?: boolean };
  };
  media?: {
    photos?: MediaFile[];
    videos?: MediaFile[];
    all?: MediaFile[];
  } | null;
  quote?: RemoteTweet | null;
};

export async function importTweet(link: string): Promise<{ post: TwitterPostProps; notice?: string }> {
  const id = tweetIdFromLink(link);
  if (!id) {
    throw new Error("Paste a link to a post on x.com or twitter.com.");
  }

  let response: Response;
  try {
    response = await request(`https://api.fxtwitter.com/status/${id}`, {
      headers: { Accept: "application/json", "User-Agent": "Rerender" },
    });
  } catch (error) {
    rethrowNetwork(error, "Couldn't reach that post. Try the link again.");
  }

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "That post could not be found. It may be private or deleted."
        : "Couldn't load that post. Try the link again.",
    );
  }

  let payload: { code?: number; tweet?: RemoteTweet };
  try {
    payload = (await response.json()) as { code?: number; tweet?: RemoteTweet };
  } catch (error) {
    rethrowNetwork(error, "Couldn't reach that post. Try the link again.");
  }
  if (payload.code === 404 || !payload.tweet) {
    throw new Error("That post could not be found. It may be private or deleted.");
  }
  if (payload.code !== 200) {
    throw new Error("Couldn't load that post. Try the link again.");
  }

  return mapTweet(payload.tweet);
}

async function mapTweet(tweet: RemoteTweet): Promise<{ post: TwitterPostProps; notice?: string }> {
  const name = (tweet.author?.name ?? "").trim().slice(0, 50);
  const username = (tweet.author?.screen_name ?? "").replace(/[^\w]/g, "").slice(0, 15);
  if (!name || !username) {
    throw new Error("That post is missing a name or username.");
  }

  let content = (tweet.text ?? "").replace(/\s+$/g, "");
  let notice: string | undefined;
  if (content.length > 2000) {
    content = `${content.slice(0, 1999).trimEnd()}…`;
    notice = "The post text was shortened to fit.";
  }

  const created = tweet.created_timestamp ? new Date(tweet.created_timestamp * 1000) : undefined;
  const videos = tweet.media?.videos ?? tweet.media?.all?.filter((item) => item.type === "video") ?? [];
  const photos = (tweet.media?.photos ?? tweet.media?.all?.filter((item) => item.type === "photo") ?? []).slice(0, 4);
  const photoCount = tweet.media?.photos?.length ?? tweet.media?.all?.filter((item) => item.type === "photo").length ?? 0;

  const avatarUrl = tweet.author?.avatar_url ? await saveRemote(tweet.author.avatar_url, ".jpg") : undefined;

  const post: TwitterPostProps = {
    name,
    username,
    avatarUrl,
    content,
    mediaType: null,
    ...formatPostTime(created),
    views: formatCount(tweet.views),
    replies: formatCount(tweet.replies),
    retweets: formatCount(tweet.retweets),
    likes: formatCount(tweet.likes),
    bookmarks: formatCount(tweet.bookmarks),
    isVerified: Boolean(tweet.author?.verification?.verified),
    isFollowing: false,
  };

  if (tweet.quote) {
    const quoted = await mapQuote(tweet.quote);
    if (quoted) {
      post.quote = quoted.quote;
      content = content.replace(/\s*https?:\/\/t\.co\/[\w]+\s*$/i, "").trimEnd();
      post.content = content;
      if (quoted.mediaFailed) notice = "The quoted media could not be saved.";
    }
  }

  if (videos[0]) {
    const source = await saveVideo(videos[0]);
    if (source) {
      post.mediaType = "video";
      post.mediaUrl = source;
    }
  } else if (photos.length > 0) {
    const saved: string[] = [];
    for (const photo of photos) {
      if (!photo.url) continue;
      saved.push(await saveRemote(photo.url, ".jpg"));
    }
    if (saved.length > 0) {
      post.mediaType = "image";
      post.mediaUrls = saved;
      if (photoCount > 4) notice = "Showing the first 4 images.";
    }
  }

  return { post, notice };
}

async function mapQuote(tweet: RemoteTweet): Promise<{ quote: QuotedPost; mediaFailed?: boolean } | undefined> {
  const name = (tweet.author?.name ?? "").trim().slice(0, 50);
  const username = (tweet.author?.screen_name ?? "").replace(/[^\w]/g, "").slice(0, 15);
  if (!name || !username) return undefined;

  let content = (tweet.text ?? "").replace(/\s+$/g, "");
  if (content.length > 2000) content = `${content.slice(0, 1999).trimEnd()}…`;

  const quote: QuotedPost = {
    name,
    username,
    content,
    mediaType: null,
    time: relativeLabel(tweet.created_timestamp ? new Date(tweet.created_timestamp * 1000) : undefined),
    isVerified: Boolean(tweet.author?.verification?.verified),
  };

  let mediaFailed = false;
  try {
    if (tweet.author?.avatar_url) quote.avatarUrl = await saveRemote(tweet.author.avatar_url, ".jpg");

    const videos = tweet.media?.videos ?? tweet.media?.all?.filter((item) => item.type === "video") ?? [];
    const photos = (tweet.media?.photos ?? tweet.media?.all?.filter((item) => item.type === "photo") ?? []).slice(0, 4);

    if (videos[0]?.thumbnail_url) {
      quote.mediaType = "video";
      quote.previewUrl = await saveRemote(videos[0].thumbnail_url, ".jpg");
    } else if (videos[0]) {
      const source = await saveVideo(videos[0]);
      if (source) {
        quote.mediaType = "video";
        quote.mediaUrl = source;
      }
    } else if (photos.length > 0) {
      const saved: string[] = [];
      for (const photo of photos) {
        if (!photo.url) continue;
        saved.push(await saveRemote(photo.url, ".jpg"));
      }
      if (saved.length > 0) {
        quote.mediaType = "image";
        quote.mediaUrls = saved;
      }
    }
  } catch (error) {
    if (!(error instanceof Error) || !/could not be saved|larger than 80|download the post media/i.test(error.message)) {
      throw error;
    }
    mediaFailed = true;
    quote.mediaType = null;
    quote.previewUrl = undefined;
    quote.mediaUrl = undefined;
    quote.mediaUrls = undefined;
  }

  return { quote, mediaFailed };
}

function relativeLabel(date: Date | undefined) {
  if (!date) return undefined;
  const elapsed = Date.now() - date.getTime();
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (elapsed < hour) return `${Math.max(1, Math.round(elapsed / minute))}m`;
  if (elapsed < day) return `${Math.max(1, Math.round(elapsed / hour))}h`;
  if (elapsed < 7 * day) return `${Math.max(1, Math.round(elapsed / day))}d`;
  return formatPostTime(date).date;
}

function videoSources(video: MediaFile) {
  const files = (video.formats ?? []).filter(
    (format) => format.url && (format.container === "mp4" || format.url.includes(".mp4")),
  );
  const ranked = [...files].sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
  const capped = ranked.filter((format) => (format.bitrate ?? Infinity) <= MAX_VIDEO_BITRATE);
  const urls = (capped.length > 0 ? capped : ranked.slice(0, 1)).map((format) => format.url).filter((url): url is string => Boolean(url));
  if (urls.length === 0 && video.url) urls.push(video.url);
  return [...new Set(urls)];
}

async function saveVideo(video: MediaFile) {
  const sources = videoSources(video);
  let last: unknown;
  for (const source of sources) {
    try {
      return await saveRemote(source, ".mp4");
    } catch (error) {
      last = error;
      if (error instanceof Error && error.message.includes("larger than 80")) throw error;
    }
  }
  if (last instanceof Error) throw last;
  return undefined;
}

function formatPostTime(date: Date | undefined) {
  if (!date) return {};
  const timestamp = date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\s*AM$/i, " am")
    .replace(/\s*PM$/i, " pm");
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleDateString("en-US", { month: "short" });
  const year = String(date.getFullYear()).slice(-2);
  return { timestamp, date: `${day} ${month} ${year}` };
}

function formatCount(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return undefined;
  const units = [
    { size: 1_000_000_000, suffix: "B" },
    { size: 1_000_000, suffix: "M" },
    { size: 1_000, suffix: "K" },
  ];
  for (const unit of units) {
    if (Math.abs(value) >= unit.size) {
      const scaled = value / unit.size;
      const digits = Math.abs(scaled) >= 10 || Number.isInteger(scaled) ? 0 : 1;
      return `${scaled.toFixed(digits).replace(/\.0$/, "")}${unit.suffix}`;
    }
  }
  return String(value);
}

async function saveRemote(remoteUrl: string, fallbackExtension: string, hops = 0): Promise<string> {
  const url = new URL(remoteUrl);
  if (url.protocol !== "https:" || !MEDIA_HOSTS.has(url.hostname)) {
    throw new Error("The post media could not be saved.");
  }

  let response: Response;
  try {
    response = await request(url, { redirect: "manual" });
  } catch (error) {
    rethrowNetwork(error, "Couldn't download the post media. Try the link again.");
  }
  if (response.status >= 300 && response.status < 400) {
    const next = response.headers.get("location");
    if (!next || hops >= 3) throw new Error("The post media could not be saved.");
    return saveRemote(new URL(next, url).href, fallbackExtension, hops + 1);
  }
  if (!response.ok) throw new Error("The post media could not be saved.");

  const declared = Number(response.headers.get("content-length") ?? 0);
  if (declared > MAX_UPLOAD_BYTES) throw new Error("That file is larger than 80 MB.");

  let bytes: Buffer;
  try {
    bytes = Buffer.from(await response.arrayBuffer());
  } catch (error) {
    rethrowNetwork(error, "Couldn't download the post media. Try the link again.");
  }
  if (bytes.length > MAX_UPLOAD_BYTES) throw new Error("That file is larger than 80 MB.");

  const type = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
  const extension = UPLOAD_EXTENSIONS[type] ?? fallbackExtension;
  return saveUpload(bytes, extension);
}

async function request(url: string | URL, init: RequestInit) {
  let last: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(20_000) });
    } catch (error) {
      last = error;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
  throw last;
}

function rethrowNetwork(error: unknown, message: string): never {
  console.error(message, error);
  if (isNetworkError(error)) throw new Error(message);
  if (error instanceof Error) throw error;
  throw new Error(message);
}

function isNetworkError(error: unknown) {
  const cause = error instanceof Error && error.cause instanceof Error ? error.cause.message : "";
  const code = error instanceof Error && error.cause && typeof error.cause === "object" && "code" in error.cause
    ? String(error.cause.code)
    : "";
  const text = `${error instanceof Error ? error.message : ""} ${cause} ${code}`;
  return /fetch failed|network|aborted|timeout|ECONN|ENOTFOUND|EAI_AGAIN|socket|UND_ERR/i.test(text);
}
