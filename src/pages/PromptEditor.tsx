import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, RotateCcw, MessageSquare, Phone, DollarSign, Users, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AgentPrompt {
  department: string;
  name: string;
  icon: any;
  systemPrompt: string;
  greeting: string;
  tools: string[];
  isCustom: boolean;
}

const ICONS: Record<string, any> = {
  finance: DollarSign,
  hr: Users,
  reception: Phone,
  sales: MessageSquare,
};

const DEPARTMENT_ORDER = ['finance', 'hr', 'reception', 'sales'];

async function fetchPrompts(): Promise<AgentPrompt[]> {
  const res = await fetch('/api/prompts');
  if (!res.ok) throw new Error(`Failed to load prompts (${res.status})`);
  const data = await res.json();
  return (data.prompts || []).map((p: any) => ({
    ...p,
    icon: ICONS[p.department] || MessageSquare,
  }));
}

export default function PromptEditor() {
  const [prompts, setPrompts] = useState<Record<string, AgentPrompt>>({});
  const [activeTab, setActiveTab] = useState('finance');
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPrompts()
      .then((list) => {
        if (cancelled) return;
        const record: Record<string, AgentPrompt> = {};
        for (const p of list) record[p.department] = p;
        setPrompts(record);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load prompts');
          toast.error('Could not load prompts — is the server running?');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePromptChange = (department: string, field: 'systemPrompt' | 'greeting', value: string) => {
    setPrompts((prev) => {
      const current = prev[department];
      if (!current) return prev;
      return {
        ...prev,
        [department]: { ...current, [field]: value },
      };
    });
    setDirty((prev) => new Set(prev).add(department));
  };

  const handleSave = async () => {
    if (dirty.size === 0) return;
    setSaving(true);
    try {
      const saved = new Set<string>();
      for (const department of DEPARTMENT_ORDER) {
        if (!dirty.has(department)) continue;
        const p = prompts[department];
        if (!p) continue;
        const res = await fetch(`/api/prompts/${department}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ systemPrompt: p.systemPrompt, greeting: p.greeting }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || `Failed to save ${department} prompt (${res.status})`);
        }
        const data = await res.json();
        if (data.prompt) {
          setPrompts((prev) => ({
            ...prev,
            [department]: { ...prev[department], ...data.prompt, icon: ICONS[department] },
          }));
        }
        saved.add(department);
      }
      setDirty(new Set());
      toast.success(`Saved ${saved.size} prompt${saved.size > 1 ? 's' : ''} — agents are using them now`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save prompts');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (department: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/prompts/${department}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Failed to reset ${department} prompt (${res.status})`);
      }
      const data = await res.json();
      if (data.prompt) {
        setPrompts((prev) => ({
          ...prev,
          [department]: { ...prev[department], ...data.prompt, icon: ICONS[department] },
        }));
      }
      setDirty((prev) => {
        const next = new Set(prev);
        next.delete(department);
        return next;
      });
      toast.success(`${department} prompt reset to default`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to reset prompt');
    } finally {
      setSaving(false);
    }
  };

  const agentList = DEPARTMENT_ORDER.map((d) => prompts[d]).filter(Boolean) as AgentPrompt[];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
        Loading prompts…
      </div>
    );
  }

  if (error || agentList.length === 0) {
    return (
      <div className="flex items-center justify-center py-24">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3 text-destructive">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Could not load prompts</p>
                <p className="text-sm text-muted-foreground mt-1">{error || 'No agent prompts returned by the server.'}</p>
                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                  Retry
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Prompt Editor</h1>
          <p className="text-muted-foreground mt-1">
            Customize AI agent prompts — changes apply to the live agents immediately
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleReset(activeTab)} disabled={saving || !prompts[activeTab]?.isCustom}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Default
          </Button>
          <Button onClick={handleSave} disabled={saving || dirty.size === 0}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes{dirty.size > 0 ? ` (${dirty.size})` : ''}
          </Button>
        </div>
      </div>

      {dirty.size > 0 && (
        <p className="text-sm text-amber-600 dark:text-amber-400">
          Unsaved changes — {Array.from(dirty).join(', ')}
        </p>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4">
          {agentList.map((agent) => (
            <TabsTrigger key={agent.department} value={agent.department} className="flex items-center gap-2">
              <agent.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{agent.department.charAt(0).toUpperCase() + agent.department.slice(1)}</span>
              {dirty.has(agent.department) && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
            </TabsTrigger>
          ))}
        </TabsList>

        {agentList.map((agent) => (
          <TabsContent key={agent.department} value={agent.department} className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <agent.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{agent.name}</CardTitle>
                    <CardDescription>
                      Department: {agent.department}
                      {agent.isCustom && (
                        <Badge variant="secondary" className="ml-2 font-mono text-xs">customized</Badge>
                      )}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Greeting */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Greeting Message</label>
                  <Input
                    value={agent.greeting}
                    onChange={(e) => handlePromptChange(agent.department, 'greeting', e.target.value)}
                    placeholder="Enter greeting message..."
                  />
                  <p className="text-xs text-muted-foreground">
                    The receptionist greeting is used when a call starts. Other department greetings are informational.
                  </p>
                </div>

                {/* System Prompt */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">System Prompt</label>
                  <Textarea
                    value={agent.systemPrompt}
                    onChange={(e) => handlePromptChange(agent.department, 'systemPrompt', e.target.value)}
                    placeholder="Enter system prompt..."
                    className="min-h-[400px] font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    This prompt defines the agent's personality, capabilities, and behavior. Saved prompts are used by the
                    agent on all channels (voice, SMS, WhatsApp, web) for every new conversation.
                  </p>
                </div>

                {/* Available Tools */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Available Tools</label>
                  <div className="flex flex-wrap gap-2">
                    {agent.tools.map((tool) => (
                      <Badge key={tool} variant="secondary" className="font-mono text-xs">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    These are the tools the agent can use to perform actions.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
