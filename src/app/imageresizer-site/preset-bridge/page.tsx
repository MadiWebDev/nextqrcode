import type { Metadata } from 'next';
import { PresetBridgeClient } from '../_components/PresetBridgeClient';

/**
 * Consent page for the preset/history bridge. Served on the legacy
 * subdomain (proxy exemption) and reachable at /image-resizer/preset-bridge
 * on the apex; noindex either way — it is a utility hand-off, not content.
 * Static segment, so it wins over the sibling [tool] route.
 */
export const metadata: Metadata = {
  title: 'Bring your presets over – Image Resizer',
  robots: { index: false, follow: false },
};

export default function PresetBridgePage() {
  return <PresetBridgeClient />;
}
