import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScaledDimensions,
  estimateDataUrlBytes,
  formatFileSize,
  validateImageFile,
} from './imageUpload';

test('validateImageFile accepts valid images and rejects non-images or oversized files', () => {
  assert.equal(validateImageFile({ type: 'image/png', size: 1024 }), null);
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 500_000 }), null);
  assert.notEqual(validateImageFile({ type: 'application/pdf', size: 1000 }), null);
  assert.notEqual(validateImageFile({ type: 'image/png', size: 0 }), null);
  assert.notEqual(validateImageFile({ type: 'image/png', size: 20 * 1024 * 1024 }), null);
});

test('computeScaledDimensions preserves aspect ratio and caps largest edge', () => {
  assert.deepEqual(computeScaledDimensions(800, 600, 1280), { width: 800, height: 600 });
  assert.deepEqual(computeScaledDimensions(2560, 1280, 1280), { width: 1280, height: 640 });
  assert.deepEqual(computeScaledDimensions(1000, 2000, 1000), { width: 500, height: 1000 });
});

test('estimateDataUrlBytes and formatFileSize return readable values', () => {
  const sample = 'data:image/png;base64,SGVsbG8=';
  assert.equal(estimateDataUrlBytes(sample), 5);
  assert.equal(formatFileSize(0), '0 KB');
  assert.equal(formatFileSize(2048), '2 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
});
