import { NextRequest, NextResponse } from 'next/server'
import { postPhotoToFacebook } from '@/lib/facebook'

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') || '';
  let imageBuffer: Buffer | null = null;
  let imageFilename = '';
  let message = '';
  let imageUrl = '';
  let useFile = false;

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const file = formData.get('file');
    message = formData.get('message')?.toString() || '';
    if (file && typeof file === 'object' && 'arrayBuffer' in file) {
      const arrayBuffer = await file.arrayBuffer();
      const fileBuffer = Buffer.from(arrayBuffer);
      if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
        return NextResponse.json({ error: 'Failed to process image file as Buffer (empty or invalid)' }, { status: 400 });
      }
      imageBuffer = fileBuffer;
      imageFilename = (file as any).name || 'image.png';
      useFile = true;
    }
  } else {
    const body = await request.json().catch(() => ({})) as { imageUrl?: string, message?: string, dataUrl?: string };
    imageUrl = body.imageUrl || "";
    message = body.message || '';
    // Accept dataUrl to post as a file (server-side)
    if (body.dataUrl && body.dataUrl.startsWith('data:image')) {
      try {
        const base64 = body.dataUrl.split(',')[1] || '';
        const buf = Buffer.from(base64, 'base64');
        if (buf.length > 0) {
          imageBuffer = buf;
          imageFilename = 'image.png';
          useFile = true;
        }
      } catch {}
    }
  }

  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!pageId || !token || pageId === '0') {
    return NextResponse.json({ error: `Missing or invalid Facebook credentials. pageId='${pageId}', token_6='${token?.slice(0, 6) ?? ''}...'` }, { status: 500 });
  }

  if (!useFile && (!imageUrl || !message)) {
    return NextResponse.json({ error: 'Missing imageUrl or message' }, { status: 400 });
  }

  const result = await postPhotoToFacebook(pageId, token, {
    imageUrl,
    message,
    file: useFile ? { buffer: imageBuffer, filename: imageFilename } : undefined
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ id: result.id });
}


