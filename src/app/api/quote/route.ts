// app/api/quote/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Try multiple quote APIs in sequence
    const apis = [
      {
        url: 'https://api.quotable.io/random',
        parse: (data: any) => ({ quote: data.content, author: data.author })
      },
      {
        url: 'https://api.adviceslip.com/advice',
        parse: (data: any) => ({ quote: data.slip.advice, author: 'Anonymous' })
      },
      {
        url: 'https://dummyjson.com/quotes/random',
        parse: (data: any) => ({ quote: data.quote, author: data.author })
      }
    ];

    for (const api of apis) {
      try {
        const response = await fetch(api.url, {
          headers: {
            'User-Agent': 'Mozilla/5.0'
          },
          next: { revalidate: 0 } // Don't cache
        });

        if (response.ok) {
          const data = await response.json();
          const result = api.parse(data);
          return NextResponse.json(result);
        }
      } catch (error) {
        console.log(`Failed to fetch from ${api.url}:`, error);
        continue; // Try next API
      }
    }

    // If all APIs fail, return a backup quote
    const backupQuotes = [
      { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
      { quote: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
      { quote: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
      { quote: "Stay hungry, stay foolish.", author: "Steve Jobs" },
      { quote: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
      { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
      { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
      { quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" }
    ];

    const randomQuote = backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
    return NextResponse.json(randomQuote);

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch quote' },
      { status: 500 }
    );
  }
}