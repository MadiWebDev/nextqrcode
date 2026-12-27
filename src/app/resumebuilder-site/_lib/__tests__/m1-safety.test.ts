import { describe, it, expect, vi, afterEach } from 'vitest';
import { newResumeDoc, makeSection } from '../defaults';
import { rt, type ResumeDoc } from '../schema';
import { shareableDoc, encodeShareLink, decodeShareLink } from '../share';
import { createDebouncedSaver, flushOnPageHide, openTabChannel } from '../autosave';
import { buildBlocks, type HeaderPayload } from '../templates/build-blocks';
import { paginate, type Block } from '../templates/types';
import { loadTemplate } from '../templates/registry';

function docWithSensitive(): ResumeDoc {
  const doc = newResumeDoc();
  doc.sensitive = {
    dateOfBirth: { value: '1990-01-01', include: true },
    nationality: { value: 'Exampleland', include: true },
    visaStatus: { value: 'Work permit', include: false },
  };
  return doc;
}

describe('M1 share-link data safety', () => {
  it('blanks sensitive values (not just include:false) when not included', () => {
    const shared = shareableDoc(docWithSensitive(), false);
    for (const field of Object.values(shared.sensitive)) {
      expect(field?.value).toBe('');
      expect(field?.include).toBe(false);
    }
    expect(JSON.stringify(shared)).not.toContain('1990-01-01');
    expect(JSON.stringify(shared)).not.toContain('Exampleland');
    expect(JSON.stringify(shared)).not.toContain('Work permit');
  });

  it('keeps sensitive values only when explicitly included', () => {
    const shared = shareableDoc(docWithSensitive(), true);
    expect(shared.sensitive.dateOfBirth?.value).toBe('1990-01-01');
  });

  it('encoded link without sensitive opt-in carries no sensitive values', async () => {
    const link = await encodeShareLink(docWithSensitive(), false, 'https://example.test');
    const decoded = await decodeShareLink(link.slice(link.indexOf('#')));
    expect(decoded).not.toBeNull();
    expect(JSON.stringify(decoded)).not.toContain('1990-01-01');
    expect(decoded?.sensitive.dateOfBirth?.value).toBe('');
  });
});

describe('M1 multi-tab broadcast + pagehide flush', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('openTabChannel.post actually broadcasts a resume-saved message', () => {
    const posted: unknown[] = [];
    class FakeBroadcastChannel {
      constructor(public name: string) {}
      postMessage(msg: unknown) {
        posted.push(msg);
      }
      addEventListener() {}
      removeEventListener() {}
      close() {}
    }
    vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);
    const channel = openTabChannel('tab-a');
    channel.post('resume-1', 12345);
    expect(posted).toEqual([
      { type: 'resume-saved', resumeId: 'resume-1', updatedAt: 12345, tabId: 'tab-a' },
    ]);
  });

  it('pagehide/beforeunload flush a save still inside the debounce window', async () => {
    vi.useFakeTimers();
    const saved: string[] = [];
    const saver = createDebouncedSaver<string>(async (v) => {
      saved.push(v);
    }, 700);
    const target = new EventTarget();
    const cleanup = flushOnPageHide(saver, target);

    saver.schedule('last edit');
    target.dispatchEvent(new Event('pagehide'));
    await vi.advanceTimersByTimeAsync(0);
    expect(saved).toEqual(['last edit']);

    saver.schedule('second edit');
    target.dispatchEvent(new Event('beforeunload'));
    await vi.advanceTimersByTimeAsync(0);
    expect(saved).toEqual(['last edit', 'second edit']);

    cleanup();
    saver.schedule('after cleanup');
    target.dispatchEvent(new Event('pagehide'));
    await vi.advanceTimersByTimeAsync(0);
    expect(saved).toEqual(['last edit', 'second edit']);
    await saver.flush();
  });
});

describe('M1 build-blocks order, pagination and QR placement', () => {
  it('respects the user section order over the template default order', async () => {
    const template = await loadTemplate('universal-minimal');
    const doc = newResumeDoc();
    const education = { ...makeSection('education'), text: [rt.p('Degree details')] };
    const summary = { ...makeSection('summary'), text: [rt.p('About me')] };
    const experience = { ...makeSection('experience'), text: [rt.p('Job history')] };
    // Deliberately the reverse of any profession default.
    doc.sections = [education, summary, experience];
    const titles = buildBlocks(doc, template)
      .filter((b) => b.kind === 'section-title')
      .map((b) => (b.payload as { title: string }).title);
    expect(titles).toEqual([education.title, summary.title, experience.title]);
  });

  it('paginate starts a new page at breakBefore, with no leading empty page', () => {
    const block = (id: string, extra: Partial<Block> = {}): Block => ({
      id,
      kind: 'rich',
      height: 100,
      column: 'main',
      payload: {},
      ...extra,
    });
    const pages = paginate(
      [
        block('a', { breakBefore: true }),
        block('b'),
        block('c', { breakBefore: true }),
        block('d'),
      ],
      1000
    );
    expect(pages.map((p) => p.blocks.map((b) => b.id))).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });

  it('footer QR placement does not also enable the header QR', async () => {
    const template = await loadTemplate('universal-minimal');
    const doc = newResumeDoc();
    doc.qr = { ...doc.qr, enabled: true, placement: 'footer' };
    const header = buildBlocks(doc, template).find((b) => b.kind === 'header');
    expect((header?.payload as HeaderPayload).qrEnabled).toBe(false);

    doc.qr = { ...doc.qr, placement: 'header' };
    const header2 = buildBlocks(doc, template).find((b) => b.kind === 'header');
    expect((header2?.payload as HeaderPayload).qrEnabled).toBe(true);
  });
});
