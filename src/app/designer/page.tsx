"use client";
import { useState, useRef } from "react";
import * as htmlToImage from "html-to-image";
import Image from "next/image";
import { useUploadThing } from "../../utils/uploadthing";

const PREVIEW_SIZE = 640; // live preview
const EXPORT_SIZE = 2048; // export for crisp FB

// Enhanced minimalist 1:1 backgrounds (SVG 1080x1080)
const backgrounds = [
  {
    name: "Aurora",
    src:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1080'>
          <defs>
            <radialGradient id='r1' cx='30%' cy='30%' r='60%'>
              <stop offset='0%' stop-color='#9be7ff'/>
              <stop offset='100%' stop-color='#0b1220'/>
            </radialGradient>
            <radialGradient id='r2' cx='75%' cy='70%' r='50%'>
              <stop offset='0%' stop-color='#a78bfa' stop-opacity='0.7'/>
              <stop offset='100%' stop-color='transparent'/>
            </radialGradient>
          </defs>
          <rect width='100%' height='100%' fill='url(#r1)'/>
          <circle cx='780' cy='760' r='420' fill='url(#r2)'/>
        </svg>`
      ),
  },
  {
    name: "Sunset",
    src:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1080'>
          <defs>
            <linearGradient id='g1' x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stop-color='#ff9a9e'/>
              <stop offset='100%' stop-color='#fad0c4'/>
            </linearGradient>
            <radialGradient id='sun' cx='50%' cy='35%' r='25%'>
              <stop offset='0%' stop-color='#fff3c4'/>
              <stop offset='100%' stop-color='transparent'/>
            </radialGradient>
          </defs>
          <rect width='100%' height='100%' fill='url(#g1)'/>
          <circle cx='540' cy='380' r='260' fill='url(#sun)'/>
        </svg>`
      ),
  },
  {
    name: "Deep Blue",
    src:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1080'>
          <defs>
            <linearGradient id='ocean' x1='0' y1='0' x2='1' y2='1'>
              <stop offset='0%' stop-color='#0f172a'/>
              <stop offset='100%' stop-color='#1e293b'/>
            </linearGradient>
            <radialGradient id='glow' cx='20%' cy='80%' r='40%'>
              <stop offset='0%' stop-color='#60a5fa' stop-opacity='0.5'/>
              <stop offset='100%' stop-color='transparent'/>
            </radialGradient>
          </defs>
          <rect width='100%' height='100%' fill='url(#ocean)'/>
          <circle cx='220' cy='880' r='430' fill='url(#glow)'/>
        </svg>`
      ),
  },
  {
    name: "Graphite",
    src:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1080'>
          <defs>
            <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
              <stop offset='0%' stop-color='#141414'/>
              <stop offset='100%' stop-color='#1f1f1f'/>
            </linearGradient>
            <pattern id='dots' x='0' y='0' width='24' height='24' patternUnits='userSpaceOnUse'>
              <circle cx='1' cy='1' r='1' fill='#2a2a2a'/>
            </pattern>
          </defs>
          <rect width='100%' height='100%' fill='url(#g)'/>
          <rect width='100%' height='100%' fill='url(#dots)' opacity='0.55'/>
        </svg>`
      ),
  },
  {
    name: "Greenery",
    src:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(`
        <svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1080'>
          <svg width="1080" height="1080" viewBox="0 0 1080 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_1_4)">
<rect width="1080" height="1080" fill="#88D297"/>
<path d="M0 136.092L210 -64V462H0V136.092Z" fill="#92E0A4"/>
<path d="M303 136.092L512 -64V462H303V136.092Z" fill="#92E0A4"/>
<rect opacity="0.5" x="45" y="45" width="990" height="990" stroke="white" stroke-width="10"/>
</g>
<defs>
<clipPath id="clip0_1_4">
<rect width="1080" height="1080" fill="white"/>
</clipPath>
</defs>
</svg>

        </svg>
      `),
  },
];

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [meta, base64] = dataUrl.split(",");
  const mime = /data:(.*);base64/.exec(meta)?.[1] || "image/png";
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new File([bytes], filename, { type: mime });
}

export default function DesignerPage() {
  const [quote, setQuote] = useState("Your inspirational quote here");
  const [bg, setBg] = useState(backgrounds[0].src);
  const [textSize, setTextSize] = useState(38); // adjustable font size
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: async (res) => {
      try {
        const fileUrl = res?.[0]?.ufsUrl || res?.[0]?.url;
        if (!fileUrl) throw new Error("UploadThing returned no URL");
        const fbRes = await fetch("/api/post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: fileUrl, message: quote }),
        });
        if (!fbRes.ok)
          throw new Error(
            (await fbRes.json())?.error || "Facebook post failed"
          );
        setStatus("Uploaded & posted to Facebook!");
      } catch (e: any) {
        setStatus("Failed: " + (e?.message || e.toString()));
      }
      setPosting(false);
    },
    onUploadError: (error) => {
      setStatus("Failed: " + error.message);
      setPosting(false);
    },
  });

  async function renderImage() {
    if (!previewRef.current) return null;
    const node = previewRef.current;
    const data = await htmlToImage.toPng(node, {
      pixelRatio: EXPORT_SIZE / PREVIEW_SIZE,
      width: PREVIEW_SIZE,
      height: PREVIEW_SIZE,
    });
    return data;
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
      setStatus("Failed: " + (e?.message || e.toString()));
      setPosting(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto grid gap-6 mt-10 p-4">
      <h1 className="text-2xl font-bold">Create 1:1 Quote Post</h1>

      <div className="grid gap-3">
        <label className="grid gap-2">
          <span className="text-sm text-subtext">Quote</span>
          <textarea
            className="bg-muted/60 border border-muted/40 rounded-lg px-3 py-2 min-h-[70px] max-h-48 resize-y focus:border-primary"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            maxLength={240}
          />
        </label>

        <div className="grid gap-2">
          <span className="text-sm text-subtext">Text size</span>
          <input
            type="range"
            min={24}
            max={160}
            value={textSize}
            onChange={(e) => setTextSize(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <span className="text-sm text-subtext">Background</span>
          <div className="flex flex-wrap gap-3 mt-2">
            {backgrounds.map((bgOpt) => (
              <button
                type="button"
                key={bgOpt.name}
                className={`rounded shadow border ${
                  bg === bgOpt.src
                    ? "border-primary ring-2 ring-primary/50"
                    : "border-transparent opacity-80"
                } p-1 bg-white`}
                onClick={() => setBg(bgOpt.src)}
                aria-label={bgOpt.name}
                title={bgOpt.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bgOpt.src}
                  alt={bgOpt.name}
                  width={56}
                  height={56}
                  className="rounded object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Centered live preview, clean edges for exact export */}
      <div className="flex justify-center">
        <div
          ref={previewRef}
          style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
          className="relative"
        >
          {/* background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bg}
            alt="background"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          {/* text */}
          <div
            className="relative w-full h-full flex items-center justify-center text-center select-none px-10"
            style={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 900,
              color: "#022B1B",
              fontSize: textSize,
              lineHeight: 1.18,
              // textShadow:
              // "0 10px 32px rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.45)",
              // WebkitTextStroke: "1px rgba(0,0,0,0.2)",
            }}
          >
            <span>{quote}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          className="btn btn-primary min-w-[240px]"
          disabled={posting || isUploading || !quote.trim()}
          onClick={handlePublish}
        >
          {posting || isUploading ? "Uploading…" : "Upload & Post to Facebook"}
        </button>
      </div>

      {status && (
        <div className="flex justify-center">
          <div
            className={`text-sm rounded-lg p-3 ${
              status.startsWith("Failed")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {status}
          </div>
        </div>
      )}
    </div>
  );
}
