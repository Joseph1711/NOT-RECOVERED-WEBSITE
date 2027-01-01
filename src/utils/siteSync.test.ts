import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractSiteMediaPath,
  isSafeExternalHref,
  isSafeMediaOrLinkUrl,
  isSiteMediaUrl,
  normalizeMediaExtension,
  prepareContentForCloudSave,
  shouldApplyRemoteTimestamp,
} from './siteSync.ts';
import type { EditableContentState } from './contentStore.ts';

test('site-media URL extraction and extension normalization work safely', () => {
  const validUrl =
    'https://abc.supabase.co/storage/v1/object/public/site-media/videos/0123456789abcdef0123456789abcdef.mov?t=1';
  assert.equal(isSiteMediaUrl(validUrl), true);
  assert.equal(
    extractSiteMediaPath(validUrl),
    'videos/0123456789abcdef0123456789abcdef.mov'
  );
  assert.equal(
    extractSiteMediaPath('https://abc.supabase.co/storage/v1/object/public/site-media/../secret'),
    null
  );
  assert.equal(isSiteMediaUrl('https://example.com/clip.mp4'), false);
  assert.equal(normalizeMediaExtension('trailer.MOV', 'video'), 'mov');
  assert.equal(normalizeMediaExtension('evil.exe', 'video'), 'mp4');
  assert.equal(normalizeMediaExtension('photo.PNG', 'image'), 'png');
  assert.equal(normalizeMediaExtension('script.svg', 'image'), 'webp');
});

test('prepareContentForCloudSave strips idb:// videos and unsafe URLs', () => {
  const input: EditableContentState = {
    siteTitle: '  NOT RECOVERED  ',
    subtitle: 'Official Site',
    tagline: 'Mountain survival',
    approvalNotice: 'Notice text',
    robloxUrl: 'https://www.roblox.com/games/123',
    discordUrl: 'javascript:alert(1)',
    heroVideos: [
      { id: 'v1', label: 'Local upload', src: 'idb://vid-123' },
      { id: 'v2', label: 'Cloud video', src: 'https://cdn.example.com/trailer.mp4' },
    ],
    gallery: [
      {
        id: 'g1',
        src: 'data:image/webp;base64,AAAA',
        alt: 'shot',
        label: 'Shot',
        caption: 'Caption',
        aspectClass: 'aspect-[16/9]',
        spanClass: 'md:col-span-1',
      },
      {
        id: 'g2',
        src: 'javascript:alert(2)',
        alt: 'bad',
        label: 'Bad',
        caption: 'Bad',
        aspectClass: 'aspect-[16/9]',
        spanClass: 'md:col-span-1',
      },
    ],
    equipment: [
      {
        id: 'e1',
        slotCode: 'EQ-01',
        title: 'Gear',
        category: 'Transport',
        priceLabel: 'TBA',
        statusLabel: 'Active',
        description: 'Desc',
        details: ['A'],
        imageSrc: '/assets/media/ok.png',
        imageAlt: 'alt',
        imageNote: 'note',
      },
    ],
    news: [
      {
        id: 'n1',
        title: 'News',
        category: 'Updates',
        dateLabel: '2026',
        summary: 'Sum',
        body: ['Paragraph'],
        imageSrc: 'data:text/html;base64,PHNjcmlwdD4=',
        imageAlt: 'alt',
        imageNeededLabel: 'need',
      },
    ],
  };

  const { cloudContent, skippedLocalVideoCount } = prepareContentForCloudSave(input);
  assert.equal(skippedLocalVideoCount, 1);
  assert.equal(cloudContent.siteTitle, 'NOT RECOVERED');
  assert.equal(cloudContent.discordUrl, '');
  assert.equal(cloudContent.heroVideos.length, 1);
  assert.equal(cloudContent.heroVideos[0]?.id, 'v2');
  assert.equal(cloudContent.gallery[0]?.src, 'data:image/webp;base64,AAAA');
  assert.equal(cloudContent.gallery[1]?.src, '');
  assert.equal(cloudContent.equipment[0]?.imageSrc, '/assets/media/ok.png');
  assert.equal(cloudContent.news[0]?.imageSrc, null);
});

test('isSafeMediaOrLinkUrl and isSafeExternalHref block dangerous schemes', () => {
  assert.equal(isSafeMediaOrLinkUrl('https://example.com/a.jpg'), true);
  assert.equal(isSafeMediaOrLinkUrl('/assets/media/a.jpg'), true);
  assert.equal(isSafeMediaOrLinkUrl('data:image/png;base64,abcd=='), true);
  assert.equal(isSafeMediaOrLinkUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaOrLinkUrl('http://insecure.example.com/a.jpg'), false);
  assert.equal(isSafeExternalHref('https://discord.com/invite/abc'), true);
  assert.equal(isSafeExternalHref('data:image/png;base64,abcd=='), false);
});

test('shouldApplyRemoteTimestamp prevents older responses from overwriting newer state', () => {
  assert.equal(shouldApplyRemoteTimestamp(null, '2026-12-31T20:00:00.000Z'), true);
  assert.equal(
    shouldApplyRemoteTimestamp('2026-12-31T20:00:00.000Z', '2026-12-31T20:01:00.000Z'),
    true
  );
  assert.equal(
    shouldApplyRemoteTimestamp('2026-12-31T20:01:00.000Z', '2026-12-31T20:00:00.000Z'),
    false
  );
  assert.equal(
    shouldApplyRemoteTimestamp('2026-12-31T20:00:00.000Z', '2026-12-31T20:00:00.000Z'),
    false
  );
  assert.equal(shouldApplyRemoteTimestamp('2026-12-31T20:00:00.000Z', null), false);
});
