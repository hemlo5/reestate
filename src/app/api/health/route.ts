import { NextResponse } from 'next/server';
import { getDbBackendInfo } from '@/lib/db';

export async function GET() {
  try {
    const info = await getDbBackendInfo();
    return NextResponse.json({
      status: 'ok',
      ...info,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'error',
        error: err instanceof Error ? err.message : 'Database health check failed',
      },
      { status: 500 }
    );
  }
}
