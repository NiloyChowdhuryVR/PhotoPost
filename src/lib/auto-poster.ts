import cron from 'node-cron';
import puppeteer from 'puppeteer';

const EXPORT_SIZE = 2048;
const POST_INTERVAL = '*/2 * * * *'; // Every 2 minutes

// Store the cron task - use ReturnType to infer the correct type
let cronTask: ReturnType<typeof cron.schedule> | null = null;
let isRunning = false;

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

async function fetchQuote(): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch("http://localhost:3000/api/quote", {
      signal: controller.signal,
      cache: 'no-store' as RequestCache
    });
    clearTimeout(timeoutId);
    
    if (!response.ok) throw new Error("API responded with error");
    
    const data = await response.json();
    if (data && data.quote) {
      return data.quote;
    }
  } catch (error) {
    console.log("API failed, using backup quotes:", error);
  }
  
  return backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
}

async function generateAndPost() {
  // Prevent multiple concurrent executions
  if (isRunning) {
    console.log('⏭️ Skipping - another post is already in progress');
    return;
  }
  
  isRunning = true;
  console.log('🚀 Starting auto-post job...');
  let browser;
  
  try {
    const quote = await fetchQuote();
    console.log(`📝 Quote: "${quote.substring(0, 50)}..."`);
    
    // Launch headless browser
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    
    await page.setViewport({
      width: EXPORT_SIZE,
      height: EXPORT_SIZE,
      deviceScaleFactor: 1,
    });

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              width: ${EXPORT_SIZE}px;
              height: ${EXPORT_SIZE}px;
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
            }
            .background {
              position: absolute;
              inset: 0;
              width: 100%;
              height: 100%;
            }
            .content {
              position: relative;
              z-index: 1;
              text-align: center;
              padding: 0 100px;
              font-weight: 900;
              color: #022B1B;
              font-size: 76px;
              line-height: 1.18;
            }
          </style>
        </head>
        <body>
          <svg class="background" width="1080" height="1080" viewBox="0 0 1080 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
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
          <div class="content">${quote}</div>
        </body>
      </html>
    `;

    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    // Take screenshot - returns Buffer
    const screenshot = await page.screenshot({ type: 'png' }) as Buffer;
    
    // Convert Buffer to base64
    const base64Image = screenshot.toString('base64');
    const dataUrl = `data:image/png;base64,${base64Image}`;
    
    // Call your upload and post API
    console.log('📤 Uploading image...');
    const uploadResponse = await fetch('http://localhost:3000/api/upload-and-post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageData: dataUrl, quote }),
    });
    
    if (!uploadResponse.ok) {
      const error = await uploadResponse.json();
      throw new Error(error.error || 'Upload failed');
    }
    
    const result = await uploadResponse.json();
    console.log('✅ Posted successfully!', result);
    
  } catch (error: any) {
    console.error('❌ Error in auto-post:', error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
    isRunning = false;
  }
}

// Initialize the cron job
export function startAutoPoster() {
  // Prevent multiple instances
  if (cronTask) {
    console.log('⚠️ Auto-poster already running, skipping initialization');
    return;
  }
  
  console.log('🤖 Auto-poster initialized');
  console.log(`⏰ Schedule: ${POST_INTERVAL} (every 2 minutes)`);
  
  // Schedule recurring job
  cronTask = cron.schedule(POST_INTERVAL, () => {
    generateAndPost();
  });
  
  console.log('✅ Cron job scheduled successfully');
}

// Function to stop the auto-poster (useful for cleanup)
export function stopAutoPoster() {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
    console.log('🛑 Auto-poster stopped');
  }
}
