import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { videoUrl, message } = await request.json().catch(() => ({}));
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) {
    return NextResponse.json({ error: "Missing Facebook credentials" }, { status: 500 });
  }
  if (!videoUrl) {
    return NextResponse.json({ error: "Missing videoUrl" }, { status: 400 });
  }
  try {
    const fbRes = await fetch(`https://graph.facebook.com/${pageId}/videos`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        file_url: videoUrl,
        description: message || "",
        access_token: token,
        published: "true",
      }),
    });
    const data = await fbRes.json();
    if (!fbRes.ok) {
      return NextResponse.json({ error: data?.error?.message || "Facebook error", details: data }, { status: 500 });
    }
    return NextResponse.json({ id: data?.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unknown error" }, { status: 500 });
  }
}


