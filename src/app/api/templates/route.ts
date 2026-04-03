import { NextResponse } from 'next/server';
import { templates } from '@/lib/templates/index';

export async function GET() {
  return NextResponse.json(templates);
}
