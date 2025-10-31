export type FacebookPostRequest = {
  imageUrl?: string // optional for file upload
  message: string
  file?: { buffer: Buffer | null, filename: string }
}

export type FacebookPostResponse = {
  success: boolean
  id?: string
  error?: string
}

const FB_BASE_URL = 'https://graph.facebook.com'

export async function postPhotoToFacebook(
  pageId: string,
  accessToken: string,
  req: FacebookPostRequest
): Promise<FacebookPostResponse> {
  try {
    if (!pageId || !accessToken) {
      return { success: false, error: 'Missing Facebook Page ID or Access Token.' };
    }
    const url = `${FB_BASE_URL}/${pageId}/photos`

    // If file buffer provided, use multipart/form-data
    if (req.file && req.file.buffer) {
      const FormData = (await import('form-data')).default;
      const form = new FormData();
      form.append('file', req.file.buffer, {
        filename: req.file.filename || 'image.png',
        contentType: 'image/png',
      });
      form.append('message', req.message);
      form.append('published', 'true');
      form.append('access_token', accessToken);
      const res = await fetch(url, {
        method: 'POST',
        body: form as any,
        headers: form.getHeaders ? form.getHeaders() : {},
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data?.error?.message ?? 'Unknown error: ' + JSON.stringify(data) };
      }
      return { success: true, id: data?.id };
    } else if (req.imageUrl) {
      // Fallback to url upload
      const form = new URLSearchParams();
      form.set('url', req.imageUrl);
      form.set('message', req.message);
      form.set('published', 'true');
      form.set('access_token', accessToken);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data?.error?.message ?? 'Unknown error: ' + JSON.stringify(data) };
      }
      return { success: true, id: data?.id };
    }
    return { success: false, error: 'No file or imageUrl provided' };
  } catch (e: any) {
    return { success: false, error: e?.message ?? 'Network error' };
  }
}


