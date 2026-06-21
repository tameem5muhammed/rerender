import { exec } from "child_process";
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { post, options, theme, width, height, durationInFrames } = body;

    const exportDir = path.join(process.cwd(), "public", "exports");
    await fs.mkdir(exportDir, { recursive: true });

    const timestamp = Date.now();
    const outPath = `public/exports/twitter-mockup-${timestamp}.mp4`;
    const propsPath = `public/exports/props-${timestamp}.json`;

    // Save all state to JSON
    const props = { post, options, theme, width, height, durationInFrames };
    await fs.writeFile(propsPath, JSON.stringify(props));

    // We add --scale=2 to double the resolution without breaking Tailwind's text sizes
    // Added --color-space=bt709 for perfect YUV to RGB color matching
    const cmd = `npx remotion render src/remotion/index.ts TwitterMockup ${outPath} --props=${propsPath} --public-dir=public --crf=18 --scale=2 --color-space=bt709`;

    return new Promise((resolve) => {
      exec(cmd, async (error) => {
        await fs.unlink(propsPath).catch(() => {});
        if (error) {
          return resolve(NextResponse.json({ success: false, error: error.message }, { status: 500 }));
        }
        resolve(NextResponse.json({ success: true, outPath }));
      });
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}