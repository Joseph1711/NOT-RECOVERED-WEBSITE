import { supabase } from './supabase';
import {
  getDefaultEditableContent,
  mergeEditableContent,
  type EditableContentState,
} from '../utils/contentStore';
import { prepareContentForCloudSave } from '../utils/siteSync';

export interface LiveSiteContentResult {
  content: EditableContentState;
  updatedAt: string | null;
  hasRemoteRow: boolean;
}

export interface SaveSiteContentResult {
  ok: boolean;
  updatedAt?: string;
  skippedLocalVideoCount?: number;
  needsPassphrase?: boolean;
  error?: string;
}

function getClient() {
  if (!supabase) {
    throw new Error('Live sync requires Supabase credentials.');
  }
  return supabase;
}

function formatSiteContentError(message: string): { text: string; needsPassphrase?: boolean } {
  const lower = message.toLowerCase();
  if (lower.includes('invalid staff passphrase')) {
    return {
      text: 'Contraseña de staff incorrecta en la base de datos. Verifica la que configuraste en supabase/schema.sql.',
      needsPassphrase: true,
    };
  }
  if (lower.includes('could not find the function') || lower.includes('404')) {
    return {
      text: 'Las funciones de sincronización aún no están instaladas en Supabase. Ejecuta el supabase/schema.sql actualizado en SQL Editor.',
    };
  }
  if (lower.includes('permission denied') || lower.includes('42501')) {
    return {
      text: 'Permisos de Supabase pendientes (42501). Ejecuta el supabase/schema.sql actualizado en SQL Editor.',
    };
  }
  if (lower.includes('too large')) {
    return {
      text: 'El contenido total es demasiado grande (máximo 12 MB). Quita alguna imagen pesada o usa enlaces https://.',
    };
  }
  return {
    text: 'No se pudo publicar en Supabase ahora mismo. Revisa tu conexión e inténtalo de nuevo.',
  };
}

export async function fetchLiveSiteContent(): Promise<LiveSiteContentResult> {
  const client = getClient();
  const defaults = getDefaultEditableContent();

  const { data, error } = await client
    .from('site_content')
    .select('payload, updated_at')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(formatSiteContentError(error.message).text);
  }

  if (!data || !data.payload || typeof data.payload !== 'object') {
    return {
      content: defaults,
      updatedAt: null,
      hasRemoteRow: false,
    };
  }

  const merged = mergeEditableContent(defaults, data.payload as Partial<EditableContentState>);
  return {
    content: merged,
    updatedAt: typeof data.updated_at === 'string' ? data.updated_at : null,
    hasRemoteRow: true,
  };
}

export async function saveLiveSiteContent(
  passphrase: string,
  next: EditableContentState
): Promise<SaveSiteContentResult> {
  const trimmedPass = passphrase.trim();
  if (!trimmedPass) {
    return {
      ok: false,
      needsPassphrase: true,
      error: 'Ingresa tu contraseña de staff para publicar los cambios a todos los visitantes.',
    };
  }

  const client = getClient();
  const { cloudContent, skippedLocalVideoCount } = prepareContentForCloudSave(next);

  const { data, error } = await client.rpc('staff_save_site_content', {
    p_passphrase: trimmedPass,
    p_payload: cloudContent,
  });

  if (error) {
    const formatted = formatSiteContentError(error.message);
    return {
      ok: false,
      needsPassphrase: formatted.needsPassphrase,
      error: formatted.text,
    };
  }

  return {
    ok: true,
    updatedAt: typeof data === 'string' ? data : new Date().toISOString(),
    skippedLocalVideoCount,
  };
}

export async function resetLiveSiteContent(passphrase: string): Promise<SaveSiteContentResult> {
  const trimmedPass = passphrase.trim();
  if (!trimmedPass) {
    return {
      ok: false,
      needsPassphrase: true,
      error: 'Ingresa tu contraseña de staff para restablecer el sitio en todos los dispositivos.',
    };
  }

  const client = getClient();
  const { error } = await client.rpc('staff_reset_site_content', {
    p_passphrase: trimmedPass,
  });

  if (error) {
    const formatted = formatSiteContentError(error.message);
    return {
      ok: false,
      needsPassphrase: formatted.needsPassphrase,
      error: formatted.text,
    };
  }

  return {
    ok: true,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Subscribes to real-time changes on public.site_content (row id = 1).
 * Because full image-bearing payloads can exceed Realtime WAL message caps,
 * events act as instant invalidation signals and trigger a fresh HTTPS read.
 */
export function subscribeToSiteContent(onRemoteChange: () => void): () => void {
  if (!supabase) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel('nr-live-site-content')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'site_content',
        filter: 'id=eq.1',
      },
      () => {
        onRemoteChange();
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        onRemoteChange();
      }
    });

  return () => {
    void client.removeChannel(channel);
  };
}

/**
 * Subscribes to real-time changes on public.communities so newly approved,
 * edited, or deleted factions appear immediately on every open device.
 */
export function subscribeToCommunities(onRemoteChange: () => void): () => void {
  if (!supabase) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel('nr-live-communities')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'communities',
      },
      () => {
        onRemoteChange();
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        onRemoteChange();
      }
    });

  return () => {
    void client.removeChannel(channel);
  };
}
