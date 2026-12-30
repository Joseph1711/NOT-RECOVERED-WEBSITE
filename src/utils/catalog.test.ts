import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countByEquipmentCategory,
  filterEquipment,
  filterNews,
  formatVideoTime,
  isConfiguredExternalUrl,
  wrapIndex,
} from './catalog';
import type { EquipmentItem, NewsEntry } from '../data/siteContent';

const sampleEquipment: EquipmentItem[] = [
  {
    id: '1',
    slotCode: 'CAT-01',
    title: 'Equipment Slot 01',
    category: 'Transport',
    priceLabel: 'TBD',
    statusLabel: 'Visual Reference Uploaded',
    description: 'Helicopter placeholder',
    details: [],
    imageSrc: '/assets/aistudio/image_159ad461.png',
    imageAlt: 'alt',
    imageNote: 'note',
  },
  {
    id: '2',
    slotCode: 'CAT-02',
    title: 'Equipment Slot 02',
    category: 'Search & Recon',
    priceLabel: 'TBD',
    statusLabel: 'Visual Reference Uploaded',
    description: 'Searchlight drone placeholder',
    details: [],
    imageSrc: '/assets/aistudio/image_a08cefd9.png',
    imageAlt: 'alt',
    imageNote: 'note',
  },
  {
    id: '3',
    slotCode: 'CAT-03',
    title: 'Equipment Slot 03',
    category: 'Cold Weather',
    priceLabel: 'TBD',
    statusLabel: 'Image Needed',
    description: 'Cold weather placeholder',
    details: [],
    imageSrc: null,
    imageAlt: 'alt',
    imageNote: 'note',
  },
];

const sampleNews: NewsEntry[] = [
  {
    id: 'n1',
    title: 'Update Entry',
    category: 'Updates',
    dateLabel: 'TBD',
    summary: 's',
    body: [],
    imageSrc: null,
    imageAlt: '',
    imageNeededLabel: '',
  },
  {
    id: 'n2',
    title: 'Event Entry',
    category: 'Events',
    dateLabel: 'TBD',
    summary: 's',
    body: [],
    imageSrc: null,
    imageAlt: '',
    imageNeededLabel: '',
  },
];

test('filterEquipment filters by category and case-insensitive search', () => {
  assert.equal(filterEquipment(sampleEquipment, 'All', '').length, 3);
  assert.equal(filterEquipment(sampleEquipment, 'Transport', '').length, 1);
  assert.equal(filterEquipment(sampleEquipment, 'All', 'DRONE').length, 1);
  assert.equal(filterEquipment(sampleEquipment, 'All', 'cat-03')[0]?.id, '3');
  assert.equal(filterEquipment(sampleEquipment, 'Transport', 'drone').length, 0);
});

test('countByEquipmentCategory returns accurate totals', () => {
  assert.equal(countByEquipmentCategory(sampleEquipment, 'All'), 3);
  assert.equal(countByEquipmentCategory(sampleEquipment, 'Cold Weather'), 1);
  assert.equal(countByEquipmentCategory(sampleEquipment, 'Field Tools'), 0);
});

test('filterNews filters by news category', () => {
  assert.equal(filterNews(sampleNews, 'All').length, 2);
  assert.equal(filterNews(sampleNews, 'Updates')[0]?.id, 'n1');
  assert.equal(filterNews(sampleNews, 'Announcements').length, 0);
});

test('isConfiguredExternalUrl rejects empty, null, and non-http values', () => {
  assert.equal(isConfiguredExternalUrl(null), false);
  assert.equal(isConfiguredExternalUrl(''), false);
  assert.equal(isConfiguredExternalUrl('javascript:alert(1)'), false);
  assert.equal(isConfiguredExternalUrl('not-a-url'), false);
  assert.equal(isConfiguredExternalUrl('https://www.roblox.com/games/123'), true);
});

test('formatVideoTime formats seconds safely', () => {
  assert.equal(formatVideoTime(0), '0:00');
  assert.equal(formatVideoTime(20.8), '0:20');
  assert.equal(formatVideoTime(125), '2:05');
  assert.equal(formatVideoTime(-5), '0:00');
  assert.equal(formatVideoTime(Number.NaN), '0:00');
});

test('wrapIndex wraps cyclically in both directions', () => {
  assert.equal(wrapIndex(0, -1, 8), 7);
  assert.equal(wrapIndex(7, 1, 8), 0);
  assert.equal(wrapIndex(3, 1, 8), 4);
  assert.equal(wrapIndex(0, 1, 0), 0);
});
