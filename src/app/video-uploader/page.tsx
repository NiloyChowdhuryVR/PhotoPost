"use client";
import { useState } from 'react';
import { UploadButton } from '../../utils/uploadthing';

export default function VideoUploader() {
  const [videoUrl, setVideoUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [posting, setPosting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleUpload() {
    setPosting(true);
    setResult(null);
    try {
      const res = await fetch("/api/upload-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl, message: caption }),
      });
      if (!res.ok) throw new Error(await res.text());
      setResult("Uploaded! Check your Facebook page.");
    } catch (e: any) {
      setResult("Error: " + (e.message || e.toString()));
    }
    setPosting(false);
  }

  return (
    <div className="max-w-xl mx-auto card p-8 grid gap-6 mt-8">
      <h1 className="text-2xl font-semibold">Facebook Video Uploader</h1>
      <label className="grid gap-2">
        <span className="text-sm text-subtext">Video File URL</span>
        <input
          className="bg-muted/60 border border-muted/40 rounded-lg px-3 py-2 focus:border-primary min-w-0"
          placeholder="Paste direct video link (e.g. .mp4)"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
        />
      </label>
      <label className="grid gap-2">
        <span className="text-sm text-subtext">Caption (optional)</span>
        <input
          className="bg-muted/60 border border-muted/40 rounded-lg px-3 py-2 focus:border-primary min-w-0"
          placeholder="Enter video caption/message"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
      </label>
      <button
        className="btn btn-primary mt-2"
        disabled={posting || !videoUrl.trim()}
        onClick={handleUpload}
      >
        {posting ? "Uploading…" : "Upload to Facebook"}
      </button>
      {result && <div>{result}</div>}

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-2">Test UploadThing (images)</h2>
        <UploadButton
          endpoint="imageUploader"
          onClientUploadComplete={(res: unknown) => {
            console.log('UT Files:', res);
            alert('Upload Completed');
          }}
          onUploadError={(error: Error) => {
            alert(`ERROR! ${error.message}`);
          }}
        />
      </div>
    </div>
  );
}


