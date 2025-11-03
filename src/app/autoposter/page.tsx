"use client";
import { useState, useRef, useEffect } from "react";
import * as htmlToImage from "html-to-image";
import { useUploadThing } from "../../utils/uploadthing";

const PREVIEW_SIZE = 640;
const EXPORT_SIZE = 2048;
const POST_MINUTE = 2;
const POST_INTERVAL = POST_MINUTE * 60 * 1000;

const backgrounds = [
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
  const [textSize, setTextSize] = useState(38);
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [isAutoPosting, setIsAutoPosting] = useState(false);
  const [timeUntilNext, setTimeUntilNext] = useState(POST_INTERVAL / 1000);
  const [postCount, setPostCount] = useState(0);
  const [pendingPost, setPendingPost] = useState(false);
  
  const previewRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentQuoteRef = useRef<string>(quote);

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: async (res) => {
      try {
        const fileUrl = res?.[0]?.ufsUrl || res?.[0]?.url;
        if (!fileUrl) throw new Error("UploadThing returned no URL");
        
        const fbRes = await fetch("/api/post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: fileUrl, message: currentQuoteRef.current }),
        });
        
        if (!fbRes.ok) {
          throw new Error((await fbRes.json())?.error || "Facebook post failed");
        }
        
        setStatus(`Posted successfully! "${currentQuoteRef.current.substring(0, 30)}..."`);
        setPostCount(prev => prev + 1);
      } catch (e: any) {
        setStatus("Failed: " + (e?.message || e.toString()));
      }
      setPosting(false);
      setPendingPost(false);
    },
    onUploadError: (error) => {
      setStatus("Failed: " + error.message);
      setPosting(false);
      setPendingPost(false);
    },
  });

  const backupQuotes = [
    "The only way to do great work is to love what you do.",
    "Innovation distinguishes between a leader and a follower.",
    "Your time is limited, don't waste it living someone else's life.",
    "Stay hungry, stay foolish.",
    "The best time to plant a tree was 20 years ago. The second best time is now.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "Believe you can and you're halfway there.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "It does not matter how slowly you go as long as you do not stop.",
    "Everything you've ever wanted is on the other side of fear.",
    "Believe in yourself. You are braver than you think, more talented than you know, and capable of more than you imagine.",
    "I learned that courage was not the absence of fear, but the triumph over it.",
    "Nothing is impossible, the word itself says I'm possible!",
    "There is nothing impossible to they who will try.",
    "The only impossible journey is the one you never begin.",
    "Act as if what you do makes a difference. It does.",
    "Success is not how high you have climbed, but how you make a positive difference to the world.",
    "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
    "You are never too old to set another goal or to dream a new dream.",
    "Try to be a rainbow in someone's cloud."
  ];

  async function fetchQuote() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch("/api/quote", {
        signal: controller.signal,
        cache: 'no-store'
      });
      clearTimeout(timeoutId);
      
      if (!response.ok) throw new Error("API responded with error");
      
      const data = await response.json();
      if (data && data.quote) {
        return data.quote;
      }
    } catch (error) {
      console.log("API failed, using backup quotes:", error);
      const randomQuote = backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
      return randomQuote;
    }
  }

  async function renderImage() {
    if (!previewRef.current) return null;
    const node = previewRef.current;
    
    // Add a small delay to ensure the DOM has updated
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const data = await htmlToImage.toPng(node, {
      pixelRatio: EXPORT_SIZE / PREVIEW_SIZE,
      width: PREVIEW_SIZE,
      height: PREVIEW_SIZE,
    });
    return data;
  }

  async function handlePublish(newQuote?: string) {
    setPosting(true);
    
    try {
      // If a new quote is provided, update it and wait for React to re-render
      if (newQuote) {
        setQuote(newQuote);
        currentQuoteRef.current = newQuote;
        // Mark that we have a pending post after state update
        setPendingPost(true);
      } else {
        currentQuoteRef.current = quote;
        // Directly render and upload for manual posts
        const dataUrl = await renderImage();
        if (!dataUrl) throw new Error("Failed to render image");
        
        const file = dataUrlToFile(dataUrl, "post.png");
        await startUpload([file]);
      }
    } catch (e: any) {
      setStatus("Failed: " + (e?.message || e.toString()));
      setPosting(false);
    }
  }

  // Effect to handle posting after quote state update
  useEffect(() => {
    if (pendingPost && quote === currentQuoteRef.current) {
      // Now the quote state has updated, render and upload
      const executePost = async () => {
        try {
          const dataUrl = await renderImage();
          if (!dataUrl) throw new Error("Failed to render image");
          
          const file = dataUrlToFile(dataUrl, "post.png");
          await startUpload([file]);
        } catch (e: any) {
          setStatus("Failed: " + (e?.message || e.toString()));
          setPosting(false);
          setPendingPost(false);
        }
      };
      
      executePost();
    }
  }, [pendingPost, quote]);

  async function autoPost() {
    const newQuote = await fetchQuote();
    if (newQuote) {
      await handlePublish(newQuote);
    }
  }

  async function handleFetchQuote() {
    const newQuote = await fetchQuote();
    if (newQuote) {
      setQuote(newQuote);
      setStatus("New quote fetched!");
    }
  }

  useEffect(() => {
    if (isAutoPosting) {
      timerRef.current = setInterval(() => {
        setTimeUntilNext(prev => {
          if (prev <= 1) {
            return POST_INTERVAL / 1000;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setTimeUntilNext(POST_INTERVAL / 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isAutoPosting]);

  useEffect(() => {
    if (isAutoPosting) {
      autoPost();
      
      intervalRef.current = setInterval(() => {
        autoPost();
      }, POST_INTERVAL);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPosting]);

  function toggleAutoPosting() {
    setIsAutoPosting(prev => !prev);
    if (!isAutoPosting) {
      setPostCount(0);
      setStatus("Auto-posting started...");
    } else {
      setStatus("Auto-posting stopped");
    }
  }

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  return (
    <div className="max-w-xl mx-auto grid gap-6 mt-10 p-4">
      <h1 className="text-2xl font-bold">Create 1:1 Quote Post</h1>

      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Auto-Posting</h2>
            <p className="text-sm text-gray-600">Posts every {POST_MINUTE} minutes</p>
          </div>
          <button
            onClick={toggleAutoPosting}
            disabled={posting || isUploading}
            className={`px-6 py-3 rounded-lg font-bold text-white transition-all transform hover:scale-105 ${
              isAutoPosting
                ? "bg-red-500 hover:bg-red-600"
                : "bg-green-500 hover:bg-green-600"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isAutoPosting ? "Stop" : "Start"}
          </button>
        </div>
        
        {isAutoPosting && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Next post in:</span>
              <span className="text-2xl font-mono font-bold text-blue-600">
                {formatTime(timeUntilNext)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Posts made:</span>
              <span className="text-xl font-bold text-purple-600">
                {postCount}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-500 h-full transition-all duration-1000"
                style={{
                  width: `${((POST_INTERVAL / 1000 - timeUntilNext) / (POST_INTERVAL / 1000)) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-3">
        <label className="grid gap-2">
          <span className="text-sm text-gray-600">Quote</span>
          <textarea
            className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 min-h-[70px] max-h-48 resize-y focus:border-blue-500 focus:outline-none"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            maxLength={240}
            disabled={isAutoPosting}
          />
        </label>

        <div className="grid gap-2">
          <span className="text-sm text-gray-600">Text size</span>
          <input
            type="range"
            min={24}
            max={160}
            value={textSize}
            onChange={(e) => setTextSize(Number(e.target.value))}
            className="w-full"
            disabled={isAutoPosting}
          />
        </div>

        <div>
          <span className="text-sm text-gray-600">Background</span>
          <div className="flex flex-wrap gap-3 mt-2">
            {backgrounds.map((bgOpt) => (
              <button
                type="button"
                key={bgOpt.name}
                className={`rounded shadow border ${
                  bg === bgOpt.src
                    ? "border-blue-500 ring-2 ring-blue-300"
                    : "border-transparent opacity-80"
                } p-1 bg-white`}
                onClick={() => setBg(bgOpt.src)}
                aria-label={bgOpt.name}
                title={bgOpt.name}
                disabled={isAutoPosting}
              >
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

      <div className="flex justify-center">
        <div
          ref={previewRef}
          style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
          className="relative rounded-lg overflow-hidden shadow-lg"
        >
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
          <div
            className="relative w-full h-full flex items-center justify-center text-center select-none px-10"
            style={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 900,
              color: "#022B1B",
              fontSize: textSize,
              lineHeight: 1.18,
            }}
          >
            <span>{quote}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          disabled={posting || isUploading || isAutoPosting || !quote.trim()}
          onClick={() => handlePublish()}
        >
          {posting || isUploading ? "Posting..." : "Post Once to Facebook"}
        </button>
        
        <button
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          disabled={posting || isUploading || isAutoPosting}
          onClick={handleFetchQuote}
        >
          Fetch New Quote
        </button>
      </div>

      {status && (
        <div className="flex justify-center">
          <div
            className={`text-sm rounded-lg p-3 ${
              status.startsWith("Failed")
                ? "bg-red-100 text-red-700 border border-red-300"
                : "bg-green-100 text-green-700 border border-green-300"
            }`}
          >
            {status}
          </div>
        </div>
      )}
    </div>
  );
}
