import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({ error: 'Dosya yükleme artık tarayıcı üzerinden yapılmaktadır.' }, { status: 410 });
}
