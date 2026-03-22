import { useState, useEffect, useRef } from 'react';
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
  TrendingUp,
  BarChart3,
  Headphones,
  Radio,
  Activity,
  Play,
  Pause,
  Download,
  RefreshCw,
  PhoneForwarded,
  PhoneIncoming,
  Voicemail,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface Call {
  callSid: string;
  from: string;
  to: string;
  department: string;
  status: 'incoming' | 'active' | 'on-hold' | 'transferred' | 'completed' | 'failed';
  startTime: string;
  duration: number;
  language: string;
  transcript: Array<{ speaker: 'caller' | 'ai'; text: string; timestamp: string }>;
}

interface CallStats {
  totalCalls: number;
  activeCalls: number;
  completedCalls: number;
  failedCalls: number;
  avgDuration: number;
  totalDuration: number;
}

interface DailyStats {
  date: string;
  calls: number;
  duration: number;
  avgDuration: number;
}

export default function VoiceDashboard() {
  const [activeTab, setActiveTab] = useState('live');
  const [activeCalls, setActiveCalls] = useState<Call[]>([]);
  const [callHistory, setCallHistory] = useState<Call[]>([]);
  const [callStats, setCallStats] = useState<CallStats>({
    totalCalls: 0,
    activeCalls: 0,
    completedCalls: 0,
    failedCalls: 0,
    avgDuration: 0,
    totalDuration: 0,
  });
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const wsRef = useRef<WebSocket | null>(null);

  // Connect to WebSocket for real-time updates
  useEffect(() => {
    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log('WebSocket connected');
      toast.success('Connected to call monitoring');
    };

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'init') {
        setActiveCalls(data.data.activeCalls || []);
      } else if (data.type === 'call_update') {
        updateCall(data.data);
      } else if (data.type === 'call_ended') {
        removeCall(data.data.callSid);
      } else if (data.type === 'transcript') {
        updateTranscript(data.data);
      }
    };

    wsRef.current.onclose = () => {
      console.log('WebSocket disconnected');
      toast.error('Disconnected from call monitoring');
    };

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast.error('Connection error');
    };

    return () => {
      wsRef.current?.close();
    };
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetchActiveCalls();
    fetchCallHistory();
    fetchCallStats();
    fetchDailyStats();

    // Refresh every 10 seconds
    const interval = setInterval(() => {
      fetchActiveCalls();
      fetchCallStats();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchActiveCalls = async () => {
    try {
      const response = await fetch('/api/twilio/active-calls');
      const data = await response.json();
      if (data.calls) {
        setActiveCalls(data.calls);
      }
    } catch (error) {
      console.error('Error fetching active calls:', error);
    }
  };

  const fetchCallHistory = async () => {
    try {
      // This would fetch from your database
      const mockHistory: Call[] = [
        {
          callSid: 'CA001',
          from: '+6591234567',
          to: '+6512345678',
          department: 'sales',
          status: 'completed',
          startTime: new Date(Date.now() - 3600000).toISOString(),
          duration: 245,
          language: 'en',
          transcript: [
            { speaker: 'ai', text: 'Thank you for calling AI Algo. How may I help you?', timestamp: new Date().toISOString() },
            { speaker: 'caller', text: 'I want to know about AI Receptionist pricing', timestamp: new Date().toISOString() },
            { speaker: 'ai', text: 'Our AI Receptionist starts at $299 per month. Would you like a demo?', timestamp: new Date().toISOString() },
          ],
        },
        {
          callSid: 'CA002',
          from: '+6598765432',
          to: '+6512345678',
          department: 'support',
          status: 'completed',
          startTime: new Date(Date.now() - 7200000).toISOString(),
          duration: 180,
          language: 'en',
          transcript: [],
        },
      ];
      setCallHistory(mockHistory);
    } catch (error) {
      console.error('Error fetching call history:', error);
    }
  };

  const fetchCallStats = async () => {
    try {
      // Mock stats - replace with actual API
      setCallStats({
        totalCalls: 156,
        activeCalls: activeCalls.length,
        completedCalls: 148,
        failedCalls: 8,
        avgDuration: 187,
        totalDuration: 29172,
      });
    } catch (error) {
      console.error('Error fetching call stats:', error);
    }
  };

  const fetchDailyStats = async () => {
    try {
      // Mock daily stats
      const mockDaily: DailyStats[] = [
        { date: '2024-12-16', calls: 25, duration: 4675, avgDuration: 187 },
        { date: '2024-12-15', calls: 32, duration: 6144, avgDuration: 192 },
        { date: '2024-12-14', calls: 28, duration: 5096, avgDuration: 182 },
        { date: '2024-12-13', calls: 35, duration: 6825, avgDuration: 195 },
        { date: '2024-12-12', calls: 22, duration: 3960, avgDuration: 180 },
        { date: '2024-12-11', calls: 30, duration: 5700, avgDuration: 190 },
        { date: '2024-12-10', calls: 26, duration: 4732, avgDuration: 182 },
      ];
      setDailyStats(mockDaily);
    } catch (error) {
      console.error('Error fetching daily stats:', error);
    }
  };

  const updateCall = (callData: Call) => {
    setActiveCalls(prev => {
      const index = prev.findIndex(c => c.callSid === callData.callSid);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = { ...updated[index], ...callData };
        return updated;
      }
      return [...prev, callData];
    });
  };

  const removeCall = (callSid: string) => {
    setActiveCalls(prev => prev.filter(c => c.callSid !== callSid));
  };

  const updateTranscript = (data: { callSid: string; transcript: any[] }) => {
    setActiveCalls(prev => {
      const index = prev.findIndex(c => c.callSid === data.callSid);
      if (index >= 0) {
        const updated = [...prev];
        updated[index].transcript = data.transcript;
        return updated;
      }
      return prev;
    });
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
        removeCall(callSid);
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
      
      setSelectedCall({
        ...call,
        transcript: data.transcript || call.transcript,
      });
      setIsTranscriptOpen(true);
    } catch (error) {
      console.error('Error fetching transcript:', error);
      setSelectedCall(call);
      setIsTranscriptOpen(true);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPhoneNumber = (number: string): string => {
    if (number.startsWith('+65')) {
      return `+65 ${number.slice(3, 6)} ${number.slice(6, 10)}`;
    }
    return number;
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { color: string; icon: any }> = {
      incoming: { color: 'bg-blue-500/10 text-blue-500', icon: PhoneIncoming },
      active: { color: 'bg-green-500/10 text-green-500', icon: PhoneCall },
      'on-hold': { color: 'bg-amber-500/10 text-amber-500', icon: Pause },
      transferred: { color: 'bg-purple-500/10 text-purple-500', icon: PhoneForwarded },
      completed: { color: 'bg-gray-500/10 text-gray-500', icon: CheckCircle },
      failed: { color: 'bg-red-500/10 text-red-500', icon: XCircle },
    };
    
    const config = configs[status] || configs.completed;
    const Icon = config.icon;
    
    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getDepartmentBadge = (department: string) => {
    const colors: Record<string, string> = {
      sales: 'bg-green-500/10 text-green-500',
      support: 'bg-blue-500/10 text-blue-500',
      finance: 'bg-amber-500/10 text-amber-500',
      hr: 'bg-pink-500/10 text-pink-500',
      reception: 'bg-purple-500/10 text-purple-500',
    };
    
    return (
      <Badge className={colors[department] || 'bg-gray-500/10'}>
        {department.charAt(0).toUpperCase() + department.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Headphones className="w-8 h-8" />
            Voice Call Monitoring
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time monitoring of AI Receptionist voice calls
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchActiveCalls}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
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
                <p className="text-3xl font-bold">{callStats.activeCalls}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <PhoneCall className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Currently on the line
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Calls Today</p>
                <p className="text-3xl font-bold">{callStats.totalCalls}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Phone className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              <span className="text-green-500 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +12% vs yesterday
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Duration</p>
                <p className="text-3xl font-bold">{formatDuration(callStats.avgDuration)}</p>
              </div>
              <div className="w-12 h-12 bg-amber-500/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Per call average
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-3xl font-bold">
                  {callStats.totalCalls > 0 
                    ? Math.round((callStats.completedCalls / callStats.totalCalls) * 100) 
                    : 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {callStats.completedCalls} completed, {callStats.failedCalls} failed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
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

        {/* Live Calls Tab */}
        <TabsContent value="live" className="space-y-4">
          {activeCalls.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <PhoneOff className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Active Calls</h3>
                <p className="text-muted-foreground">
                  When callers dial your Twilio number, they will appear here.
                </p>
                <div className="mt-4 p-4 bg-muted rounded-lg text-left max-w-md mx-auto">
                  <p className="text-sm font-medium mb-2">Your Reception Line:</p>
                  <p className="text-lg font-mono">+65 6123 4567</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Configure this in your Twilio dashboard
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeCalls.map((call) => (
                <Card key={call.callSid} className="border-l-4 border-l-green-500">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                          <PhoneCall className="w-5 h-5 text-green-500 animate-pulse" />
                        </div>
                        <div>
                          <CardTitle className="text-base">
                            {formatPhoneNumber(call.from)}
                          </CardTitle>
                          <CardDescription>
                            {getDepartmentBadge(call.department)}
                          </CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(call.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Call Info */}
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Duration</p>
                          <p className="font-medium font-mono">
                            {formatDuration(call.duration || 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Language</p>
                          <p className="font-medium uppercase">{call.language}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Call ID</p>
                          <p className="font-medium font-mono text-xs">
                            {call.callSid.slice(-8)}
                          </p>
                        </div>
                      </div>

                      {/* Live Transcript */}
                      {call.transcript && call.transcript.length > 0 && (
                        <div className="bg-muted rounded-lg p-3">
                          <p className="text-xs font-medium text-muted-foreground mb-2">
                            Live Transcript
                          </p>
                          <ScrollArea className="h-24">
                            <div className="space-y-2">
                              {call.transcript.slice(-3).map((entry, idx) => (
                                <div key={idx} className="text-sm">
                                  <span className={
                                    entry.speaker === 'ai' 
                                      ? 'text-blue-500 font-medium' 
                                      : 'text-green-500 font-medium'
                                  }>
                                    {entry.speaker === 'ai' ? 'AI: ' : 'Caller: '}
                                  </span>
                                  <span className="text-muted-foreground">
                                    {entry.text}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => viewTranscript(call)}
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          View Transcript
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleTransfer(call.callSid, 'sales')}
                        >
                          <PhoneForwarded className="w-4 h-4 mr-2" />
                          Transfer
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleHangup(call.callSid)}
                        >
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

        {/* Call History Tab */}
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
                  {callHistory.map((call) => (
                    <TableRow key={call.callSid}>
                      <TableCell>
                        {new Date(call.startTime).toLocaleTimeString()}
                      </TableCell>
                      <TableCell className="font-mono">
                        {formatPhoneNumber(call.from)}
                      </TableCell>
                      <TableCell>{getDepartmentBadge(call.department)}</TableCell>
                      <TableCell>{formatDuration(call.duration)}</TableCell>
                      <TableCell>{getStatusBadge(call.status)}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => viewTranscript(call)}
                        >
                          <MessageSquare className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Call Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/50 rounded-lg flex items-end justify-around p-4">
                  {dailyStats.map((day, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-2">
                      <div 
                        className="w-12 bg-blue-500 rounded-t transition-all"
                        style={{ height: `${(day.calls / 40) * 200}px` }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                      <span className="text-xs font-medium">{day.calls}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Call Duration Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/50 rounded-lg flex items-end justify-around p-4">
                  {dailyStats.map((day, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-2">
                      <div 
                        className="w-12 bg-amber-500 rounded-t transition-all"
                        style={{ height: `${(day.avgDuration / 250) * 200}px` }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                      <span className="text-xs font-medium">{day.avgDuration}s</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Department Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Sales</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: '45%' }} />
                      </div>
                      <span className="text-sm text-muted-foreground">45%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Support</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: '30%' }} />
                      </div>
                      <span className="text-sm text-muted-foreground">30%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Finance</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: '15%' }} />
                      </div>
                      <span className="text-sm text-muted-foreground">15%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">HR</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-pink-500" style={{ width: '10%' }} />
                      </div>
                      <span className="text-sm text-muted-foreground">10%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Language Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">English</span>
                    <span className="text-sm font-medium">68%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Chinese</span>
                    <span className="text-sm font-medium">18%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tamil</span>
                    <span className="text-sm font-medium">8%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Others</span>
                    <span className="text-sm font-medium">6%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Call Outcomes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Resolved
                    </span>
                    <span className="text-sm font-medium">72%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <PhoneForwarded className="w-4 h-4 text-purple-500" />
                      Transferred
                    </span>
                    <span className="text-sm font-medium">18%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Voicemail className="w-4 h-4 text-amber-500" />
                      Voicemail
                    </span>
                    <span className="text-sm font-medium">7%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      Abandoned
                    </span>
                    <span className="text-sm font-medium">3%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Voice Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Greeting Message</CardTitle>
                <CardDescription>
                  Customize what callers hear when they connect
                </CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  className="w-full h-32 p-3 text-sm border rounded-md resize-none"
                  defaultValue="Thank you for calling AI Algo, your AI-powered virtual department. I'm your AI receptionist. How may I assist you today?"
                />
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm">
                    <Play className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                  <Button size="sm">Save Changes</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Voice Configuration</CardTitle>
                <CardDescription>
                  Select AI voice and language settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Primary Voice</label>
                  <select className="w-full p-2 text-sm border rounded-md">
                    <option>Joanna (English US)</option>
                    <option>Matthew (English US)</option>
                    <option>Emma (English UK)</option>
                    <option>Zhiyu (Chinese)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">ElevenLabs Voice</label>
                  <select className="w-full p-2 text-sm border rounded-md">
                    <option>Adam - Professional Male</option>
                    <option>Bella - Friendly Female</option>
                    <option>Antoni - Warm Male</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Auto-detect Language</span>
                  <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-pointer">
                    <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Department Transfer Numbers</CardTitle>
              <CardDescription>
                Configure phone numbers for call transfers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Sales Team</label>
                  <input 
                    type="tel" 
                    className="w-full p-2 text-sm border rounded-md"
                    placeholder="+65 XXXX XXXX"
                    defaultValue="+65 6123 4569"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Support Team</label>
                  <input 
                    type="tel" 
                    className="w-full p-2 text-sm border rounded-md"
                    placeholder="+65 XXXX XXXX"
                    defaultValue="+65 6123 4560"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Finance</label>
                  <input 
                    type="tel" 
                    className="w-full p-2 text-sm border rounded-md"
                    placeholder="+65 XXXX XXXX"
                    defaultValue="+65 6123 4561"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">HR Department</label>
                  <input 
                    type="tel" 
                    className="w-full p-2 text-sm border rounded-md"
                    placeholder="+65 XXXX XXXX"
                    defaultValue="+65 6123 4562"
                  />
                </div>
              </div>
              <Button className="mt-4">Save Numbers</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Call Handling Rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">After Hours</p>
                  <p className="text-sm text-muted-foreground">Route calls to voicemail outside business hours</p>
                </div>
                <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">Queue Overflow</p>
                  <p className="text-sm text-muted-foreground">Offer callback when queue exceeds 5 calls</p>
                </div>
                <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">Spam Filtering</p>
                  <p className="text-sm text-muted-foreground">Automatically filter suspected spam calls</p>
                </div>
                <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                </div>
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
                    <p className="font-medium">{formatDuration(selectedCall.duration)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Department</p>
                    <p className="font-medium capitalize">{selectedCall.department}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
              
              <ScrollArea className="h-96">
                <div className="space-y-4 p-2">
                  {selectedCall.transcript?.map((entry, idx) => (
                    <div 
                      key={idx} 
                      className={`flex ${entry.speaker === 'ai' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div 
                        className={`max-w-[80%] p-3 rounded-lg ${
                          entry.speaker === 'ai' 
                            ? 'bg-blue-500/10 text-left' 
                            : 'bg-green-500/10 text-right'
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
