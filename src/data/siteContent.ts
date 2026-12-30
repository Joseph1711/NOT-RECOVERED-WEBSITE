export type EquipmentCategory =
  | 'All'
  | 'Transport'
  | 'Search & Recon'
  | 'Rescue Gear'
  | 'Cold Weather'
  | 'Field Tools';

export type NewsCategory = 'All' | 'Announcements' | 'Updates' | 'Events';

export interface MediaAsset {
  id: string;
  src: string;
  alt: string;
  label: string;
  caption: string;
  aspectClass: string;
  /** Used in asymmetric gallery layout */
  spanClass: string;
  isFeatured?: boolean;
}

export interface PillarItem {
  number: string;
  title: string;
  description: string;
  placeholderNote: string;
  imageSrc: string;
  imageAlt: string;
  imageLabel: string;
}

export interface EquipmentItem {
  id: string;
  slotCode: string;
  title: string;
  category: Exclude<EquipmentCategory, 'All'>;
  priceLabel: string;
  statusLabel: string;
  description: string;
  details: string[];
  imageSrc: string | null;
  imageAlt: string;
  imageNote: string;
}

export interface NewsEntry {
  id: string;
  title: string;
  category: Exclude<NewsCategory, 'All'>;
  dateLabel: string;
  summary: string;
  body: string[];
  imageSrc: string | null;
  imageAlt: string;
  imageNeededLabel: string;
}

export interface CommunityLink {
  id: 'roblox' | 'discord';
  title: string;
  subtitle: string;
  description: string;
  buttonLabel: string;
  /** Keep null until the official link is provided by the development team */
  url: string | null;
  configHint: string;
}

/**
 * Editable central configuration for NOT RECOVERED.
 * Update official URLs, copy, equipment items, and announcements here
 * once approved by the development team.
 */
export const SITE_CONFIG = {
  title: 'NOT RECOVERED',
  subtitle: 'Mountain Survival & Rescue on Roblox',
  tagline:
    'A preview website showcasing owner-provided gameplay footage and screenshots from NOT RECOVERED. Official copy, specifications, and launch links will be finalized once approved by the development team.',
  approvalNotice:
    'Preview Website — Pending official authorization from the NOT RECOVERED development team.',
  robloxUrl: 'https://www.roblox.com/es/games/75131840021049/NOT-RECOVERED' as string | null,
  discordUrl: 'https://discord.com/invite/kYCAubytpy' as string | null,
  heroVideo: {
    mp4Src: '/assets/aistudio/not-recovered-trailer.mp4',
    movFallbackSrc: '/assets/aistudio/ScreenRecording_12-30-2026_15-41-59_1_1721baf7.mov',
    posterSrc: '/assets/aistudio/not-recovered-poster.jpg',
    label: 'Owner-Supplied Gameplay Footage',
  },
  logoAsset: '/assets/aistudio/image_3397a920.png' as string | null,
};

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'news', label: 'News' },
  { id: 'community', label: 'Community' },
] as const;

/**
 * All 8 screenshots supplied directly by the project owner.
 * No external, stock, or AI-generated imagery is used anywhere.
 */
export const GALLERY_MEDIA: MediaAsset[] = [
  {
    id: 'hangar-squad',
    src: '/assets/aistudio/image_159ad461.png',
    alt: 'Rescue team lined up inside the hangar in front of the NR-04 Mountain Rescue helicopter',
    label: 'Hangar & Helicopter NR-04',
    caption: 'Team formation inside the mountain rescue hangar in front of NR-04. (Uploaded screenshot)',
    aspectClass: 'aspect-[2/1]',
    spanClass: 'md:col-span-2',
    isFeatured: true,
  },
  {
    id: 'campfire-station',
    src: '/assets/aistudio/image_cf958711.png',
    alt: 'Six rescuers gathered around a campfire in the snow outside the glass-fronted rescue station',
    label: 'Campfire Outside Station',
    caption: 'Rescuers warming up around an open fire outside the illuminated station hangar. (Uploaded screenshot)',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
    isFeatured: true,
  },
  {
    id: 'storm-atv',
    src: '/assets/aistudio/image_8eb989a9.png',
    alt: 'Rescuer in rain gear riding a green all-terrain vehicle with fuel canisters during a forest storm',
    label: 'Storm Trail Traversal',
    caption: 'All-terrain vehicle navigating a forested trail during heavy rain and lightning. (Uploaded screenshot)',
    aspectClass: 'aspect-[3/2]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'drone-rain',
    src: '/assets/aistudio/image_9ef5cb5d.png',
    alt: 'Rescuer wearing a rain poncho and carrying a chainsaw while operating a drone beside a red ATV',
    label: 'Field Drone & Rain Gear',
    caption: 'Operating a drone in heavy rainfall beside an ATV equipped with fuel and chainsaw pack. (Uploaded screenshot)',
    aspectClass: 'aspect-[4/3]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'drone-fog',
    src: '/assets/aistudio/image_a08cefd9.png',
    alt: 'Rescuer in red cold-weather gear piloting a searchlight drone through dense fog and pine trees',
    label: 'Fog Searchlight Drone',
    caption: 'Searchlight-equipped drone illuminating dense mountain fog between pine trunks. (Uploaded screenshot)',
    aspectClass: 'aspect-[4/3]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'snow-stretcher',
    src: '/assets/aistudio/image_d4d9cda1.png',
    alt: 'Two rescuers carrying a stretcher loaded with gear beside a rescue utility vehicle in falling snow',
    label: 'Snow Evacuation Transport',
    caption: 'Rescuers preparing transport gear alongside the utility bed of a rescue vehicle in snowfall. (Uploaded screenshot)',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'forest-squad',
    src: '/assets/aistudio/image_108c07dc.png',
    alt: 'Rescue squad posed in a misty mountain clearing surrounded by evergreen pines and fallen logs',
    label: 'Mountain Forest Clearing',
    caption: 'Rescue squad standing in a misty evergreen clearing with ferns and downed timber. (Uploaded screenshot)',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'river-wildlife',
    src: '/assets/aistudio/image_9c38dff9.png',
    alt: 'Misty mountain river flanked by mossy pine trunks, ferns, and deer standing along the bank',
    label: 'Alpine River & Wildlife',
    caption: 'Misty river corridor bordered by ferns, evergreen trees, and deer along the shore. (Uploaded screenshot)',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
];

export const ABOUT_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Wilderness Survival',
    description:
      'Editable overview slot for survival systems such as weather exposure, shelter, warmth, and resource management. Final mechanics copy will be supplied by the development team.',
    placeholderNote: 'Official mechanics description pending team approval.',
    imageSrc: '/assets/aistudio/image_cf958711.png',
    imageAlt: 'Rescuers gathered around a campfire outside the station in snow',
    imageLabel: 'Uploaded media reference — Campfire shelter scene',
  },
  {
    number: '02',
    title: 'Search & Rescue',
    description:
      'Editable overview slot for search operations, clue tracking, cliff rope work, and helicopter extraction. Details here reflect only placeholders until official documentation is provided.',
    placeholderNote: 'Official rescue loop description pending team approval.',
    imageSrc: '/assets/aistudio/image_a08cefd9.png',
    imageAlt: 'Rescuer operating a searchlight drone through dense fog',
    imageLabel: 'Uploaded media reference — Drone search in fog',
  },
  {
    number: '03',
    title: 'Mountain Environments',
    description:
      'Editable overview slot for playable zones, weather states, forest trails, rivers, and alpine terrain. Replace this paragraph once official map names and region descriptions are ready.',
    placeholderNote: 'Official region names & details pending team approval.',
    imageSrc: '/assets/aistudio/image_9c38dff9.png',
    imageAlt: 'Misty pine forest beside a mountain river with deer',
    imageLabel: 'Uploaded media reference — Forest & river terrain',
  },
  {
    number: '04',
    title: 'Team Coordination',
    description:
      'Editable overview slot for squad roles, shared equipment, communication, and base operations at the hangar. Add verified co-op details once approved.',
    placeholderNote: 'Official squad & role specs pending team approval.',
    imageSrc: '/assets/aistudio/image_159ad461.png',
    imageAlt: 'Rescue squad lined up inside the hangar beside NR-04 helicopter',
    imageLabel: 'Uploaded media reference — Station hangar & NR-04',
  },
];

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  'All',
  'Transport',
  'Search & Recon',
  'Rescue Gear',
  'Cold Weather',
  'Field Tools',
];

/**
 * Editable equipment catalog placeholders.
 * No official item names, prices, or gameplay stats are invented.
 */
export const EQUIPMENT_ITEMS: EquipmentItem[] = [
  {
    id: 'eq-01',
    slotCode: 'CAT-01',
    title: 'Equipment Slot 01 — Official Name Pending',
    category: 'Transport',
    priceLabel: 'Price: TBD',
    statusLabel: 'Visual Reference Uploaded',
    description:
      'Placeholder entry for an air rescue vehicle seen in the uploaded hangar screenshot (tail marking NR-04). Replace with official name, unlock requirement, and in-game description.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Capacity & handling notes: Pending developer confirmation',
    ],
    imageSrc: '/assets/aistudio/image_159ad461.png',
    imageAlt: 'NR-04 helicopter inside the mountain rescue hangar',
    imageNote: 'Uploaded screenshot reference — supply dedicated item render if preferred.',
  },
  {
    id: 'eq-02',
    slotCode: 'CAT-02',
    title: 'Equipment Slot 02 — Official Name Pending',
    category: 'Transport',
    priceLabel: 'Price: TBD',
    statusLabel: 'Visual Reference Uploaded',
    description:
      'Placeholder entry for the all-terrain rescue vehicle carrying fuel canisters in the uploaded storm screenshot. Official specs and pricing are not yet provided.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Fuel & terrain specs: Pending developer confirmation',
    ],
    imageSrc: '/assets/aistudio/image_8eb989a9.png',
    imageAlt: 'Rescuer riding a green ATV with fuel canisters in heavy rain',
    imageNote: 'Uploaded screenshot reference — replace with clean studio/in-game card image when ready.',
  },
  {
    id: 'eq-03',
    slotCode: 'CAT-03',
    title: 'Equipment Slot 03 — Official Name Pending',
    category: 'Search & Recon',
    priceLabel: 'Price: TBD',
    statusLabel: 'Visual Reference Uploaded',
    description:
      'Placeholder entry for the searchlight drone visible in the uploaded fog and rain screenshots. Replace with official designation, controls, and cost once confirmed.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Battery & lighting specs: Pending developer confirmation',
    ],
    imageSrc: '/assets/aistudio/image_a08cefd9.png',
    imageAlt: 'Searchlight drone hovering beside a rescuer in fog',
    imageNote: 'Uploaded screenshot reference — supply isolated asset render when available.',
  },
  {
    id: 'eq-04',
    slotCode: 'CAT-04',
    title: 'Equipment Slot 04 — Official Name Pending',
    category: 'Rescue Gear',
    priceLabel: 'Price: TBD',
    statusLabel: 'Visual Reference Uploaded',
    description:
      'Placeholder entry for the stretcher transport equipment visible in the uploaded snowstorm screenshot. Official usage notes and cost will be added once supplied.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Transport mechanics: Pending developer confirmation',
    ],
    imageSrc: '/assets/aistudio/image_d4d9cda1.png',
    imageAlt: 'Two rescuers handling a stretcher beside a utility vehicle in snow',
    imageNote: 'Uploaded screenshot reference — dedicated asset image needed.',
  },
  {
    id: 'eq-05',
    slotCode: 'CAT-05',
    title: 'Equipment Slot 05 — Official Name Pending',
    category: 'Field Tools',
    priceLabel: 'Price: TBD',
    statusLabel: 'Visual Reference Uploaded',
    description:
      'Placeholder entry for portable field tools (such as the chainsaw visible on the rescuer pack in the uploaded rain screenshot). Official tool list and prices remain pending.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Durability & usage notes: Pending developer confirmation',
    ],
    imageSrc: '/assets/aistudio/image_9ef5cb5d.png',
    imageAlt: 'Rescuer carrying a chainsaw pack while operating a drone in rain',
    imageNote: 'Uploaded screenshot reference — supply individual tool icon or screenshot.',
  },
  {
    id: 'eq-06',
    slotCode: 'CAT-06',
    title: 'Equipment Slot 06 — Official Name Pending',
    category: 'Cold Weather',
    priceLabel: 'Price: TBD',
    statusLabel: 'Image Needed',
    description:
      'Editable placeholder slot for cold-weather apparel, protective layers, or survival outerwear. Add the official name, protection details, and image asset here.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Weather protection details: Pending developer confirmation',
    ],
    imageSrc: null,
    imageAlt: 'Placeholder slot awaiting cold-weather gear image',
    imageNote: 'Image needed: Cold-weather gear screenshot (4:3 recommended)',
  },
  {
    id: 'eq-07',
    slotCode: 'CAT-07',
    title: 'Equipment Slot 07 — Official Name Pending',
    category: 'Rescue Gear',
    priceLabel: 'Price: TBD',
    statusLabel: 'Image Needed',
    description:
      'Editable placeholder slot for rope, harness, or climbing rescue equipment. No specifications or pricing have been invented.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Rope & anchor mechanics: Pending developer confirmation',
    ],
    imageSrc: null,
    imageAlt: 'Placeholder slot awaiting rope and climbing gear image',
    imageNote: 'Image needed: Climbing / rope rescue gear screenshot (4:3 recommended)',
  },
  {
    id: 'eq-08',
    slotCode: 'CAT-08',
    title: 'Equipment Slot 08 — Official Name Pending',
    category: 'Cold Weather',
    priceLabel: 'Price: TBD',
    statusLabel: 'Image Needed',
    description:
      'Editable placeholder slot for shelter, heating, or emergency survival kit items. Supply approved copy and artwork to publish.',
    details: [
      'Official item name: Pending',
      'Cost / unlock requirement: TBD',
      'Warmth & shelter specs: Pending developer confirmation',
    ],
    imageSrc: null,
    imageAlt: 'Placeholder slot awaiting shelter or survival kit image',
    imageNote: 'Image needed: Shelter / survival kit screenshot (4:3 recommended)',
  },
];

export const NEWS_CATEGORIES: NewsCategory[] = ['All', 'Announcements', 'Updates', 'Events'];

/**
 * Editable news & updates placeholders.
 * No official announcements, patch versions, or dates are invented.
 */
export const NEWS_ENTRIES: NewsEntry[] = [
  {
    id: 'news-01',
    title: 'Update Entry Placeholder — Official Title Pending',
    category: 'Updates',
    dateLabel: 'Date: TBD',
    summary:
      'Editable space for official update notes. The owner-supplied gameplay video displayed at the top of this site highlights cliff rescue and shelter mechanics.',
    body: [
      'This entry is an editable placeholder designed to hold an approved update announcement from the NOT RECOVERED development team.',
      'Replace the title, publication date, summary, and full patch notes inside src/data/siteContent.ts once finalized.',
      'Media reference note: The uploaded gameplay clip visually references cliff rescue and shelter mechanics; no additional unverified feature claims or patch numbers are listed here.',
    ],
    imageSrc: '/assets/aistudio/not-recovered-poster.jpg',
    imageAlt: 'Frame captured from the owner-supplied gameplay footage',
    imageNeededLabel: 'Optional update banner image (16:9)',
  },
  {
    id: 'news-02',
    title: 'Announcement Slot — Official Copy Pending',
    category: 'Announcements',
    dateLabel: 'Date: TBD',
    summary:
      'Reserved for official studio announcements, roadmap notes, or website authorization notices once approved.',
    body: [
      'No official announcement text has been provided yet.',
      'Use this slot to share verified messages, release milestones, or developer updates directly with players.',
    ],
    imageSrc: null,
    imageAlt: 'Placeholder slot awaiting official announcement graphic',
    imageNeededLabel: 'Image needed: Announcement banner (16:9 recommended)',
  },
  {
    id: 'news-03',
    title: 'Event Slot — Schedule & Details Pending',
    category: 'Events',
    dateLabel: 'Date: TBD',
    summary:
      'Reserved for community events, organized rescue sessions, or testing notices once official dates are confirmed.',
    body: [
      'Event title, date, time zone, and participation rules have not been supplied.',
      'Update this entry in src/data/siteContent.ts whenever an official community event is announced.',
    ],
    imageSrc: null,
    imageAlt: 'Placeholder slot awaiting community event image',
    imageNeededLabel: 'Image needed: Event graphic or screenshot (16:9 recommended)',
  },
];

export const COMMUNITY_LINKS: CommunityLink[] = [
  {
    id: 'roblox',
    title: 'Roblox Experience',
    subtitle: 'Official Roblox game page',
    description:
      'Play NOT RECOVERED directly on Roblox. Launch the experience, invite your squad, and check the game page for updates.',
    buttonLabel: 'Open Roblox Page',
    url: SITE_CONFIG.robloxUrl,
    configHint: 'Set SITE_CONFIG.robloxUrl in src/data/siteContent.ts',
  },
  {
    id: 'discord',
    title: 'Discord Community',
    subtitle: 'Official Discord invite',
    description:
      'Join the official NOT RECOVERED Discord server for update logs, community coordination, and development announcements.',
    buttonLabel: 'Join Official Discord',
    url: SITE_CONFIG.discordUrl,
    configHint: 'Set SITE_CONFIG.discordUrl in src/data/siteContent.ts',
  },
];
