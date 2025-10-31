import { NextRequest, NextResponse } from 'next/server';
import { UTApi } from 'uploadthing/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { dataUrl } = await req.json();
  if (!dataUrl || !dataUrl.startsWith('data:image')) {
    return NextResponse.json({ error: 'Missing or invalid dataUrl' }, { status: 400 });
  }
  const hasToken = process.env.UPLOADTHING_TOKEN || process.env.UPLOADTHING_SECRET;
  if (!hasToken) {
    return NextResponse.json({ error: 'Missing UploadThing token. Set UPLOADTHING_TOKEN in .env.local' }, { status: 500 });
  }

  try {
    const base64 = dataUrl.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');

    const utapi = new UTApi();
    const result = await utapi.uploadFiles(buffer as any, {
      fileName: 'post.png',
      contentType: 'image/png',
    } as any);

    const first = Array.isArray(result) ? result[0] : result;
    if (!first || (first as any).error) {
      console.error('[UploadThing SDK ERROR]', JSON.stringify(first, null, 2));
      return NextResponse.json({ error: (first as any)?.error?.message || 'Upload error', details: first }, { status: 500 });
    }
    const url = (first as any).data?.url;
    if (!url) {
      return NextResponse.json({ error: 'No URL returned', details: first }, { status: 500 });
    }
    return NextResponse.json({ url });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Upload failed' }, { status: 500 });
  }
}