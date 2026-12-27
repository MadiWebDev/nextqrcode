import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Gallery } from '../Gallery';
import { TEMPLATE_META } from '../../_lib/templates/registry';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

beforeEach(() => {
  // Thumbnails never approach the viewport: no template module loads,
  // yet filtering and badges must still be correct from static meta.
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
  );
});

describe('Gallery (M3 lazy)', () => {
  it('badges and filters all templates without loading any def', async () => {
    const user = userEvent.setup();
    render(<Gallery />);
    expect(
      screen.getByText(`${TEMPLATE_META.length} of ${TEMPLATE_META.length} templates`)
    ).toBeTruthy();
    const atsCount = TEMPLATE_META.filter((m) => m.atsFriendly).length;
    expect(screen.getAllByText('ATS-friendly').length).toBe(atsCount);
    expect(screen.getAllByText('Loading preview…').length).toBe(TEMPLATE_META.length);

    await user.click(screen.getByLabelText(/ATS-friendly only/));
    expect(screen.getByText(`${atsCount} of ${TEMPLATE_META.length} templates`)).toBeTruthy();
    expect(screen.queryByText('Designed')).toBeNull();

    await user.click(screen.getByLabelText(/ATS-friendly only/));
    await user.click(screen.getByLabelText(/With photo/));
    const photoCount = TEMPLATE_META.filter((m) => m.supportsPhoto).length;
    expect(screen.getByText(`${photoCount} of ${TEMPLATE_META.length} templates`)).toBeTruthy();
  });
});

import { MemoryStore } from '../../_lib/db';
import { newResumeDoc } from '../../_lib/defaults';
import { Editor } from '../editor/Editor';

describe('Editor customisation controls (M3)', () => {
  it('exposes margins, date format, heading, bullet, text size, line spacing', async () => {
    const store = new MemoryStore();
    const doc = newResumeDoc();
    await store.putResume(doc);
    render(
      <Editor
        initialDoc={doc}
        store={store}
        onBack={() => undefined}
        onDocSaved={() => undefined}
      />
    );
    for (const label of [
      'Margins',
      'Date format',
      'Heading style',
      'Bullet style',
      'Text size',
      'Line spacing',
    ]) {
      expect(screen.getByLabelText(label), label).toBeTruthy();
    }
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText('Margins'), 'narrow');
    await user.selectOptions(screen.getByLabelText('Bullet style'), 'dash');
    await user.selectOptions(screen.getByLabelText('Date format'), 'yyyy');
  });
});
