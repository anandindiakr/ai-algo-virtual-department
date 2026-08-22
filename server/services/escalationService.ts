import { v4 as uuidv4 } from 'uuid';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { sendEscalationAlert } from './notificationService';

// ---------------------------------------------------------------------------
// Human handoff queue: when any department agent decides a human needs to
// follow up (frustrated caller, urgent request, "talk to a person"), an
// escalation record is created, alerted via email, and visible to the team.
// ---------------------------------------------------------------------------

export interface Escalation {
  id: string;
  fromName?: string;
  department?: string;
  reason?: string;
  contact?: string;
  sessionId?: string;
  status: 'open' | 'resolved';
  createdAt: Date;
  resolvedAt?: Date;
}

let inMemory: Escalation[] = [];

export async function createEscalation(data: {
  fromName?: string;
  department?: string;
  reason?: string;
  contact?: string;
  sessionId?: string;
}): Promise<Escalation> {
  const escalation: Escalation = {
    id: uuidv4(),
    fromName: data.fromName,
    department: data.department,
    reason: data.reason,
    contact: data.contact,
    sessionId: data.sessionId,
    status: 'open',
    createdAt: new Date(),
  };
  inMemory.unshift(escalation);

  if (isSupabaseConfigured()) {
    try {
      const { error } = await getSupabaseClient().from('escalations').insert({
        id: escalation.id,
        from_name: escalation.fromName || null,
        department: escalation.department || null,
        reason: escalation.reason || null,
        contact: escalation.contact || null,
        session_id: escalation.sessionId || null,
        status: escalation.status,
      });
      if (error) throw new Error(error.message);
    } catch (err) {
      console.warn(`⚠️  Supabase escalation save failed (kept in memory): ${err instanceof Error ? err.message : err}`);
    }
  }

  void sendEscalationAlert(escalation);
  return escalation;
}

export async function listEscalations(status?: string): Promise<Escalation[]> {
  if (isSupabaseConfigured()) {
    try {
      let query = getSupabaseClient().from('escalations').select('*').order('created_at', { ascending: false });
      if (status) query = query.eq('status', status);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data || []).map((row: any) => ({
        id: row.id,
        fromName: row.from_name || undefined,
        department: row.department || undefined,
        reason: row.reason || undefined,
        contact: row.contact || undefined,
        sessionId: row.session_id || undefined,
        status: row.status || 'open',
        createdAt: new Date(row.created_at || Date.now()),
        resolvedAt: row.resolved_at ? new Date(row.resolved_at) : undefined,
      }));
    } catch (err) {
      console.warn(`⚠️  Supabase escalations load failed: ${err instanceof Error ? err.message : err}`);
    }
  }
  let list = [...inMemory];
  if (status) list = list.filter((e) => e.status === status);
  return list;
}

export async function resolveEscalation(id: string): Promise<Escalation | null> {
  const inMemoryOne = inMemory.find((e) => e.id === id);
  if (inMemoryOne) {
    inMemoryOne.status = 'resolved';
    inMemoryOne.resolvedAt = new Date();
  }
  if (isSupabaseConfigured()) {
    await getSupabaseClient()
      .from('escalations')
      .update({ status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', id)
      .then(
        ({ error }) => { if (error) console.error(`⚠️  Supabase escalation resolve failed: ${error.message}`); },
        (err) => console.error(`⚠️  Supabase escalation resolve error: ${err instanceof Error ? err.message : err}`)
      );
  }
  return inMemoryOne || null;
}
