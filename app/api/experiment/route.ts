import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({ experiment: { id: `local-${Date.now()}` } });
}

export async function GET() {
  return NextResponse.json({ experiments: [] });
}
