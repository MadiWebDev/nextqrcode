import type { Metadata } from 'next';
import { PresetBridgeClient } from '../_components/PresetBridgeClient';

export const metadata: Metadata = {
  title: 'Bring your presets over – Image Resizer',
  robots: { index: false, follow: false },
};

export default function PresetBridgePage() {
  return <PresetBridgeClient />;
}
