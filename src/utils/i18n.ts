import { EUROPEAN_TRANSLATIONS } from './localesEurope';
import { ASIAN_TRANSLATIONS } from './localesAsia';

export const SITE_LOCALES = [
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'es', label: 'ES', nativeName: 'Español' },
  { code: 'pl', label: 'PL', nativeName: 'Polski' },
  { code: 'pt', label: 'PT', nativeName: 'Português' },
  { code: 'fr', label: 'FR', nativeName: 'Français' },
  { code: 'de', label: 'DE', nativeName: 'Deutsch' },
  { code: 'it', label: 'IT', nativeName: 'Italiano' },
  { code: 'ru', label: 'RU', nativeName: 'Русский' },
  { code: 'uk', label: 'UK', nativeName: 'Українська' },
  { code: 'nl', label: 'NL', nativeName: 'Nederlands' },
  { code: 'tr', label: 'TR', nativeName: 'Türkçe' },
  { code: 'cs', label: 'CS', nativeName: 'Čeština' },
  { code: 'sv', label: 'SV', nativeName: 'Svenska' },
  { code: 'ja', label: 'JA', nativeName: '日本語' },
  { code: 'ko', label: 'KO', nativeName: '한국어' },
  { code: 'zh', label: 'ZH', nativeName: '中文' },
] as const;

export type SiteLocale = (typeof SITE_LOCALES)[number]['code'];

const VALID_LOCALE_CODES = new Set<string>(SITE_LOCALES.map((entry) => entry.code));

export const LOCALE_STORAGE_KEY = 'not-recovered-locale';

export const COMMUNITY_LANGUAGES = [
  'English',
  'Español',
  'Polski',
  'Português',
  'Français',
  'Deutsch',
  'Italiano',
  'Русский',
  'Українська',
  'Nederlands',
  'Türkçe',
  'Čeština',
  'Slovenčina',
  'Magyar',
  'Română',
  'Български',
  'Hrvatski',
  'Srpski',
  'Ελληνικά',
  'Svenska',
  'Norsk',
  'Dansk',
  'Suomi',
  'Lietuvių',
  'Latviešu',
  'Eesti',
  '日本語',
  '한국어',
  '中文',
  'Bahasa Indonesia',
  'Bahasa Melayu',
  'Tiếng Việt',
  'ไทย',
  'Filipino / Tagalog',
  'हिन्दी',
  'العربية',
  'עברית',
  'فارسی',
  'Multilingual',
  'Other',
] as const;

export type CommunityLanguage = (typeof COMMUNITY_LANGUAGES)[number];

export function detectInitialLocale(): SiteLocale {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && VALID_LOCALE_CODES.has(saved)) {
      return saved as SiteLocale;
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    const prefix = navigator.language.toLowerCase().split('-')[0];
    if (VALID_LOCALE_CODES.has(prefix)) {
      return prefix as SiteLocale;
    }
  }
  return 'en';
}

export function saveLocale(locale: SiteLocale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors
  }
}

export const TRANSLATIONS = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      equipment: 'Equipment',
      news: 'News',
      community: 'Community',
      hub: 'Hub',
      playNow: 'Play Now',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      subtitle: 'Official Website · Roblox',
      tagline:
        'A mountain survival and rescue experience on Roblox. Push through heavy rain, dense fog, and freezing ridges to locate the missing and extract them safely.',
      playNow: 'Play Now',
      viewScreenshots: 'View Screenshots',
      featuredGameplay: 'Featured Gameplay',
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute',
      unmute: 'Unmute',
      soundOn: 'Sound On',
      volume: 'Volume',
      prevVideo: 'Previous video',
      nextVideo: 'Next video',
      fullscreen: 'Toggle video fullscreen',
      noVideoLabel: 'Video Coming Soon',
    },
    gallery: {
      kicker: 'Field Archive',
      title: 'Screenshots From the Mountain',
      description:
        'Explore captured moments across base camp, storm patrols, aerial recon, and mountain evacuations. Select any frame to view it full screen.',
      frame: 'Frame',
      photoComingSoon: 'Photo coming soon',
      showMore: 'Show more screenshots',
      showLess: 'Show fewer screenshots',
      showingCount: 'Showing {shown} of {total} screenshots',
    },
    about: {
      kicker: 'About the Game',
      title: 'Mountain Survival & Rescue Operations',
      description:
        'NOT RECOVERED is a mountain survival and rescue experience on Roblox. Brave severe weather, navigate fog-covered forests and alpine ridges, and work alongside your team to locate and evacuate those left behind.',
      corePillar: 'Core Pillar',
      pillars: [
        {
          title: 'Wilderness Survival',
          description:
            'Face shifting storms, cold exposure, and harsh alpine conditions. Regroup around fire and shelter outside base station before heading back into the dark.',
          captionNote: 'Cold weather & shelter operations',
          imageLabel: 'Campfire shelter outside the main rescue station',
        },
        {
          title: 'Search & Rescue',
          description:
            'Track clues along mountain trails, descend sheer cliffs on rope lines, deploy searchlight drones through fog, and evacuate patients under difficult visibility.',
          captionNote: 'Aerial recon, cliff rope work & extraction',
          imageLabel: 'Searchlight drone operating through dense mountain fog',
        },
        {
          title: 'Mountain Environments',
          description:
            'Explore dense evergreen forests, muddy storm tracks, quiet river corridors, wildlife habitats, and snow-covered ridges that change feel with every shift in weather.',
          captionNote: 'Forest trails, rivers & alpine terrain',
          imageLabel: 'Misty river valley with wildlife along the shore',
        },
        {
          title: 'Team Coordination',
          description:
            'Stage operations from the rescue hangar, equip your squad with vehicles and specialized tools, and coordinate extractions together with NR-04 overhead.',
          captionNote: 'Squad staging & hangar operations',
          imageLabel: 'Station hangar staging with helicopter NR-04',
        },
      ],
    },
    equipment: {
      kicker: 'Equipment Catalog',
      title: 'Gear & Vehicles',
      description:
        'Explore the vehicles, recon tech, outerwear, and rescue tools built for mountain operations in NOT RECOVERED.',
      searchPlaceholder: 'Search gear or categories...',
      searchLabel: 'Search equipment catalog',
      showing: 'Showing {shown} of {total} items',
      emptyTitle: 'No matching items found',
      emptyDesc: 'Try selecting a different category or clearing your search query.',
      resetFilters: 'Reset filters',
      viewDetails: 'View details',
      photoComingSoon: 'Photo coming soon',
    },
    news: {
      kicker: 'News & Updates',
      title: 'Announcements & Update History',
      readEntry: 'Read entry',
      photoComingSoon: 'Photo coming soon',
    },
    community: {
      kicker: 'Community',
      title: 'Connect With the Rescue Team',
      description:
        'Launch NOT RECOVERED directly on Roblox or join the official Discord server for update logs and community discussions.',
      officialLink: 'Official Link',
      comingSoon: 'Coming Soon',
      noticePrefix: 'Notice:',
      robloxTitle: 'Roblox Experience',
      robloxSubtitle: 'Official Roblox game page',
      robloxDesc:
        'Play NOT RECOVERED directly on Roblox. Launch the experience, invite your squad, and check the game page for updates.',
      robloxButton: 'Play on Roblox',
      discordTitle: 'Discord Community',
      discordSubtitle: 'Official Discord invite',
      discordDesc:
        'Join the official NOT RECOVERED Discord server for update logs, community coordination, and development announcements.',
      discordButton: 'Join Official Discord',
      socialsKicker: 'Official Channels',
      socialsTitle: 'Follow NOT RECOVERED',
      followLabel: 'Follow',
      teamKicker: 'Roblox Profiles',
      teamTitle: 'Leadership & Community',
      founderRole: 'Founder',
      cmRole: 'Community Manager',
      ownerProfileAction: 'View Profile',
    },
    hub: {
      kicker: 'Player Directory',
      title: 'Community Hub',
      description:
        'Discover player-run roleplay, casual, content, and other community groups across NOT RECOVERED. Every listing is reviewed by our team before it goes live.',
      submitButton: 'Submit Your Community',
      searchPlaceholder: 'Search communities or owners...',
      allLanguages: 'All Languages',
      languageFilterLabel: 'Filter by language',
      openingSoonTitle: 'Community Hub Opening Soon',
      openingSoonDesc:
        'The moderated player directory is ready to launch once the project database credentials are added.',
      errorTitle: 'Unable to load communities',
      tryAgain: 'Try Again',
      emptyFilteredTitle: 'No matching communities found',
      emptyFilteredDesc: 'Try selecting a different category, language, or clearing your search query.',
      emptyTitle: 'No approved communities yet',
      emptyDesc:
        'Run a faction or Discord community for NOT RECOVERED? Submit it for review to appear here.',
      clearFilters: 'Clear Filters',
      ownerLabel: 'Discord:',
      discordBtn: 'Discord',
      robloxBtn: 'Roblox',
      websiteBtn: 'Website',
      socialBtn: 'Social',
      ownPrompt: 'Own this community? Request an update',
      allCategory: 'All',
    },
    submitModal: {
      kicker: 'Community Hub',
      title: 'Submit Your Community',
      intro:
        'Fill in the required details below. Only the extra links (Roblox, Website, Social) are optional. Every submission enters Pending Review until approved in the Staff Panel.',
      pendingTitle: 'Pending Review',
      pendingMessage: 'Community submitted and is now pending review by the NOT RECOVERED team.',
      done: 'Done',
      discordLabel: 'Discord Invite Link',
      nameLabel: 'Community / Faction Name',
      namePlaceholder: 'e.g. Alpine Search Unit',
      categoryLabel: 'Category',
      languageLabel: 'Primary Language',
      ownerLabel: 'Owner Full Discord Username',
      ownerHint: 'Must be the exact Discord username (not display name or Roblox name).',
      ownerPlaceholder: 'e.g. @alpine_lead',
      descriptionLabel: 'Short Description',
      descriptionPlaceholder: "Describe your group's focus, operations, or schedule...",
      logoLabel: 'Logo or Banner',
      optionalSection: 'Optional Links',
      robloxLabel: 'Roblox Group / Game Link',
      websiteLabel: 'Website Link',
      socialLabel: 'Social Media Link',
      cancel: 'Cancel',
      submit: 'Submit for Review',
      submitting: 'Submitting...',
    },
    footer: {
      description: 'Official website for NOT RECOVERED, a mountain survival and rescue game on Roblox.',
      rights: 'All rights reserved.',
      tagline: 'Mountain Survival & Rescue on Roblox',
      newYearButton: 'New Year Cinematic',
      socialsLabel: 'Socials & Team',
    },
    newYear: {
      kicker: 'Midnight on the Mountain',
      headline: 'Happy New Year',
      subtext:
        'As midnight arrives across the world, thank you for braving every storm, ridge, and rescue with us.',
      close: 'Close cinematic',
      replayHint: 'Worldwide Midnight Edition',
    },
    common: {
      close: 'Close',
      details: 'Details',
      linkComingSoon: 'Link Coming Soon',
      linkUnavailable: 'The official link for {title} is not available yet.',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      about: 'Acerca de',
      equipment: 'Equipo',
      news: 'Noticias',
      community: 'Comunidad',
      hub: 'Facciones',
      playNow: 'Jugar Ahora',
      openMenu: 'Abrir menú de navegación',
      closeMenu: 'Cerrar menú de navegación',
    },
    hero: {
      subtitle: 'Sitio Oficial · Roblox',
      tagline:
        'Una experiencia de supervivencia y rescate en montaña en Roblox. Atraviesa lluvia intensa, niebla densa y cimas heladas para encontrar a los desaparecidos y evacuarlos a salvo.',
      playNow: 'Jugar Ahora',
      viewScreenshots: 'Ver Capturas',
      featuredGameplay: 'Gameplay Destacado',
      play: 'Reproducir',
      pause: 'Pausar',
      mute: 'Silenciar',
      unmute: 'Activar sonido',
      soundOn: 'Sonido',
      volume: 'Volumen',
      prevVideo: 'Video anterior',
      nextVideo: 'Siguiente video',
      fullscreen: 'Pantalla completa',
      noVideoLabel: 'Video próximamente',
    },
    gallery: {
      kicker: 'Archivo de Campo',
      title: 'Capturas Desde la Montaña',
      description:
        'Explora momentos capturados en el campamento base, patrullas bajo tormenta, reconocimiento aéreo y evacuaciones. Selecciona cualquier imagen para verla en pantalla completa.',
      frame: 'Captura',
      photoComingSoon: 'Foto próximamente',
      showMore: 'Mostrar más capturas',
      showLess: 'Mostrar menos',
      showingCount: 'Mostrando {shown} de {total} capturas',
    },
    about: {
      kicker: 'Sobre el Juego',
      title: 'Supervivencia y Rescate en Montaña',
      description:
        'NOT RECOVERED es una experiencia de supervivencia y rescate en Roblox. Enfrenta clima extremo, recorre bosques cubiertos de niebla y trabaja con tu equipo para rescatar a quienes quedaron atrás.',
      corePillar: 'Pilar Clave',
      pillars: [
        {
          title: 'Supervivencia Salvaje',
          description:
            'Enfrenta tormentas cambiantes, frío extremo y condiciones alpinas duras. Reagrúpate junto al fuego y refugio fuera de la base antes de volver a la oscuridad.',
          captionNote: 'Frío extremo y refugio',
          imageLabel: 'Refugio con fogata fuera de la estación de rescate',
        },
        {
          title: 'Búsqueda y Rescate',
          description:
            'Sigue pistas en los senderos, desciende acantilados con cuerdas, despliega drones con reflector entre la niebla y evacúa pacientes con poca visibilidad.',
          captionNote: 'Reconocimiento aéreo, cuerdas y extracción',
          imageLabel: 'Dron con reflector operando en niebla densa',
        },
        {
          title: 'Entornos de Montaña',
          description:
            'Explora bosques densos, caminos enlodados por tormenta, ríos tranquilos, fauna silvestre y crestas nevadas que cambian con cada clima.',
          captionNote: 'Senderos, ríos y terreno alpino',
          imageLabel: 'Valle de río con neblina y fauna en la orilla',
        },
        {
          title: 'Coordinación en Equipo',
          description:
            'Prepara operaciones desde el hangar, equipa a tu escuadra con vehículos y herramientas especializadas, y coordina extracciones junto al NR-04.',
          captionNote: 'Despliegue y operaciones en hangar',
          imageLabel: 'Escuadra en el hangar junto al helicóptero NR-04',
        },
      ],
    },
    equipment: {
      kicker: 'Catálogo de Equipo',
      title: 'Equipo y Vehículos',
      description:
        'Explora los vehículos, tecnología de reconocimiento, ropa de frío y herramientas de rescate para operaciones en NOT RECOVERED.',
      searchPlaceholder: 'Buscar equipo o categorías...',
      searchLabel: 'Buscar en el catálogo de equipo',
      showing: 'Mostrando {shown} de {total} artículos',
      emptyTitle: 'No se encontraron resultados',
      emptyDesc: 'Prueba con otra categoría o borra el texto de búsqueda.',
      resetFilters: 'Limpiar filtros',
      viewDetails: 'Ver detalles',
      photoComingSoon: 'Foto próximamente',
    },
    news: {
      kicker: 'Noticias y Novedades',
      title: 'Anuncios e Historial de Actualizaciones',
      readEntry: 'Leer entrada',
      photoComingSoon: 'Foto próximamente',
    },
    community: {
      kicker: 'Comunidad',
      title: 'Conecta Con el Equipo de Rescate',
      description:
        'Entra a NOT RECOVERED directamente en Roblox o únete al servidor oficial de Discord para ver registros de cambios y charlar con la comunidad.',
      officialLink: 'Enlace Oficial',
      comingSoon: 'Próximamente',
      noticePrefix: 'Aviso:',
      robloxTitle: 'Experiencia en Roblox',
      robloxSubtitle: 'Página oficial del juego en Roblox',
      robloxDesc:
        'Juega NOT RECOVERED directamente en Roblox. Invita a tu escuadra y revisa la página del juego para ver novedades.',
      robloxButton: 'Jugar en Roblox',
      discordTitle: 'Comunidad en Discord',
      discordSubtitle: 'Invitación oficial de Discord',
      discordDesc:
        'Únete al servidor oficial de NOT RECOVERED en Discord para notas de actualización, coordinación y anuncios de desarrollo.',
      discordButton: 'Unirme al Discord Oficial',
      socialsKicker: 'Canales Oficiales',
      socialsTitle: 'Sigue a NOT RECOVERED',
      followLabel: 'Seguir',
      teamKicker: 'Perfiles de Roblox',
      teamTitle: 'Fundador y Comunidad',
      founderRole: 'Fundador',
      cmRole: 'Community Manager',
      ownerProfileAction: 'Ver Perfil',
    },
    hub: {
      kicker: 'Directorio de Jugadores',
      title: 'Community Hub',
      description:
        'Descubre facciones de roleplay, casual, contenido y otros grupos creados por jugadores de NOT RECOVERED. Cada envío se revisa antes de publicarse.',
      submitButton: 'Enviar tu Facción',
      searchPlaceholder: 'Buscar facciones o dueños...',
      allLanguages: 'Todos los idiomas',
      languageFilterLabel: 'Filtrar por idioma',
      openingSoonTitle: 'Community Hub Próximamente',
      openingSoonDesc:
        'El directorio moderado estará listo cuando se configuren las credenciales de la base de datos.',
      errorTitle: 'No se pudieron cargar las facciones',
      tryAgain: 'Reintentar',
      emptyFilteredTitle: 'No se encontraron facciones',
      emptyFilteredDesc: 'Prueba otra categoría, otro idioma o limpia la búsqueda.',
      emptyTitle: 'Aún no hay facciones aprobadas',
      emptyDesc:
        '¿Tienes una facción o comunidad de Discord de NOT RECOVERED? Envíala a revisión para aparecer aquí.',
      clearFilters: 'Limpiar Filtros',
      ownerLabel: 'Discord:',
      discordBtn: 'Discord',
      robloxBtn: 'Roblox',
      websiteBtn: 'Sitio Web',
      socialBtn: 'Red Social',
      ownPrompt: '¿Es tu comunidad? Solicitar actualización',
      allCategory: 'All',
    },
    submitModal: {
      kicker: 'Community Hub',
      title: 'Enviar tu Facción',
      intro:
        'Completa todos los datos obligatorios. Solo los enlaces adicionales (Roblox, Sitio Web, Red Social) son opcionales. Todo envío queda en revisión en el Panel de Staff.',
      pendingTitle: 'En Revisión',
      pendingMessage: 'Tu facción fue enviada y quedó pendiente de aprobación por el equipo de NOT RECOVERED.',
      done: 'Listo',
      discordLabel: 'Enlace de Invitación de Discord',
      nameLabel: 'Nombre de la Comunidad / Facción',
      namePlaceholder: 'ej. Unidad de Rescate Alpino',
      categoryLabel: 'Categoría',
      languageLabel: 'Idioma Principal',
      ownerLabel: 'Username Completo de Discord del Dueño',
      ownerHint: 'Solo el username exacto de Discord (no display name ni nombre de Roblox).',
      ownerPlaceholder: 'ej. @usuario_discord',
      descriptionLabel: 'Descripción Corta',
      descriptionPlaceholder: 'Describe el enfoque, horarios o actividades de tu facción...',
      logoLabel: 'Logo o Banner',
      optionalSection: 'Enlaces Opcionales',
      robloxLabel: 'Enlace de Grupo / Juego de Roblox',
      websiteLabel: 'Sitio Web',
      socialLabel: 'Red Social',
      cancel: 'Cancelar',
      submit: 'Enviar a Revisión',
      submitting: 'Enviando...',
    },
    footer: {
      description: 'Sitio web oficial de NOT RECOVERED, un juego de supervivencia y rescate en Roblox.',
      rights: 'Todos los derechos reservados.',
      tagline: 'Supervivencia y Rescate en Montaña en Roblox',
      newYearButton: 'Cinemática de Año Nuevo',
      socialsLabel: 'Redes y Equipo',
    },
    newYear: {
      kicker: 'Medianoche en la Montaña',
      headline: '¡Feliz Año Nuevo!',
      subtext:
        'Cuando dan las 12 de la noche en todo el mundo, gracias por enfrentar cada tormenta, cima y rescate junto a nosotros.',
      close: 'Cerrar cinemática',
      replayHint: 'Edición Medianoche Global',
    },
    common: {
      close: 'Cerrar',
      details: 'Detalles',
      linkComingSoon: 'Enlace Próximamente',
      linkUnavailable: 'El enlace oficial de {title} aún no está disponible.',
    },
  },
  ...EUROPEAN_TRANSLATIONS,
  ...ASIAN_TRANSLATIONS,
} as const;

export type TranslationPack = (typeof TRANSLATIONS)[SiteLocale];

export function formatText(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template
  );
}
