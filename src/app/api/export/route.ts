import { spawn } from "child_process";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ASPECT_RATIOS, FPS, MAX_DURATION_SECONDS } from "@/lib/aspect";
import { THEME_NAMES } from "@/lib/theme";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const uploadPath = z
  .string()
  .regex(/^\/uploads\/[A-Za-z0-9._-]+$/, "Media has to be a file uploaded in this app.");

const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .transform((value) => {
      const trimmed = value?.trim();
      return trimmed ? trimmed : undefined;
    });

const postSchema = z
  .object({
    name: z.string().trim().min(1, "Add a name.").max(50),
    username: z
      .string()
      .trim()
      .min(1, "Add a username.")
      .max(15)
      .regex(/^[\w]+$/, "Username can use letters, numbers, and underscores."),
    avatarUrl: uploadPath.optional(),
    content: z.string().max(2000),
    mediaType: z.enum(["image", "video"]).nullable(),
    mediaUrl: uploadPath.optional(),
    mediaUrls: z.array(uploadPath).max(4).optional(),
    timestamp: optionalText(32),
    date: optionalText(32),
    views: optionalText(16),
    replies: optionalText(16),
    retweets: optionalText(16),
    likes: optionalText(16),
    bookmarks: optionalText(16),
    isVerified: z.boolean().optional(),
    isFollowing: z.boolean().optional(),
    replied: z.boolean().optional(),
    reposted: z.boolean().optional(),
    liked: z.boolean().optional(),
    bookmarked: z.boolean().optional(),
    shared: z.boolean().optional(),
    quote: z
      .object({
        name: z.string().trim().min(1).max(50),
        username: z
          .string()
          .trim()
          .min(1)
          .max(15)
          .regex(/^[\w]+$/, "Username can use letters, numbers, and underscores."),
        avatarUrl: uploadPath.optional(),
        content: z.string().max(2000),
        mediaType: z.enum(["image", "video"]).nullable(),
        mediaUrl: uploadPath.optional(),
        mediaUrls: z.array(uploadPath).max(4).optional(),
        previewUrl: uploadPath.optional(),
        time: optionalText(32),
        isVerified: z.boolean().optional(),
      })
      .optional(),
  })
  .superRefine((post, ctx) => {
    if (post.mediaType === "video" && !post.mediaUrl) {
      ctx.addIssue({ code: "custom", message: "Add a video before exporting.", path: ["mediaUrl"] });
    }
    if (post.mediaType === "image" && !post.mediaUrls?.length) {
      ctx.addIssue({ code: "custom", message: "Add an image before exporting.", path: ["mediaUrls"] });
    }
    if (post.quote?.mediaType === "video" && !post.quote.mediaUrl && !post.quote.previewUrl) {
      ctx.addIssue({ code: "custom", message: "The quoted video is missing.", path: ["quote"] });
    }
    if (post.quote?.mediaType === "image" && !post.quote.mediaUrls?.length) {
      ctx.addIssue({ code: "custom", message: "The quoted image is missing.", path: ["quote"] });
    }
    if (!post.mediaType && !post.content.trim() && !post.quote) {
      ctx.addIssue({ code: "custom", message: "Add text or media before exporting.", path: ["content"] });
    }
  });

const renderRequestSchema = z.object({
  post: postSchema,
  options: z.object({
    showProfilePhoto: z.boolean(),
    showFollowButton: z.boolean(),
    showMetadata: z.boolean(),
    showViews: z.boolean(),
    showFooter: z.boolean(),
  }),
  theme: z.enum(THEME_NAMES),
  width: z.number().int(),
  height: z.number().int(),
  durationInFrames: z.number().int().min(1).max(FPS * MAX_DURATION_SECONDS),
}).superRefine((request, ctx) => {
  const allowed = Object.values(ASPECT_RATIOS).some(
    (size) => size.w === request.width && size.h === request.height,
  );
  if (!allowed) {
    ctx.addIssue({ code: "custom", message: "Choose one of the supported aspect ratios.", path: ["width"] });
  }
});

let renderInProgress = false;

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the post and try again.";
}

function readableError(text: string) {
  const clean = text.replace(/\u001b\[[0-9;]*m/g, "");
  const lines = clean
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const useful = lines.filter((line) => /Error:|Module not found|Can't resolve|Type error/i.test(line));
  return ((useful.length ? useful : lines).slice(-3).join(" ") || "Video render failed.").slice(0, 500);
}

function renderVideo(
  propsPath: string,
  outPath: string,
  signal: AbortSignal,
  onProgress: (progress: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(
      "npx",
      [
        "--yes",
        "remotion",
        "render",
        "src/remotion/index.ts",
        "TwitterMockup",
        outPath,
        `--props=${propsPath}`,
        "--public-dir=public",
        "--crf=18",
        "--scale=2",
        "--color-space=bt709",
      ],
      { cwd: process.cwd() },
    );

    let output = "";
    const consume = (chunk: Buffer) => {
      const text = chunk.toString().replace(/\r/g, "\n");
      output = `${output}${text}`.slice(-8000);
      const matches = [...text.matchAll(/Rendered\s+(\d+)\s*\/\s*(\d+)/g)];
      const last = matches.at(-1);
      if (last) {
        const done = Number(last[1]);
        const total = Number(last[2]);
        if (total > 0) onProgress(Math.min(0.95, done / total));
      }
    };

    const kill = () => child.kill("SIGKILL");
    const timer = setTimeout(() => {
      kill();
      reject(new Error("The video render took longer than 5 minutes."));
    }, 5 * 60 * 1000);

    signal.addEventListener("abort", kill, { once: true });
    child.stdout.on("data", consume);
    child.stderr.on("data", consume);
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (signal.aborted) {
        reject(new Error("The video render was cancelled."));
        return;
      }
      if (code === 0) resolve();
      else reject(new Error(readableError(output)));
    });
  });
}

export async function POST(request: Request) {
  if (renderInProgress) {
    return NextResponse.json(
      { error: "A video is already rendering. Wait for it to finish." },
      { status: 429 },
    );
  }

  renderInProgress = true;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    renderInProgress = false;
    return NextResponse.json({ error: "The export request was not valid JSON." }, { status: 400 });
  }

  const parsed = renderRequestSchema.safeParse(payload);
  if (!parsed.success) {
    renderInProgress = false;
    return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
  }
  const encoder = new TextEncoder();
  const tempDir = await fs.mkdtemp(path.join(tmpdir(), "rerender-"));
  const propsPath = path.join(tempDir, "props.json");
  const filename = `${randomUUID()}.mp4`;
  const outPath = path.join(process.cwd(), "public", "exports", filename);

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The browser stopped reading the progress stream.
        }
      };

      try {
        await fs.mkdir(path.dirname(outPath), { recursive: true });
        await fs.writeFile(propsPath, JSON.stringify(parsed.data));
        send({ type: "progress", progress: 0 });
        await renderVideo(propsPath, outPath, request.signal, (progress) => {
          send({ type: "progress", progress });
        });
        send({ type: "done", url: `/exports/${filename}` });
      } catch (error) {
        await fs.rm(outPath, { force: true }).catch(() => {});
        send({
          type: "error",
          message: error instanceof Error ? error.message : "Video render failed.",
        });
      } finally {
        renderInProgress = false;
        await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
