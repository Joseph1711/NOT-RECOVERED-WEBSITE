import { supabase } from './supabase';
import { normalizeMediaExtension } from '../utils/siteSync';

export interface UploadedMediaResult {
  publicUrl: string;
  objectPath: string;
}

export class MediaUploadError extends Error {
  needsPassphrase?: boolean;
  storageMissing?: boolean;

  constructor(message: string, options?: { needsPassphrase?: boolean; storageMissing?: boolean }) {
    super(message);
    this.name = 'MediaUploadError';
    this.needsPassphrase = options?.needsPassphrase;
    this.storageMissing = options?.storageMissing;
  }
}

function formatUploadError(message: string): MediaUploadError {
  const lower = message.toLowerCase();
  if (lower.includes('invalid staff passphrase')) {
    return new MediaUploadError(
      'Contraseña de staff incorrecta en la base de datos. Verifica la que configuraste en supabase/schema.sql.',
      { needsPassphrase: true }
    );
  }
  if (
    lower.includes('could not find the function') ||
    lower.includes('bucket not found') ||
    lower.includes('staff_create_media_upload_ticket') ||
    lower.includes('upload_tickets')
  ) {
    return new MediaUploadError(
      'El almacenamiento en la nube aún no está activado. Ejecuta el nuevo SQL de supabase/schema.sql en Supabase → SQL Editor.',
      { storageMissing: true }
    );
  }
  if (lower.includes('row-level security') || lower.includes('permission denied') || lower.includes('42501')) {
    return new MediaUploadError(
      'Permiso de subida rechazado. Ejecuta el nuevo SQL de supabase/schema.sql en Supabase → SQL Editor.',
      { storageMissing: true }
    );
  }
  if (lower.includes('exceeded the maximum allowed size') || lower.includes('payload too large') || lower.includes('413')) {
    return new MediaUploadError(
      'El archivo supera el límite de tamaño de tu plan de Supabase Storage (50 MB en plan gratuito). Comprímelo e inténtalo de nuevo.'
    );
  }
  return new MediaUploadError('No se pudo subir el archivo a Supabase Storage. Revisa tu conexión e inténtalo de nuevo.');
}

/**
 * Uploads a video or image Blob/File straight to the public Supabase Storage
 * bucket (`site-media`) using a single-use, bcrypt-verified upload ticket so
 * every visitor on every device can stream it immediately.
 */
export async function uploadSiteMedia(input: {
  file: Blob;
  fileName: string;
  kind: 'video' | 'image';
  contentType: string;
  passphrase: string;
}): Promise<UploadedMediaResult> {
  if (!supabase) {
    throw new MediaUploadError('Supabase no está conectado todavía.');
  }

  const trimmedPass = input.passphrase.trim();
  if (!trimmedPass) {
    throw new MediaUploadError(
      'Confirma tu contraseña de staff para subir este archivo a la nube y que todos lo vean.',
      { needsPassphrase: true }
    );
  }

  const ext = normalizeMediaExtension(input.fileName, input.kind);

  // 1. Mint a short-lived single-use ticket verified on the database server
  const { data: ticketPath, error: ticketError } = await supabase.rpc(
    'staff_create_media_upload_ticket',
    {
      p_passphrase: trimmedPass,
      p_kind: input.kind,
      p_ext: ext,
    }
  );

  if (ticketError || typeof ticketPath !== 'string' || !ticketPath) {
    throw formatUploadError(ticketError?.message ?? 'Could not create upload ticket.');
  }

  // 2. Upload binary directly to Supabase Storage public bucket
  const { error: uploadError } = await supabase.storage
    .from('site-media')
    .upload(ticketPath, input.file, {
      contentType: input.contentType || (input.kind === 'video' ? 'video/mp4' : 'image/webp'),
      upsert: false,
      cacheControl: '31536000',
    });

  // 3. Consume the ticket immediately (single-use hygiene)
  void supabase.rpc('staff_consume_media_upload_ticket', {
    p_passphrase: trimmedPass,
    p_object_path: ticketPath,
  });

  if (uploadError) {
    throw formatUploadError(uploadError.message);
  }

  const { data: publicUrlData } = supabase.storage.from('site-media').getPublicUrl(ticketPath);
  if (!publicUrlData?.publicUrl) {
    throw new MediaUploadError('No se pudo obtener el enlace público del archivo subido.');
  }

  return {
    publicUrl: publicUrlData.publicUrl,
    objectPath: ticketPath,
  };
}

export async function deleteSiteMedia(passphrase: string, objectPath: string): Promise<void> {
  if (!supabase || !passphrase.trim() || !objectPath) return;
  try {
    await supabase.rpc('staff_delete_site_media', {
      p_passphrase: passphrase.trim(),
      p_object_path: objectPath,
    });
  } catch {
    // Best-effort cleanup
  }
}

export interface DatabaseCleanupReport {
  deletedExpiredTickets: number;
  deletedOrphanFiles: number;
  freedBytes: number;
  databaseBytes: number;
  storageBytes: number;
  storageFileCount: number;
  siteContentExists: boolean;
}

/**
 * Safely prunes ONLY expired temporary tickets and unreferenced orphan files
 * older than 1 hour in `site-media` via the official Storage API.
 * Never deletes active site content, factions, photos, or videos.
 */
export async function runSafeDatabaseCleanup(passphrase: string): Promise<DatabaseCleanupReport> {
  if (!supabase) {
    throw new MediaUploadError('Supabase no está conectado todavía.');
  }

  const trimmedPass = passphrase.trim();
  if (!trimmedPass) {
    throw new MediaUploadError(
      'Confirma tu contraseña de staff para ejecutar la limpieza segura.',
      { needsPassphrase: true }
    );
  }

  const { data, error } = await supabase.rpc('staff_cleanup_unused_cache', {
    p_passphrase: trimmedPass,
  });

  if (error || !data || typeof data !== 'object') {
    const lower = (error?.message ?? '').toLowerCase();
    if (lower.includes('could not find the function') || lower.includes('staff_cleanup_unused_cache')) {
      throw new MediaUploadError(
        'Primero ejecuta el SQL actualizado de supabase/schema.sql en Supabase → SQL Editor para activar la limpieza segura.'
      );
    }
    throw formatUploadError(error?.message ?? 'No se pudo ejecutar la limpieza.');
  }

  const payload = data as {
    deleted_expired_tickets?: number;
    orphan_paths?: unknown;
    orphan_bytes?: number;
    database_bytes?: number;
    storage_bytes?: number;
    storage_file_count?: number;
    site_content_exists?: boolean;
  };

  const orphanPaths = Array.isArray(payload.orphan_paths)
    ? payload.orphan_paths.filter((entry): entry is string => typeof entry === 'string' && entry.length > 0)
    : [];

  let deletedOrphanFiles = 0;
  if (orphanPaths.length > 0) {
    for (let i = 0; i < orphanPaths.length; i += 50) {
      const batch = orphanPaths.slice(i, i + 50);
      const { data: removed, error: removeError } = await supabase.storage
        .from('site-media')
        .remove(batch);
      if (!removeError && Array.isArray(removed)) {
        deletedOrphanFiles += removed.length;
      }
    }
    void supabase.rpc('staff_consume_delete_tickets', {
      p_passphrase: trimmedPass,
      p_object_paths: orphanPaths,
    });
  }

  return {
    deletedExpiredTickets: Number(payload.deleted_expired_tickets ?? 0),
    deletedOrphanFiles,
    freedBytes: deletedOrphanFiles > 0 ? Number(payload.orphan_bytes ?? 0) : 0,
    databaseBytes: Number(payload.database_bytes ?? 0),
    storageBytes: Number(payload.storage_bytes ?? 0),
    storageFileCount: Number(payload.storage_file_count ?? 0),
    siteContentExists: Boolean(payload.site_content_exists),
  };
}

