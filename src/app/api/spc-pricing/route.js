import { NextResponse } from 'next/server';
import { getLiveSpcPricing } from '../../../lib/spcPricing';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pricing = await getLiveSpcPricing();
    return NextResponse.json(
      { success: true, ...pricing },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error('SPC Pricing API Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load live pricing.' },
      { status: 500 }
    );
  }
}
