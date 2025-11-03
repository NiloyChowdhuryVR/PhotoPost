import { NextRequest, NextResponse } from 'next/server';
import { UTApi } from 'uploadthing/server';

// Initialize UploadThing server API
const utapi = new UTApi();

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [meta, base64] = dataUrl.split(',');
  const mime = /data:(.*);base64/.exec(meta)?.[1] || 'image/png';
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new File([bytes], filename, { type: mime });
}

export async function POST(request: NextRequest) {
  try {
    const { imageData, quote } = await request.json();
    
    if (!imageData || !quote) {
      return NextResponse.json(
        { error: 'Missing imageData or quote' },
        { status: 400 }
      );
    }
    
    console.log('📦 Converting image data...');
    
    // Convert data URL to File
    const file = dataUrlToFile(imageData, 'quote.png');
    
    console.log('⬆️ Uploading to UploadThing...');
    
    // Upload to UploadThing using server API
    const uploadResult = await utapi.uploadFiles(file);
    
    if (!uploadResult || uploadResult.error) {
      throw new Error(uploadResult?.error?.message || 'UploadThing upload failed');
    }
    
    const imageUrl = uploadResult.data?.url;
    
    if (!imageUrl) {
      throw new Error('No URL returned from UploadThing');
    }
    
    console.log('✅ Uploaded:', imageUrl);
    console.log('📱 Posting to Facebook...');
    
    // Post to Facebook
    const fbResponse = await fetch('http://localhost:3000/api/post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl, message: quote }),
    });
    
    if (!fbResponse.ok) {
      const fbError = await fbResponse.json();
      throw new Error(fbError.error || 'Facebook post failed');
    }
    
    const fbResult = await fbResponse.json();
    console.log('✅ Posted to Facebook!');
    
    return NextResponse.json({
      success: true,
      imageUrl,
      facebookPostId: fbResult.id,
      quote,
    });
    
  } catch (error: any) {
    console.error('❌ Upload and post error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload and post' },
      { status: 500 }
    );
  }
}
