import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { searchStock } from '@/lib/media/stock-search';

export async function GET(request: NextRequest) {
  // Auth check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const type = (searchParams.get('type') ?? 'all') as 'photo' | 'video' | 'all';

    if (!q) {
      return NextResponse.json({ error: 'q query parameter is required' }, { status: 400 });
    }

    const results = await searchStock(q, type);
    return NextResponse.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Stock search failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
