import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Fetch data from external API
    const response = await fetch('http://10.80.5.254:3000/api/pages', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      data: data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching from external API:', error);
    
    // Return fallback data if external API fails
    return NextResponse.json({
      success: false,
      error: error.message,
      data: [], // Empty array as fallback
      fallback: true
    }, { status: 500 });
  }
}

