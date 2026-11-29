import { NextResponse } from "next/server";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import { getClientIp, isSameOriginRequest } from "@/lib/security";
import { storeValidatedImage } from "@/lib/storage";
import { processAndSanitizeImage, ImageProcessingError } from "@/lib/image-processing";
import { verifyUploadToken, consumeUploadToken } from "@/lib/upload-token";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
    }

    const ip = getClientIp(request);
    const rate = await checkDistributedRateLimit(`lost-found-upload:${ip}`, 8, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Upload rate limit reached. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const uploadToken =
      request.headers.get("x-upload-token")?.trim() || "";

    const formData = await request.formData();
    const formToken =
      String(formData.get("uploadToken") ?? formData.get("upload_token") ?? "").trim() || uploadToken;

    const tokenCheck = verifyUploadToken(formToken, ip);
    if (!tokenCheck.valid) {
      return NextResponse.json({ error: tokenCheck.error }, { status: 403 });
    }

    const consumed = await consumeUploadToken(tokenCheck.payload.tokenId);
    if (!consumed) {
      return NextResponse.json({ error: "Upload token already used. Refresh and retry." }, { status: 403 });
    }

    const file = formData.get("file") as File | null;
    if (!file || file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Photo must be between 1 byte and 6 MB." }, { status: 400 });
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    let processed;
    try {
      processed = await processAndSanitizeImage(rawBuffer, file.name, file.type, {
        maxBytes: MAX_UPLOAD_BYTES,
        maxDimension: 2048,
        outputFormat: "webp",
      });
    } catch (err) {
      const msg = err instanceof ImageProcessingError ? err.message : "Invalid image file.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const stored = await storeValidatedImage(
      processed.buffer,
      processed,
      file.name,
      "lost-found",
      { isPrivate: false }
    );

    return NextResponse.json({ success: true, url: stored.url }, { status: 201 });
  } catch (error) {
    console.error("Lost & Found upload error:", error);
    return NextResponse.json({ error: "Failed to upload photo." }, { status: 500 });
  }
}
