import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractVideoBlobId,
  formatVideoSize,
  inferVideoMimeType,
  isIndexedDbVideoSrc,
  isValidRemoteOrLocalVideoUrl,
  makeIndexedDbVideoSrc,
  stripFileExtension,
  validateVideoFile,
} from './videoValidation';

test('validateVideoFile accepts mp4, mov, webm, mkv, and fallback extensions', () => {
  const mp4 = validateVideoFile({ name: 'snow-rescue.mp4', size: 12_000_000, type: 'video/mp4' });
  assert.equal(mp4.ok, true);
  if (mp4.ok) {
    assert.equal(mp4.mimeType, 'video/mp4');
    assert.equal(mp4.suggestedTitle, 'snow rescue');
    assert.equal(mp4.formatNote, undefined);
  }

  const mov = validateVideoFile({ name: 'clip_01.MOV', size: 4_500_000, type: '' });
  assert.equal(mov.ok, true);
  if (mov.ok) {
    assert.equal(mov.mimeType, 'video/quicktime');
    assert.ok(mov.formatNote?.includes('MOV'));
  }

  const webm = validateVideoFile({ name: 'trailer.webm', size: 800_000, type: 'video/webm' });
  assert.equal(webm.ok, true);

  const mkv = validateVideoFile({ name: 'raw-capture.mkv', size: 2_000_000, type: '' });
  assert.equal(mkv.ok, true);
  if (mkv.ok) {
    assert.equal(mkv.mimeType, 'video/x-matroska');
    assert.ok(mkv.formatNote);
  }
});

test('validateVideoFile rejects non-video, empty, and oversized files', () => {
  const pdf = validateVideoFile({ name: 'notes.pdf', size: 1000, type: 'application/pdf' });
  assert.equal(pdf.ok, false);

  const empty = validateVideoFile({ name: 'blank.mp4', size: 0, type: 'video/mp4' });
  assert.equal(empty.ok, false);

  const huge = validateVideoFile({ name: 'huge.mov', size: 300 * 1024 * 1024, type: 'video/quicktime' });
  assert.equal(huge.ok, false);
});

test('idb video URI helpers round-trip safely', () => {
  const src = makeIndexedDbVideoSrc('vid-123');
  assert.equal(src, 'idb://vid-123');
  assert.equal(isIndexedDbVideoSrc(src), true);
  assert.equal(extractVideoBlobId(src), 'vid-123');
  assert.equal(isIndexedDbVideoSrc('https://example.com/a.mp4'), false);
  assert.equal(extractVideoBlobId('idb://'), null);
});

test('inferVideoMimeType, stripFileExtension, formatVideoSize, and URL checks work cleanly', () => {
  assert.equal(inferVideoMimeType('a.mov', ''), 'video/quicktime');
  assert.equal(inferVideoMimeType('a.mp4', 'video/mp4'), 'video/mp4');
  assert.equal(stripFileExtension('mountain_ops-trailer.mov'), 'mountain ops trailer');
  assert.equal(formatVideoSize(500 * 1024), '500 KB');
  assert.equal(formatVideoSize(3.5 * 1024 * 1024), '3.5 MB');
  assert.equal(formatVideoSize(42 * 1024 * 1024), '42 MB');
  assert.equal(isValidRemoteOrLocalVideoUrl('https://cdn.example.com/v.mp4'), true);
  assert.equal(isValidRemoteOrLocalVideoUrl('/assets/media/trailer.mp4'), true);
  assert.equal(isValidRemoteOrLocalVideoUrl('idb://vid-1'), true);
  assert.equal(isValidRemoteOrLocalVideoUrl('javascript:alert(1)'), false);
});
