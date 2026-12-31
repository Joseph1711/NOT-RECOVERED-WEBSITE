import logoAsset from '../assets/not-recovered-logo.png';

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
  spanClass: string;
  isFeatured?: boolean;
}

export interface PillarItem {
  number: string;
  title: string;
  description: string;
  captionNote: string;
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
  url: string | null;
  configHint: string;
}

export const SITE_CONFIG = {
  title: 'NOT RECOVERED',
  subtitle: 'Official Website · Roblox',
  tagline:
    'A mountain survival and rescue experience on Roblox. Push through heavy rain, dense fog, and freezing ridges to locate the missing and extract them safely.',
  approvalNotice:
    'Official NOT RECOVERED community hub. Follow Roblox and Discord for the latest dispatches and updates.',
  robloxUrl: 'https://www.roblox.com/es/games/75131840021049/NOT-RECOVERED' as string | null,
  discordUrl: 'https://discord.com/invite/kYCAubytpy' as string | null,
  heroVideo: {
    mp4Src: '/assets/media/not-recovered-trailer.mp4',
    movFallbackSrc: '/assets/media/ScreenRecording_12-30-2026_15-41-59_1_1721baf7.mov',
    posterSrc: '/assets/media/not-recovered-poster.jpg',
    label: 'Featured Gameplay',
  },
  logoAsset: logoAsset as string | null,
};

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'news', label: 'News' },
  { id: 'community', label: 'Community' },
  { id: 'community-hub', label: 'Hub' },
] as const;

export const GALLERY_MEDIA: MediaAsset[] = [
  {
    id: 'hangar-squad',
    src: '/assets/media/image_159ad461.png',
    alt: 'Rescue team lined up inside the hangar in front of the NR-04 Mountain Rescue helicopter',
    label: 'Hangar & Helicopter NR-04',
    caption: 'Team formation inside the mountain rescue hangar in front of NR-04.',
    aspectClass: 'aspect-[2/1]',
    spanClass: 'md:col-span-2',
    isFeatured: true,
  },
  {
    id: 'campfire-station',
    src: '/assets/media/image_cf958711.png',
    alt: 'Six rescuers gathered around a campfire in the snow outside the glass-fronted rescue station',
    label: 'Campfire Outside Station',
    caption: 'Rescuers warming up around an open fire outside the illuminated station hangar.',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
    isFeatured: true,
  },
  {
    id: 'storm-atv',
    src: '/assets/media/image_8eb989a9.png',
    alt: 'Rescuer in rain gear riding a green all-terrain vehicle with fuel canisters during a forest storm',
    label: 'Storm Trail Traversal',
    caption: 'All-terrain vehicle navigating a forested trail during heavy rain and lightning.',
    aspectClass: 'aspect-[3/2]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'drone-rain',
    src: '/assets/media/image_9ef5cb5d.png',
    alt: 'Rescuer wearing a rain poncho and carrying a chainsaw while operating a drone beside a red ATV',
    label: 'Field Drone & Rain Gear',
    caption: 'Operating a drone in heavy rainfall beside an ATV equipped with fuel and chainsaw pack.',
    aspectClass: 'aspect-[4/3]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'drone-fog',
    src: '/assets/media/image_a08cefd9.png',
    alt: 'Rescuer in red cold-weather gear piloting a searchlight drone through dense fog and pine trees',
    label: 'Fog Searchlight Drone',
    caption: 'Searchlight-equipped drone illuminating dense mountain fog between pine trunks.',
    aspectClass: 'aspect-[4/3]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'snow-stretcher',
    src: '/assets/media/image_d4d9cda1.png',
    alt: 'Two rescuers carrying a stretcher loaded with gear beside a rescue utility vehicle in falling snow',
    label: 'Snow Evacuation Transport',
    caption: 'Rescuers preparing transport gear alongside the utility bed of a rescue vehicle in snowfall.',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'forest-squad',
    src: '/assets/media/image_108c07dc.png',
    alt: 'Rescue squad posed in a misty mountain clearing surrounded by evergreen pines and fallen logs',
    label: 'Mountain Forest Clearing',
    caption: 'Rescue squad gathered in a misty evergreen clearing surrounded by ferns and fallen timber.',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'river-wildlife',
    src: '/assets/media/image_9c38dff9.png',
    alt: 'Misty mountain river flanked by mossy pine trunks, ferns, and deer standing along the bank',
    label: 'Alpine River & Wildlife',
    caption: 'Misty river corridor bordered by ferns, evergreen trees, and deer along the shore.',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
];

export const ABOUT_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Wilderness Survival',
    description:
      'Face shifting storms, cold exposure, and harsh alpine conditions. Regroup around fire and shelter outside base station before heading back into the dark.',
    captionNote: 'Cold weather & shelter operations',
    imageSrc: '/assets/media/image_cf958711.png',
    imageAlt: 'Rescuers gathered around a campfire outside the station in snow',
    imageLabel: 'Campfire shelter outside the main rescue station',
  },
  {
    number: '02',
    title: 'Search & Rescue',
    description:
      'Track clues along mountain trails, descend sheer cliffs on rope lines, deploy searchlight drones through fog, and evacuate patients under difficult visibility.',
    captionNote: 'Aerial recon, cliff rope work & extraction',
    imageSrc: '/assets/media/image_a08cefd9.png',
    imageAlt: 'Rescuer operating a searchlight drone through dense fog',
    imageLabel: 'Searchlight drone operating through dense mountain fog',
  },
  {
    number: '03',
    title: 'Mountain Environments',
    description:
      'Explore dense evergreen forests, muddy storm tracks, quiet river corridors, wildlife habitats, and snow-covered ridges that change feel with every shift in weather.',
    captionNote: 'Forest trails, rivers & alpine terrain',
    imageSrc: '/assets/media/image_9c38dff9.png',
    imageAlt: 'Misty pine forest beside a mountain river with deer',
    imageLabel: 'Misty river valley with wildlife along the shore',
  },
  {
    number: '04',
    title: 'Team Coordination',
    description:
      'Stage operations from the rescue hangar, equip your squad with vehicles and specialized tools, and coordinate extractions together with NR-04 overhead.',
    captionNote: 'Squad staging & hangar operations',
    imageSrc: '/assets/media/image_159ad461.png',
    imageAlt: 'Rescue squad lined up inside the hangar beside NR-04 helicopter',
    imageLabel: 'Station hangar staging with helicopter NR-04',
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

export const EQUIPMENT_ITEMS: EquipmentItem[] = [
  {
    id: 'eq-01',
    slotCode: 'EQ-01',
    title: 'NR-04 Rescue Helicopter',
    category: 'Transport',
    priceLabel: 'In-Game Asset',
    statusLabel: 'Active',
    description:
      'High-visibility mountain rescue helicopter stationed in the main hangar for rapid aerial deployment and emergency extractions.',
    details: [
      'Category: Air Transport',
      'Role: Rapid insertion & patient evacuation',
      'Detailed specs: Coming soon',
    ],
    imageSrc: '/assets/media/image_159ad461.png',
    imageAlt: 'NR-04 helicopter inside the mountain rescue hangar',
    imageNote: 'Hangar view — NR-04 air rescue unit',
  },
  {
    id: 'eq-02',
    slotCode: 'EQ-02',
    title: 'All-Terrain Rescue Vehicle',
    category: 'Transport',
    priceLabel: 'In-Game Asset',
    statusLabel: 'Active',
    description:
      'Utility ATV equipped for rough forest trails, heavy rainfall, and carrying spare fuel canisters into remote sectors.',
    details: [
      'Category: Ground Transport',
      'Role: Off-road trail traversal & cargo haul',
      'Detailed specs: Coming soon',
    ],
    imageSrc: '/assets/media/image_8eb989a9.png',
    imageAlt: 'Rescuer riding a green ATV with fuel canisters in heavy rain',
    imageNote: 'Field deployment in heavy storm conditions',
  },
  {
    id: 'eq-03',
    slotCode: 'EQ-03',
    title: 'Searchlight Recon Drone',
    category: 'Search & Recon',
    priceLabel: 'In-Game Asset',
    statusLabel: 'Active',
    description:
      'Portable aerial drone fitted with a directional searchlight to scan heavy fog, dense forest canopy, and steep valleys.',
    details: [
      'Category: Search & Recon',
      'Role: Low-visibility sweeping & scouting',
      'Detailed specs: Coming soon',
    ],
    imageSrc: '/assets/media/image_a08cefd9.png',
    imageAlt: 'Searchlight drone hovering beside a rescuer in fog',
    imageNote: 'Low-visibility searchlight flight in fog',
  },
  {
    id: 'eq-04',
    slotCode: 'EQ-04',
    title: 'Evacuation Stretcher & Rig',
    category: 'Rescue Gear',
    priceLabel: 'In-Game Asset',
    statusLabel: 'Active',
    description:
      'Transport stretcher built for carrying equipment and injured hikers across snowbound terrain to waiting rescue vehicles.',
    details: [
      'Category: Rescue Gear',
      'Role: Ground extraction & transport',
      'Detailed specs: Coming soon',
    ],
    imageSrc: '/assets/media/image_d4d9cda1.png',
    imageAlt: 'Two rescuers handling a stretcher beside a utility vehicle in snow',
    imageNote: 'Two-person transport beside rescue utility bed',
  },
  {
    id: 'eq-05',
    slotCode: 'EQ-05',
    title: 'Field Clearing Tools',
    category: 'Field Tools',
    priceLabel: 'In-Game Asset',
    statusLabel: 'Active',
    description:
      'Pack-mounted clearing equipment including chainsaws for handling fallen timber and obstructed mountain routes during storms.',
    details: [
      'Category: Field Tools',
      'Role: Trail clearing & hazard removal',
      'Detailed specs: Coming soon',
    ],
    imageSrc: '/assets/media/image_9ef5cb5d.png',
    imageAlt: 'Rescuer carrying a chainsaw pack while operating a drone in rain',
    imageNote: 'Pack-mounted field tool during rainstorm',
  },
  {
    id: 'eq-06',
    slotCode: 'EQ-06',
    title: 'Cold-Weather Outerwear',
    category: 'Cold Weather',
    priceLabel: 'TBA',
    statusLabel: 'Image Coming Soon',
    description:
      'Insulated mountain jackets, rain layers, and protective gear designed for extended operations in rain and snow.',
    details: [
      'Category: Cold Weather',
      'Role: Exposure protection',
      'Detailed specs: Coming soon',
    ],
    imageSrc: null,
    imageAlt: 'Cold-weather gear image coming soon',
    imageNote: 'Cold-weather outerwear',
  },
  {
    id: 'eq-07',
    slotCode: 'EQ-07',
    title: 'Cliff Rope & Anchor Kit',
    category: 'Rescue Gear',
    priceLabel: 'TBA',
    statusLabel: 'Image Coming Soon',
    description:
      'Climbing lines and anchor equipment for rappelling down vertical mountain faces during cliff rescue operations.',
    details: [
      'Category: Rescue Gear',
      'Role: Cliff descent & recovery',
      'Detailed specs: Coming soon',
    ],
    imageSrc: null,
    imageAlt: 'Cliff rescue rope gear image coming soon',
    imageNote: 'Cliff rope & anchor gear',
  },
  {
    id: 'eq-08',
    slotCode: 'EQ-08',
    title: 'Emergency Shelter Kit',
    category: 'Cold Weather',
    priceLabel: 'TBA',
    statusLabel: 'Image Coming Soon',
    description:
      'Portable survival essentials and warming supplies deployed when weather forces teams to hold position on the mountain.',
    details: [
      'Category: Cold Weather',
      'Role: Field shelter & survival',
      'Detailed specs: Coming soon',
    ],
    imageSrc: null,
    imageAlt: 'Emergency shelter kit image coming soon',
    imageNote: 'Emergency shelter kit',
  },
];

export const NEWS_CATEGORIES: NewsCategory[] = ['All', 'Announcements', 'Updates', 'Events'];

export const NEWS_ENTRIES: NewsEntry[] = [
  {
    id: 'news-01',
    title: 'Cliff Rescue & Shelter Mechanics Highlight',
    category: 'Updates',
    dateLabel: 'Featured',
    summary:
      'Latest gameplay footage highlights cliff rope rescues, tree-anchored descents, clue tracking, and updated shelter mechanics.',
    body: [
      'The featured gameplay footage at the top of this page captures squad traversal through misty forest trails, clue discovery, cliff-side rope anchoring, and helicopter evacuation with NR-04.',
      'Join the official Discord server linked in the Community section for full update logs and announcements from the team.',
    ],
    imageSrc: '/assets/media/not-recovered-poster.jpg',
    imageAlt: 'Frame captured from the featured gameplay footage',
    imageNeededLabel: 'Featured update banner',
  },
  {
    id: 'news-02',
    title: 'Official Website Launch',
    category: 'Announcements',
    dateLabel: '2026',
    summary:
      'Welcome to the official NOT RECOVERED website — featuring media archives, equipment listings, and direct links to Roblox and Discord.',
    body: [
      'This site serves as the central hub for NOT RECOVERED screenshots, gameplay footage, equipment updates, and official community links.',
      'Check back for new dispatches, upcoming events, and field media from the mountain.',
    ],
    imageSrc: '/assets/media/image_cf958711.png',
    imageAlt: 'Rescue squad gathered around a campfire outside the station',
    imageNeededLabel: 'Official announcement banner',
  },
  {
    id: 'news-03',
    title: 'Community Events & Field Sessions',
    category: 'Events',
    dateLabel: 'TBA',
    summary:
      'Organized mountain rescue sessions and community announcements will be posted here as new dates are scheduled.',
    body: [
      'Follow the official Discord community to stay notified about upcoming sessions, tests, and special mountain operations.',
    ],
    imageSrc: null,
    imageAlt: 'Upcoming community event banner',
    imageNeededLabel: 'Event banner coming soon',
  },
];

export const COMMUNITY_LINKS: CommunityLink[] = [
  {
    id: 'roblox',
    title: 'Roblox Experience',
    subtitle: 'Official Roblox game page',
    description:
      'Play NOT RECOVERED directly on Roblox. Launch the experience, invite your squad, and check the game page for updates.',
    buttonLabel: 'Play on Roblox',
    url: SITE_CONFIG.robloxUrl,
    configHint: 'Configure Roblox URL in the Staff Admin Panel',
  },
  {
    id: 'discord',
    title: 'Discord Community',
    subtitle: 'Official Discord invite',
    description:
      'Join the official NOT RECOVERED Discord server for update logs, community coordination, and development announcements.',
    buttonLabel: 'Join Official Discord',
    url: SITE_CONFIG.discordUrl,
    configHint: 'Configure Discord URL in the Staff Admin Panel',
  },
];

export type SocialLinkId = 'instagram' | 'tiktok' | 'youtube' | 'owner-roblox' | 'cm-roblox';

export type SocialLinkGroup = 'channel' | 'team';

export interface SocialLink {
  id: SocialLinkId;
  group: SocialLinkGroup;
  label: string;
  handle: string;
  url: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'instagram',
    group: 'channel',
    label: 'Instagram',
    handle: '@notrecoveredofficial',
    url: 'https://www.instagram.com/notrecoveredofficial?avpt=MW44N3kyZDI5eWF1dw==',
  },
  {
    id: 'tiktok',
    group: 'channel',
    label: 'TikTok',
    handle: '@not_recoveredoficial',
    url: 'https://www.tiktok.com/@not_recoveredoficial',
  },
  {
    id: 'youtube',
    group: 'channel',
    label: 'YouTube',
    handle: '@notrecovered',
    url: 'https://youtube.com/@notrecovered?si=aj4jacwliG8F8ZYS',
  },
  {
    id: 'owner-roblox',
    group: 'team',
    label: 'Kyrenor',
    handle: 'Kyrenor · Roblox',
    url: 'https://www.roblox.com/users/939914325/profile/',
  },
  {
    id: 'cm-roblox',
    group: 'team',
    label: 'underdogmen',
    handle: 'underdogmen · Roblox',
    url: 'https://www.roblox.com/users/4636403866/profile',
  },
];

