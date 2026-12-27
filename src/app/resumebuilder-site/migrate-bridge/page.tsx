import type { Metadata } from 'next';
import { MigrationBridge } from '../_components/MigrationBridge';

export const metadata: Metadata = {
  title: 'Move your saved resumes — Resume Builder',
  robots: { index: false, follow: false },
};

export default function MigrateBridgePage() {
  return <MigrationBridge />;
}
