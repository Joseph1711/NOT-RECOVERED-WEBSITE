import type {
  EquipmentCategory,
  EquipmentItem,
  NewsCategory,
  NewsEntry,
} from '../data/siteContent';

export function filterEquipment(
  items: EquipmentItem[],
  category: EquipmentCategory,
  searchQuery: string
): EquipmentItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.slotCode.toLowerCase().includes(normalizedQuery) ||
      item.statusLabel.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function countByEquipmentCategory(
  items: EquipmentItem[],
  category: EquipmentCategory
): number {
  if (category === 'All') {
    return items.length;
  }
  return items.filter((item) => item.category === category).length;
}

export function filterNews(entries: NewsEntry[], category: NewsCategory): NewsEntry[] {
  if (category === 'All') {
    return entries;
  }
  return entries.filter((entry) => entry.category === category);
}

export function isConfiguredExternalUrl(url: string | null | undefined): url is string {
  if (!url) {
    return false;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function wrapIndex(current: number, delta: number, length: number): number {
  if (length <= 0) {
    return 0;
  }
  return (current + delta + length) % length;
}
