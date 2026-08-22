import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Volume2,
  MessageSquare,
  Clock,
  BarChart3,
  Headphones,
  Radio,
  Activity,
  Save,
  Loader2,
  Download,
  RefreshCw,
  PhoneForwarded,
  PhoneIncoming,
  CheckCircle,
  XCircle,
  Info,
} from 'lucide-react';
import { useWebSocket } from '../contexts/WebSocketContext';
import { toast } from 'sonner';

interface Call {
  callSid: string;
  from: string;
  to: string;
  department: string;
  status: string;
  startTime: string;
  duration?: number;
  language: string;
  transcript: Array<{ speaker: string; text: string; timestamp: string }>;
}

interface TwilioNumber {
  number: string;
  department: string;
  label: string;
}

const DEPARTMENT_COLORS: Record<string, string> = {
  sales: 'bg-green-500/10 text-green-500',
  support: 'bg-blue-500/10 text-blue-500',
  finance: 'bg-amber-500/10 text-amber-500',
  hr: 'bg-pink-500/10 text-pink-500',
  reception: 'bg-purple-500/10 text-purple-500',
};

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  zh: 'Chinese',
  ta: 'Tamil',
  hi: 'Hindi',
  id: 'Indonesian',
  ms: 'Malay',
};

function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'Unknown';
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatPhoneNumber(number: string): string {
  if (number.startsWith('+65')) {
    return `+65 ${number.slice(3, 6)} ${number.slice(6, 10)}`;
  }
  return number;
}

function computeStats(logs: Call[]) {
  const total = logs.length;
  const completed = logs.filter((c) => c.status === 'completed').length;
  const transferred = logs.filter((c) => c.status === 'transferred').length;
  const failed = logs.filter((c) => ['failed', 'busy', 'no-answer', 'canceled'].includes(c.status)).length;
  const durations = logs.filter((c) => typeof c.duration === 'number' && c.duration > 0).map((c) => c.duration as number);
  const avgDuration = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
  const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, transferred, failed, avgDuration, successRate };
}

function computeDistribution(logs: Call[]) {
  const departments = ['sales', 'support', 'finance', 'hr', 'reception'].map((dept) => {
    const count = logs.filter((c) => c.department === dept).length;
    return { name: capitalize(dept), count, pct: logs.length ? Math.round((count / logs.length) * 100) : 0 };
  });

  const langCodes = Object.keys(LANGUAGE_LABELS);
  const languages = langCodes.map((code) => {
    const count = logs.filter((c) => c.language === code).length;
    return { name: LANGUAGE_LABELS[code], count, pct: logs.length ? Math.round((count / logs.length) * 100) : 0 };
  });
  const otherCount = logs.filter((c) => c.language && !langCodes.includes(c.language)).length;
  if (otherCount > 0) {
    languages.push({ name: 'Other', count: otherCount, pct: logs.length ? Math.round((otherCount / logs.length) * 100) : 0 });
  }

  const resolved = logs.filter((c) => c.status === 'completed').length;
  const transferred = logs.filter((c) => c.status === 'transferred').length;
  const missed = logs.filter((c) => ['no-answer', 'busy', 'failed', 'canceled'].includes(c.status)).length;
  const other = logs.length - resolved - transferred - missed;
  const outcomes = [
    { name: 'Resolved', count: resolved, pct: logs.length ? Math.round((resolved / logs.length) * 100) : 0 },
    { name: 'Transferred', count: transferred, pct: logs.length ? Math.round((transferred / logs.length) * 100) : 0 },
    { name: 'Missed', count: missed, pct: logs.length ? Math.round((missed / logs.length) * 100) : 0 },
    { name: 'Other', count: other, pct: logs.length ? Math.round((other / logs.length) * 100) : 0 },
  ];

  return { departments, languages, outcomes };
}

export default function VoiceDashboard() {
  const [activeTab, setActiveTab] = useState('live');
  const [callHistory, setCallHistory] = useState<Call[]>([]);
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [numbers, setNumbers] = useState<TwilioNumber[]>([]);
  const [greeting, setGreeting] = useState('');
  const [greetingSaving, setGreetingSaving] = useState(false);

  const { activeCalls: liveCalls } = useWebSocket();

  const stats = useMemo(() => computeStats(callHistory), [callHistory]);
  const distribution = useMemo(() => computeDistribution(callHistory), [callHistory]);

  const receptionLine = numbers.find((n) => n.department === 'reception')?.number || '';

  useEffect(() => {
    fetchCallHistory();
    fetchConfig();
    fetchGreeting();
  }, []);

  const fetchCallHistory = async () => {
    try {
      const response = await fetch('/api/logs/calls?limit=200');
      const data = await response.json();
      if (data.logs) setCallHistory(data.logs);
    } catch (error) {
      console.error('Error fetching call history:', error);
    }
  };

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/config');
      const data = await response.json();
      if (data.config?.twilio?.phoneNumbers) {
        setNumbers(data.config.twilio.phoneNumbers);
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const fetchGreeting = async () => {
    try {
      const response = await fetch('/api/prompts/reception');
      const data = await response.json();
      if (data.prompt?.greeting) setGreeting(data.prompt.greeting);
    } catch (error) {
      console.error('Error fetching greeting:', error);
    }
  };

  const saveGreeting = async () => {
    if (!greeting.trim()) {
      toast.error('Greeting cannot be empty');
      return;
    }
    setGreetingSaving(true);
    try {
      const response = await fetch('/api/prompts/reception', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ greeting }),
      });
      if (response.ok) {
        toast.success('Greeting saved — new callers will hear it');
      } else {
        const data = await response.json().catch(() => ({}));
        toast.error(data.error || 'Failed to save greeting');
      }
    } catch (error) {
      console.error('Error saving greeting:', error);
      toast.error('Failed to save greeting');
    } finally {
      setGreetingSaving(false);
    }
  };

  const handleHangup = async (callSid: string) => {
    try {
      const response = await fetch('/api/twilio/hangup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callSid }),
      });
      if (response.ok) {
        toast.success('Call ended');
      } else {
        toast.error('Failed to end call');
      }
    } catch (error) {
      console.error('Error hanging up call:', error);
      toast.error('Failed to end call');
    }
  };

  const handleTransfer = async (callSid: string, department: string) => {
    try {
      const response = await fetch('/api/twilio/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callSid, department }),
      });
      if (response.ok) {
        toast.success(`Call transferred to ${department}`);
      } else {
        toast.error('Failed to transfer call');
      }
    } catch (error) {
      console.error('Error transferring call:', error);
      toast.error('Failed to transfer call');
    }
  };

  const viewTranscript = async (call: Call) => {
    try {
      const response = await fetch(`/api/twilio/transcript/${call.callSid}`);
      const data = await response.json();
      setSelectedCall({ ...call, transcript: data.transcript || call.transcript });
    } catch (error) {
      console.error('Error fetching transcript:', error);
      setSelectedCall(call);
    }
    setIsTranscriptOpen(true);
  };

  const exportReport = () => {
    if (callHistory.length === 0) {
      toast.error('No call history to export');
      return;
    }
    const rows = [
      ['start_time', 'from', 'to', 'department', 'status', 'duration_sec', 'language'].join(','),
      ...callHistory.map((c) =>
        [
          new Date(c.startTime).toISOString(),
          c.from,
          c.to,
          c.department,
          c.status,
          c.duration ?? '',
          c.language,
        ].join(',')
      ),
    ];
    const csv = rows.join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`);
    link.setAttribute('download', `voice-calls-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Call history exported');
  };

  const filteredHistory = callHistory.filter((call) => {
    const matchesSearch =
      call.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.status.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = statusFilter === 'all' || call.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { color: string; icon: any }> = {
      incoming: { color: 'bg-blue-500/10 text-blue-500', icon: PhoneIncoming },
      active: { color: 'bg-green-500/10 text-green-500', icon: PhoneCall },
      'on-hold': { color: 'bg-amber-500/10 text-amber-500', icon: Volume2 },
      transferred: { color: 'bg-purple-500/10 text-purple-500', icon: PhoneForwarded },
      completed: { color: 'bg-gray-500/10 text-gray-500', icon: CheckCircle },
      failed: { color: 'bg-red-500/10 text-red-500', icon: XCircle },
    };
    const config = configs[status || ''] || configs.completed;
    const Icon = config.icon;
    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {capitalize(status)}
      </Badge>
    );
  };

  const getDepartmentBadge = (department?: string) => (
    <Badge className={DEPARTMENT_COLORS[department || ''] || 'bg-gray-500/10 text-gray-500'}>
      {capitalize(department || 'Unknown')}
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Headphones className="w-8 h-8" />
            Voice Call Monitoring
          </h1>
          <p className="text-muted-foreground mt-1">Real-time monitoring of AI Receptionist voice calls</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { fetchCallHistory(); fetchConfig(); fetchGreeting(); }}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={exportReport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Calls</p>
                <p className="text-3xl font-bold">{liveCalls.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <PhoneCall className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Currently on the line</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Calls</p>
                <p className="text-3xl font-bold">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Phone className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">In recent call history</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Duration</p>
                <p className="text-3xl font-bold">{formatDuration(stats.avgDuration)}</p>
              </div>
              <div className="w-12 h-12 bg-amber-500/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Per call average</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-3xl font-bold">{stats.successRate}%</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats.completed} completed, {stats.failed} failed
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="live">
            <Radio className="w-4 h-4 mr-2" />
            Live Calls
          </TabsTrigger>
          <TabsTrigger value="history">
            <Clock className="w-4 h-4 mr-2" />
            Call History
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Volume2 className="w-4 h-4 mr-2" />
            Voice Settings
          </TabsTrigger>
        </TabsList>

        {/* Live Calls */}
        <TabsContent value="live" className="space-y-4">
          {liveCalls.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <PhoneOff className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Active Calls</h3>
                <p className="text-muted-foreground">When callers dial your Twilio number, they will appear here.</p>
                <div className="mt-4 p-4 bg-muted rounded-lg text-left max-w-md mx-auto">
                  <p className="text-sm font-medium mb-2">Your Reception Line:</p>
                  <p className="text-lg font-mono">{receptionLine || 'Not configured yet'}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {receptionLine
                      ? 'Configured via TWILIO_PHONE_NUMBER in the environment.'
                      : 'Set TWILIO_PHONE_NUMBER in your environment, then point it to the voice webhook in Twilio.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {liveCalls.map((call: Call) => (
                <Card key={call.callSid} className="border-l-4 border-l-green-500">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                          <PhoneCall className="w-5 h-5 text-green-500 animate-pulse" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{formatPhoneNumber(call.from)}</CardTitle>
                          <CardDescription>{getDepartmentBadge(call.department)}</CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(call.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Duration</p>
                          <p className="font-medium font-mono">{formatDuration(call.duration || 0)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Language</p>
                          <p className="font-medium uppercase">{call.language || 'en'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Call ID</p>
                          <p className="font-medium font-mono text-xs">{call.callSid.slice(-8)}</p>
                        </div>
                      </div>

                      {call.transcript && call.transcript.length > 0 && (
                        <div className="bg-muted rounded-lg p-3">
                          <p className="text-xs font-medium text-muted-foreground mb-2">Live Transcript</p>
                          <ScrollArea className="h-24">
                            <div className="space-y-2">
                              {call.transcript.slice(-3).map((entry, idx) => (
                                <div key={idx} className="text-sm">
                                  <span className={entry.speaker === 'ai' ? 'text-blue-500 font-medium' : 'text-green-500 font-medium'}>
                                    {entry.speaker === 'ai' ? 'AI: ' : 'Caller: '}
                                  </span>
                                  <span className="text-muted-foreground">{entry.text}</span>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => viewTranscript(call)}>
                          <MessageSquare className="w-4 h-4 mr-2" />
                          View Transcript
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleTransfer(call.callSid, 'sales')}>
                          <PhoneForwarded className="w-4 h-4 mr-2" />
                          Transfer
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleHangup(call.callSid)}>
                          <PhoneOff className="w-4 h-4 mr-2" />
                          End Call
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Call History */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Calls</CardTitle>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search calls..."
                    className="px-3 py-1.5 text-sm border rounded-md"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <select
                    className="px-3 py-1.5 text-sm border rounded-md"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="transferred">Transferred</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <p className="text-muted-foreground">No calls found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredHistory.map((call) => (
                      <TableRow key={call.callSid}>
                        <TableCell>{new Date(call.startTime).toLocaleTimeString()}</TableCell>
                        <TableCell className="font-mono">{formatPhoneNumber(call.from)}</TableCell>
                        <TableCell>{getDepartmentBadge(call.department)}</TableCell>
                        <TableCell>{formatDuration(call.duration || 0)}</TableCell>
                        <TableCell>{getStatusBadge(call.status)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => viewTranscript(call)}>
                            <MessageSquare className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Department Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {distribution.departments.map((d) => (
                    <div key={d.name} className="flex items-center justify-between">
                      <span className="text-sm">{d.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${d.pct}%` }} />
                        </div>
                        <span className="text-sm text-muted-foreground">{d.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Language Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {distribution.languages.map((l) => (
                    <div key={l.name} className="flex items-center justify-between">
                      <span className="text-sm">{l.name}</span>
                      <span className="text-sm font-medium">{l.pct}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Call Outcomes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {distribution.outcomes.map((o) => (
                    <div key={o.name} className="flex items-center justify-between">
                      <span className="text-sm">{o.name}</span>
                      <span className="text-sm font-medium">{o.pct}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {callHistory.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Analytics are computed from your call log. Make or receive a call to see real numbers here.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Voice Settings */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Greeting Message</CardTitle>
              <CardDescription>What callers hear when they connect (saved server-side)</CardDescription>
            </CardHeader>
            <CardContent>
              <textarea
                className="w-full h-32 p-3 text-sm border rounded-md resize-none"
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
              />
              <div className="flex justify-end mt-3">
                <Button size="sm" onClick={saveGreeting} disabled={greetingSaving}>
                  {greetingSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Greeting
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Department Transfer Numbers</CardTitle>
              <CardDescription>Configured via environment variables (read-only)</CardDescription>
            </CardHeader>
            <CardContent>
              {numbers.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  No department numbers configured. Set <code>TWILIO_PHONE_NUMBER</code> and optional{' '}
                  <code>TWILIO_*_NUMBER</code> variables in the environment.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {numbers.map((n) => (
                    <div key={`${n.department}-${n.number}`} className="p-3 border rounded-lg">
                      <p className="text-sm font-medium">{n.label}</p>
                      <p className="text-sm text-muted-foreground capitalize">{n.department}</p>
                      <p className="font-mono text-sm mt-1">{n.number}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Voice & Routing</CardTitle>
              <CardDescription>Managed in the server and Twilio Console</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3 p-4 bg-accent/50 rounded-lg">
                <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Speech recognition uses Twilio Gather (multi-language) and the reply voice is selected automatically from
                  the caller's detected language. After-hours, queue, and spam rules are configured in the Twilio Console
                  for your numbers.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Transcript Dialog */}
      <Dialog open={isTranscriptOpen} onOpenChange={setIsTranscriptOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Call Transcript</DialogTitle>
          </DialogHeader>
          {selectedCall && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">From</p>
                    <p className="font-medium">{formatPhoneNumber(selectedCall.from)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{formatDuration(selectedCall.duration || 0)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Department</p>
                    <p className="font-medium capitalize">{selectedCall.department}</p>
                  </div>
                </div>
              </div>

              <ScrollArea className="h-96">
                <div className="space-y-4 p-2">
                  {selectedCall.transcript?.map((entry, idx) => (
                    <div key={idx} className={`flex ${entry.speaker === 'ai' ? 'justify-start' : 'justify-end'}`}>
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          entry.speaker === 'ai' ? 'bg-blue-500/10 text-left' : 'bg-green-500/10 text-right'
                        }`}
                      >
                        <p className="text-xs font-medium mb-1">
                          {entry.speaker === 'ai' ? 'AI Receptionist' : 'Caller'}
                        </p>
                        <p className="text-sm">{entry.text}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(entry.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
