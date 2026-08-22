import { WebSocketServer, WebSocket } from 'ws';
import { DatabaseService, CallLog } from './database';

export interface ActiveCall {
  callSid: string;
  from: string;
  to: string;
  department: string;
  status: string;
  startTime: Date;
  language: string;
  transcript: Array<{ speaker: string; text: string; timestamp: Date }>;
}

export class CallMonitorService {
  private wss: WebSocketServer;
  private dbService: DatabaseService;
  private activeCalls: Map<string, ActiveCall>;

  constructor(wss: WebSocketServer, dbService: DatabaseService) {
    this.wss = wss;
    this.dbService = dbService;
    this.activeCalls = new Map();
  }

  addActiveCall(call: ActiveCall): void {
    this.activeCalls.set(call.callSid, call);
    this.broadcastUpdate();
  }

  updateCall(callSid: string, updates: Partial<ActiveCall>): void {
    const call = this.activeCalls.get(callSid);
    if (call) {
      Object.assign(call, updates);
      this.broadcastUpdate();
    }
  }

  updateCallDepartment(callSid: string, department: string): void {
    const call = this.activeCalls.get(callSid);
    if (call) {
      call.department = department;
      this.broadcastUpdate();
    }
  }

  addTranscriptSegment(callSid: string, speaker: string, text: string): void {
    const call = this.activeCalls.get(callSid);
    if (call) {
      call.transcript.push({
        speaker,
        text,
        timestamp: new Date(),
      });
      this.broadcastUpdate();
    }
  }

  removeActiveCall(callSid: string): void {
    this.activeCalls.delete(callSid);
    this.broadcastUpdate();
  }

  getActiveCalls(): ActiveCall[] {
    return Array.from(this.activeCalls.values());
  }

  getStats(): any {
    const calls = this.getActiveCalls();
    return {
      activeCalls: calls.length,
      byDepartment: {
        sales: calls.filter(c => c.department === 'sales').length,
        support: calls.filter(c => c.department === 'support').length,
        finance: calls.filter(c => c.department === 'finance').length,
        hr: calls.filter(c => c.department === 'hr').length,
        reception: calls.filter(c => c.department === 'reception').length,
      },
      byLanguage: {
        en: calls.filter(c => c.language === 'en').length,
        zh: calls.filter(c => c.language === 'zh').length,
        ta: calls.filter(c => c.language === 'ta').length,
        hi: calls.filter(c => c.language === 'hi').length,
        id: calls.filter(c => c.language === 'id').length,
        ms: calls.filter(c => c.language === 'ms').length,
      },
    };
  }

  private broadcastUpdate(): void {
    const message = JSON.stringify({
      type: 'update',
      data: {
        activeCalls: this.getActiveCalls(),
        stats: this.getStats(),
      },
    });

    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Persist call to database. Never throws: a storage failure (e.g. Supabase
  // unreachable) must not interrupt call cleanup or the Twilio status flow.
  async persistCall(callSid: string): Promise<void> {
    const call = this.activeCalls.get(callSid);
    if (call) {
      try {
        await this.dbService.createCallLog({
          callSid: call.callSid,
          from: call.from,
          to: call.to,
          department: call.department,
          status: call.status as any,
          startTime: call.startTime,
          transcript: call.transcript,
          language: call.language,
        });
      } catch (error) {
        console.error('⚠️  Failed to persist call log:', error instanceof Error ? error.message : error);
      }
    }
  }
}

// Singleton instance - created once with the shared WebSocketServer and the
// shared DatabaseService so voice, SMS, dashboard and agents all observe the
// same live state.
let callMonitorService: CallMonitorService | null = null;

export function getCallMonitorService(wss?: WebSocketServer, dbService?: DatabaseService): CallMonitorService {
  if (!callMonitorService) {
    callMonitorService = new CallMonitorService(
      wss || new WebSocketServer({ noServer: true }),
      dbService || new DatabaseService()
    );
  }
  return callMonitorService;
}
