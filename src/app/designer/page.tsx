"use client";
import { useState, useRef } from "react";
import * as htmlToImage from "html-to-image";
import Image from "next/image";
import { useUploadThing } from "../../utils/uploadthing";

// Minimalist backgrounds: data-uri SVGs.
const backgrounds = [
  { name: "Gradient", src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%23ece9f6'/><stop offset='100%' stop-color='%23bcb7c5'/></linearGradient></defs><rect width='100%' height='100%' fill='url(%23g)'/></svg>" },
  { name: "Blue Minimal", src: "data:image/svg+xml;utf8,<svg width='512' height='512' xmlns='http://www.w3.org/2000/svg'><rect fill='%23dbeafe' width='100%' height='100%'/><rect x='0' y='384' width='512' height='128' fill='%239fa9ec' rx='60'/></svg>" },
  { name: "Pebble Gray", src: "data:image/svg+xml;utf8,<svg width='512' height='512' xmlns='http://www.w3.org/2000/svg'><rect fill='%23F5F5F5' width='100%' height='100%'/><ellipse cx='256' cy='400' rx='200' ry='40' fill='%23e0e0e0'/></svg>" },
  { name: "Soft Pink", src: "data:image/svg+xml;utf8,<svg width='512' height='512' xmlns='http://www.w3.org/2000/svg'><rect fill='%23fde4ea' width='100%' height='100%'/><circle cx='400' cy='100' r='90' fill='%23fb9fbd' opacity='0.2'/></svg>" },
];

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [meta, base64] = dataUrl.split(",");
  const mime = /data:(.*);base64/.exec(meta)?.[1] || "image/png";
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  return new File([bytes], filename, { type: mime });
}

export default function DesignerPage() {
  const [quote, setQuote] = useState("Your inspirational quote here");
  const [bg, setBg] = useState(backgrounds[0].src);
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState<string|null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: async (res) => {
      try {
        const fileUrl = res?.[0]?.ufsUrl || res?.[0]?.url;
        if (!fileUrl) throw new Error('UploadThing returned no URL');
        const fbRes = await fetch('/api/post', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl: fileUrl, message: quote })
        });
        if (!fbRes.ok) throw new Error((await fbRes.json())?.error || 'Facebook post failed');
        setStatus('Uploaded & posted to Facebook!');
      } catch (e: any) {
        setStatus('Failed: ' + (e?.message || e.toString()));
      }
      setPosting(false);
    },
    onUploadError: (error) => {
      setStatus('Failed: ' + error.message);
      setPosting(false);
    }
  });

  async function renderImage() {
    if (!previewRef.current) return null;
    return await htmlToImage.toPng(previewRef.current, { cacheBust: true });
  }

  async function handlePublish() {
    setPosting(true);
    setStatus(null);
    try {
      const dataUrl = await renderImage();
      if (!dataUrl) throw new Error("Failed to render image");
      const file = dataUrlToFile(dataUrl, "post.png");
      await startUpload([file]);
    } catch (e: any) {
      setStatus('Failed: ' + (e?.message || e.toString()));
      setPosting(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto grid gap-8 mt-10 p-4">
      <h1 className="text-2xl font-bold mb-2">Create 1:1 Quote Post</h1>
      <label className="grid gap-2 pb-2">
        <span className="text-sm text-subtext">Quote</span>
        <textarea
          className="bg-muted/60 border border-muted/40 rounded-lg px-3 py-2 min-h-[70px] max-h-48 resize-y focus:border-primary"
          value={quote}
          onChange={e => setQuote(e.target.value)}
          maxLength={240}
        />
      </label>
      <div>
        <span className="text-sm text-subtext">Background</span>
        <div className="flex gap-3 mt-2">
          {backgrounds.map(bgOpt => (
            <button
              type="button"
              key={bgOpt.name}
              className={`rounded shadow border ${bgOpt.src === bg ? 'border-primary ring-2 ring-primary/50' : 'border-transparent opacity-70'} p-1 bg-white`}
              onClick={() => setBg(bgOpt.src)}
              aria-label={bgOpt.name}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bgOpt.src} alt={bgOpt.name} width={54} height={54} className="rounded object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-5 items-center">
        <div
          ref={previewRef}
          style={{ width: 512, height: 512, background: `url(${bg}) center/cover`, boxShadow: '0 3px 14px #0002' }}
          className="rounded-xl flex items-center justify-center relative border border-muted/40 overflow-hidden"
        >
          <div
            className="w-full h-full flex items-center justify-center text-center px-8 select-none"
            style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, color: '#0b0b0f', fontSize: 28, lineHeight: 1.22 }}
          >
            <span style={{
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 18,
              padding: '0.6em 1.0em',
              boxShadow: '0 1px 4px #0002',
              display: 'inline-block',
            }}>{quote}</span>
          </div>
        </div>
        <button
          className="btn btn-primary w-full"
          disabled={posting || isUploading || !quote.trim()}
          onClick={handlePublish}
        >{posting || isUploading ? "Uploading…" : "Upload & Post to Facebook"}</button>
        {status && <div className={`w-full text-sm rounded-lg p-3 ${status.startsWith('Failed') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{status}</div>}
      </div>
    </div>
  );
}
