import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { image, documentType } = await req.json();

    if (!image) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    // Remove data URL prefix if present
    const base64Image = image.replace(/^data:image\/\w+;base64,/, "");

    // Determine media type from base64 prefix
    const mediaType = image.match(/^data:image\/(\w+);base64,/)?.[1] || "jpeg";

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: `image/${mediaType}`,
                data: base64Image,
              },
            },
            {
              type: "text",
              text: `This is a ${documentType} document. Please extract the expiration date from this document.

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
      { error: error.message || "Failed to extract date" },
      { status: 500 }
    );
  }
}
