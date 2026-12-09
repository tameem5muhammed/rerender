import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES, UPLOAD_EXTENSIONS, saveUpload } from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Upload the file as form data." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  }

  const extension = UPLOAD_EXTENSIONS[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG, WebP, GIF, MP4, WebM, or MOV file." },
      { status: 400 },
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Files need to be 80 MB or smaller." }, { status: 400 });
  }

  const url = await saveUpload(Buffer.from(await file.arrayBuffer()), extension);

  return NextResponse.json({
    url,
    kind: file.type.startsWith("video/") ? "video" : "image",
  });
}
