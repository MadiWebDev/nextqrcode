import { NextResponse } from 'next/server';
import { getUserId } from '@/lib/auth';
import { deleteUserData } from '@/app/dashboard/_lib/queries';

export const dynamic = 'force-dynamic';

export async function DELETE() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    await deleteUserData(userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Account deletion failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
