import { swaggerJson } from '@/lib/swagger';
import { NextResponse } from 'next/server';

export async function GET() {
  return new NextResponse(swaggerJson, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
