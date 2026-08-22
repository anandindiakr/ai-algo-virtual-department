import { getSupabaseClient, isSupabaseConfigured } from './supabase';

// ---------------------------------------------------------------------------
// Audit trail: every meaningful action (logins, uploads, prompt edits,
// escalations) is recorded with actor + timestamp so the org can see who did
// what, when. Persists to Supabase when configured.
// ---------------------------------------------------------------------------

export interface AuditRecord {
  id: string;
  actor: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: any;
  createdAt: Date;
}

let inMemory: AuditRecord[] = [];

export async function logAudit(event: {
  actor: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: any;
}): Promise<void> {
  const record: AuditRecord = {
    id: crypto.randomUUID(),
    actor: event.actor || 'system',
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId,
    details: event.details || {},
    createdAt: new Date(),
  };
  inMemory.unshift(record);
  if (inMemory.length > 500) inMemory = inMemory.slice(0, 500);

  if (isSupabaseConfigured()) {
    await getSupabaseClient()
      .from('audit_log')
      .insert({
        actor: record.actor,
        action: record.action,
        entity_type: record.entityType,
        entity_id: record.entityId || null,
        details: record.details,
      })
      .then(
        ({ error }) => { if (error) console.error(`⚠️  Audit log save failed: ${error.message}`); },
        (err) => console.error(`⚠️  Audit log save error: ${err instanceof Error ? err.message : err}`)
      );
  }
}

export async function listAuditLogs(limit = 100, action?: string): Promise<AuditRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      let query = getSupabaseClient().from('audit_log').select('*').order('created_at', { ascending: false }).limit(limit);
      if (action) query = query.eq('action', action);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data || []).map((row: any) => ({
        id: row.id,
        actor: row.actor,
        action: row.action,
        entityType: row.entity_type,
        entityId: row.entity_id || undefined,
        details: row.details || {},
        createdAt: new Date(row.created_at || Date.now()),
      }));
    } catch (err) {
      console.warn(`⚠️  Supabase audit load failed: ${err instanceof Error ? err.message : err}`);
    }
  }
  let list = [...inMemory];
  if (action) list = list.filter((r) => r.action === action);
  return list.slice(0, limit);
}
