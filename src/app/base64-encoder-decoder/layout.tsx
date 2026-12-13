import type { ReactNode } from 'react';
import { buildToolMetadata } from '@/content/everyday/meta';
import { content } from '@/content/everyday/base64-encoder-decoder';

export const metadata = buildToolMetadata(content);

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
