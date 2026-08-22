import { v4 as uuidv4 } from 'uuid';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { sendMeetingConfirmation } from './notificationService';

// ---------------------------------------------------------------------------
// Meetings / appointments. Persists to Supabase when configured (falls back
// to in-memory), and sends a confirmation email to the attendee.
// ---------------------------------------------------------------------------

export interface Meeting {
  id: string;
  title: string;
  meetingType: string;
  attendeeName?: string;
  attendeeEmail?: string;
  scheduledAt?: Date;
  durationMinutes: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  createdBy?: string;
  createdAt: Date;
}

export class MeetingService {
  private meetings: Map<string, Meeting> = new Map();
  private ready: Promise<void> | null = null;

  constructor() {
    this.ready = isSupabaseConfigured() ? this.loadFromSupabase() : Promise.resolve();
  }

  async ensureReady(): Promise<void> {
    if (this.ready) await this.ready;
  }

  private async loadFromSupabase(): Promise<void> {
    try {
      const { data: rows, error } = await getSupabaseClient()
        .from('meetings')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      for (const row of rows || []) {
        this.meetings.set(row.id, rowToMeeting(row));
      }
      console.log(`🗄️  Loaded ${rows?.length || 0} meeting(s) from Supabase`);
    } catch (err) {
      console.warn(`⚠️  Supabase meetings load skipped: ${err instanceof Error ? err.message : err}`);
    }
  }

  async createMeeting(data: {
    title?: string;
    meetingType?: string;
    attendeeName?: string;
    attendeeEmail?: string;
    scheduledAt?: string;
    durationMinutes?: number;
    notes?: string;
    createdBy?: string;
  }): Promise<Meeting> {
    await this.ensureReady();
    const meeting: Meeting = {
      id: uuidv4(),
      title: data.title || 'Meeting',
      meetingType: data.meetingType || 'meeting',
      attendeeName: data.attendeeName,
      attendeeEmail: data.attendeeEmail,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
      durationMinutes: data.durationMinutes || 30,
      status: 'scheduled',
      notes: data.notes,
      createdBy: data.createdBy,
      createdAt: new Date(),
    };
    this.meetings.set(meeting.id, meeting);

    if (isSupabaseConfigured()) {
      try {
        const { error } = await getSupabaseClient().from('meetings').insert({
          id: meeting.id,
          title: meeting.title,
          meeting_type: meeting.meetingType,
          attendee_name: meeting.attendeeName || null,
          attendee_email: meeting.attendeeEmail || null,
          scheduled_at: meeting.scheduledAt ? meeting.scheduledAt.toISOString() : null,
          duration_minutes: meeting.durationMinutes,
          status: meeting.status,
          notes: meeting.notes || null,
          created_by: meeting.createdBy || null,
        });
        if (error) throw new Error(error.message);
      } catch (err) {
        console.warn(`⚠️  Supabase meeting save failed (kept in memory): ${err instanceof Error ? err.message : err}`);
      }
    }

    // Confirmation email to the attendee (best effort).
    void sendMeetingConfirmation(meeting);

    return meeting;
  }

  async listMeetings(status?: string): Promise<Meeting[]> {
    await this.ensureReady();
    let list = Array.from(this.meetings.values()).sort((a, b) => {
      const at = a.scheduledAt?.getTime() || a.createdAt.getTime();
      const bt = b.scheduledAt?.getTime() || b.createdAt.getTime();
      return bt - at;
    });
    if (status) list = list.filter((m) => m.status === status);
    return list;
  }

  async getMeeting(id: string): Promise<Meeting | null> {
    await this.ensureReady();
    return this.meetings.get(id) || null;
  }

  async updateMeetingStatus(id: string, status: Meeting['status']): Promise<Meeting | null> {
    await this.ensureReady();
    const meeting = this.meetings.get(id);
    if (!meeting) return null;
    meeting.status = status;
    this.meetings.set(id, meeting);
    if (isSupabaseConfigured()) {
      await getSupabaseClient()
        .from('meetings')
        .update({ status })
        .eq('id', id)
        .then(
          ({ error }) => { if (error) console.error(`⚠️  Supabase meeting update failed: ${error.message}`); },
          (err) => console.error(`⚠️  Supabase meeting update error: ${err instanceof Error ? err.message : err}`)
        );
    }
    return meeting;
  }

  async deleteMeeting(id: string): Promise<boolean> {
    await this.ensureReady();
    if (isSupabaseConfigured()) {
      await getSupabaseClient()
        .from('meetings')
        .delete()
        .eq('id', id)
        .then(
          ({ error }) => { if (error) console.error(`⚠️  Supabase meeting delete failed: ${error.message}`); },
          (err) => console.error(`⚠️  Supabase meeting delete error: ${err instanceof Error ? err.message : err}`)
        );
    }
    return this.meetings.delete(id);
  }
}

function rowToMeeting(row: any): Meeting {
  return {
    id: row.id,
    title: row.title || 'Meeting',
    meetingType: row.meeting_type || 'meeting',
    attendeeName: row.attendee_name || undefined,
    attendeeEmail: row.attendee_email || undefined,
    scheduledAt: row.scheduled_at ? new Date(row.scheduled_at) : undefined,
    durationMinutes: row.duration_minutes || 30,
    status: row.status || 'scheduled',
    notes: row.notes || undefined,
    createdBy: row.created_by || undefined,
    createdAt: new Date(row.created_at || Date.now()),
  };
}

let meetingService: MeetingService | null = null;

export function getMeetingService(): MeetingService {
  if (!meetingService) meetingService = new MeetingService();
  return meetingService;
}
