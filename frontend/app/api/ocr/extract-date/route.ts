import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  try {
    // Auth check: verify Supabase JWT from Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { image, documentType } = body;

    if (!image) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    // Size check: base64 string length roughly equals 4/3 * original bytes
    if (image.length > MAX_IMAGE_SIZE * 1.37) {
      return NextResponse.json(
        { error: "Image too large. Maximum size is 10MB." },
        { status: 413 }
      );
    }

    // Remove data URL prefix if present
    const base64Image = image.replace(/^data:image\/\w+;base64,/, "");

    // Determine media type from base64 prefix
    const rawType = image.match(/^data:image\/(\w+);base64,/)?.[1] || "jpeg";
    const typeMap: Record<string, "image/jpeg" | "image/png" | "image/gif" | "image/webp"> = {
      jpeg: "image/jpeg",
      jpg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      webp: "image/webp",
    };
    const resolvedMediaType = typeMap[rawType.toLowerCase()];
    if (!resolvedMediaType) {
      return NextResponse.json(
        { error: "Unsupported image type. Use JPEG, PNG, GIF, or WebP." },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: resolvedMediaType,
                data: base64Image,
              },
            },
            {
              type: "text",
              text: `This is a ${documentType || "compliance"} document. Please extract the expiration date from this document.

Return ONLY the expiration date in YYYY-MM-DD format, or "NOT_FOUND" if no expiration date is visible.

Common labels to look for:
- "Expiration Date"
- "Expires"
- "Valid Until"
- "Exp Date"
- "Expiry"

Do not include any other text or explanation. Just the date in YYYY-MM-DD format or "NOT_FOUND".`,
            },
          ],
        },
      ],
    });

    const responseText = message.content[0].type === "text"
      ? message.content[0].text.trim()
      : "";

    // Parse the response
    if (responseText === "NOT_FOUND" || !responseText) {
      return NextResponse.json({ expiration_date: null });
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(responseText)) {
      return NextResponse.json({ expiration_date: null });
    }

    return NextResponse.json({ expiration_date: responseText });

  } catch (error: any) {
    console.error("OCR extraction error:", error);
    return NextResponse.json(
      { error: "Failed to extract date" },
      { status: 500 }
    );
  }
}
