import fs from 'fs';
import path from 'path';
import { getAgentManager, Department } from '../agents/AgentManager';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

// ---------------------------------------------------------------------------
// Custom agent prompts, persisted server-side.
//
// Saved prompts apply to the LIVE agents immediately (via AgentManager).
// Durable storage order:
//   1. Supabase `prompts` table when SUPABASE_URL + key are configured
//   2. data/prompts.json on writable filesystems (local dev)
//   3. in-memory only (read-only/serverless filesystems without Supabase)
// ---------------------------------------------------------------------------

export interface PromptDefaults {
  department: string;
  name: string;
  greeting: string;
  tools: string[];
}

const DEFAULT_PROMPTS: Record<string, PromptDefaults> = {
  finance: {
    department: 'finance',
    name: 'Finance & Accounts AI Agent',
    greeting: 'You are speaking with the Finance & Accounts desk of AI Algo. How can I help you today?',
    tools: ['create_invoice', 'update_invoice', 'list_outstanding_invoices', 'record_payment', 'create_bill', 'record_expense', 'list_bank_transactions', 'reconcile_transaction', 'generate_gst_report', 'send_payment_reminder', 'create_escalation_task'],
  },
  hr: {
    department: 'hr',
    name: 'HR Manager AI Agent',
    greeting: 'You are speaking with the HR desk of AI Algo. This channel is confidential within HR. How can I help you today?',
    tools: ['get_leave_balance', 'apply_leave', 'get_payslip', 'get_hr_policy', 'schedule_interview', 'capture_candidate_info', 'create_hr_ticket', 'verify_identity', 'get_job_description', 'submit_reimbursement'],
  },
  reception: {
    department: 'reception',
    name: 'Receptionist AI Agent',
    greeting: 'Thank you for calling AI Algo. How can I help you today? You can say Sales, Support, Finance, or HR.',
    tools: ['get_company_info', 'get_product_info', 'route_to_department', 'transfer_call', 'take_message', 'get_department_contact', 'classify_intent', 'create_reception_log'],
  },
  sales: {
    department: 'sales',
    name: 'Sales & Customer Care AI Agent',
    greeting: 'Welcome to AI Algo Sales & Customer Care. How can I assist you today?',
    tools: ['create_lead', 'update_lead', 'qualify_lead', 'book_meeting', 'create_support_ticket', 'update_ticket_status', 'get_pricing', 'escalate_critical', 'get_product_features', 'log_call'],
  },
};

interface CustomPrompt {
  systemPrompt?: string;
  greeting?: string;
  updatedAt: string;
}

const PROMPT_FILE = path.join(process.cwd(), 'data', 'prompts.json');

export class PromptService {
  private custom: Map<string, CustomPrompt> = new Map();
  private ready: Promise<void> | null = null;

  constructor() {
    this.load();
    // Kick off the storage load immediately and remember the promise so
    // callers can wait for it (avoids serving defaults while Supabase rows
    // are still being fetched on the first request).
    this.ready = (isSupabaseConfigured() ? this.loadFromSupabase() : Promise.resolve())
      .catch((err) => {
        console.warn(`⚠️  Supabase prompts load failed: ${err instanceof Error ? err.message : err}`);
      })
      .finally(() => this.applyToAgents());
  }

  /** Resolves once custom prompts have been loaded from storage. */
  async ensureReady(): Promise<void> {
    if (this.ready) await this.ready;
  }

  private applyToAgents(): void {
    for (const [dept, prompt] of this.custom.entries()) {
      if (prompt.systemPrompt) {
        getAgentManager().setSystemPrompt(dept as Department, prompt.systemPrompt);
      }
    }
  }

  /** All departments with defaults + any custom overrides applied. */
  getAll(): Array<PromptDefaults & { systemPrompt: string; isCustom: boolean }> {
    return Object.keys(DEFAULT_PROMPTS).map((dept) => {
      const defaults = DEFAULT_PROMPTS[dept];
      const custom = this.custom.get(dept);
      return {
        ...defaults,
        systemPrompt: custom?.systemPrompt || getAgentManager().getDefaultSystemPrompt(dept as Department) || '',
        greeting: custom?.greeting || defaults.greeting,
        isCustom: Boolean(custom),
      };
    });
  }

  getDepartment(dept: string): (PromptDefaults & { systemPrompt: string; isCustom: boolean }) | null {
    const found = this.getAll().find((p) => p.department === dept);
    return found || null;
  }

  save(dept: string, data: { systemPrompt?: string; greeting?: string }): void {
    if (!DEFAULT_PROMPTS[dept]) return;
    const existing: CustomPrompt = this.custom.get(dept) || { updatedAt: '' };
    const next: CustomPrompt = {
      systemPrompt: typeof data.systemPrompt === 'string' && data.systemPrompt.trim() ? data.systemPrompt : existing.systemPrompt,
      greeting: typeof data.greeting === 'string' && data.greeting.trim() ? data.greeting : existing.greeting,
      updatedAt: new Date().toISOString(),
    };
    if (!next.systemPrompt && !next.greeting) {
      this.custom.delete(dept);
    } else {
      this.custom.set(dept, next);
    }
    // Apply live to the running agents.
    getAgentManager().setSystemPrompt(dept as Department, next.systemPrompt || null);
    this.persist();
  }

  reset(dept: string): void {
    this.custom.delete(dept);
    getAgentManager().setSystemPrompt(dept as Department, null);
    this.persist();
  }

  /** Custom reception greeting for the initial voice message, if one is set. */
  getCustomGreeting(dept: string): string | null {
    return this.custom.get(dept)?.greeting || null;
  }

  // --- persistence (best effort) ------------------------------------------

  private async loadFromSupabase(): Promise<void> {
    try {
      const { data: rows, error } = await getSupabaseClient()
        .from('prompts')
        .select('department, system_prompt, greeting, updated_at');
      if (error) throw new Error(error.message);
      for (const row of rows || []) {
        if (!DEFAULT_PROMPTS[row.department]) continue;
        this.custom.set(row.department, {
          systemPrompt: row.system_prompt || undefined,
          greeting: row.greeting || undefined,
          updatedAt: row.updated_at || new Date().toISOString(),
        });
      }
    } catch (err) {
      // Schema not created yet or Supabase unreachable — keep file/in-memory data.
      console.warn(`⚠️  Supabase prompts load skipped: ${err instanceof Error ? err.message : err}`);
    }
  }

  private persistToSupabase(): void {
    const sb = getSupabaseClient();
    for (const [dept, prompt] of this.custom.entries()) {
      void sb
        .from('prompts')
        .upsert(
          {
            department: dept,
            system_prompt: prompt.systemPrompt || null,
            greeting: prompt.greeting || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'department' }
        )
        .then(
          ({ error }) => {
            if (error) console.error(`⚠️  Supabase prompts save (${dept}) failed: ${error.message}`);
          },
          (err) => console.error(`⚠️  Supabase prompts save (${dept}) error: ${err instanceof Error ? err.message : err}`)
        );
    }
    // Delete rows for departments that were reset.
    const known = new Set(this.custom.keys());
    void sb
      .from('prompts')
      .select('department')
      .then(
        async ({ data: rows, error }) => {
          if (error) return;
          for (const row of rows || []) {
            if (!known.has(row.department)) {
              await sb.from('prompts').delete().eq('department', row.department);
            }
          }
        },
        (err) => console.error(`⚠️  Supabase prompts cleanup error: ${err instanceof Error ? err.message : err}`)
      );
  }

  private load(): void {
    try {
      const raw = fs.readFileSync(PROMPT_FILE, 'utf-8');
      const parsed: Record<string, Partial<CustomPrompt>> = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [dept, value] of Object.entries(parsed)) {
          if (DEFAULT_PROMPTS[dept] && value && typeof value === 'object') {
            this.custom.set(dept, {
              systemPrompt: typeof value.systemPrompt === 'string' ? value.systemPrompt : undefined,
              greeting: typeof value.greeting === 'string' ? value.greeting : undefined,
              updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date().toISOString(),
            });
          }
        }
      }
    } catch {
      // No file yet or unreadable — start with defaults.
    }
  }

  private persist(): void {
    if (isSupabaseConfigured()) {
      this.persistToSupabase();
    }
    try {
      fs.mkdirSync(path.dirname(PROMPT_FILE), { recursive: true });
      fs.writeFileSync(PROMPT_FILE, JSON.stringify(Object.fromEntries(this.custom), null, 2));
    } catch {
      // Read-only filesystem (e.g. serverless) — keep in-memory only.
    }
  }
}

let promptService: PromptService | null = null;

export function getPromptService(): PromptService {
  if (!promptService) {
    promptService = new PromptService();
  }
  return promptService;
}
