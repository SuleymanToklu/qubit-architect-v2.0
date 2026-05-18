import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ error: 'Deney durumu artık yerel bellekte tutulmaktadır.' }, { status: 410 });
}

export async function PATCH() {
  return NextResponse.json({ success: true });
}
