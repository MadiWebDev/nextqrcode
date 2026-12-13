import type { ReactNode } from 'react';
import { buildToolMetadata } from '@/content/everyday/meta';
import { content } from '@/content/everyday/color-converter';

export const metadata = buildToolMetadata(content);

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
