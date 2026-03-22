import { useState, useEffect } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, PhoneOff, MessageSquare, Volume2, PhoneForwarded } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Call {
  callSid: string;
  from: string;
  to: string;
  department: string;
  status: string;
  startTime: string;
  language: string;
  duration?: number;
  transcript: Array<{ speaker: string; text: string; timestamp: Date }>;
}

export default function CallMonitor() {
  const { activeCalls, connected } = useWebSocket();
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [callHistory, setCallHistory] = useState<Call[]>([]);
  const [, setIsLoading] = useState(false);
  // setIsLoading is used in fetchCallHistory

  useEffect(() => {
    fetchCallHistory();
  }, []);

  const fetchCallHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/logs/calls?limit=50');
      if (res.ok) {
        const data = await res.json();
        setCallHistory(data.logs);
      }
    } catch (error) {
      console.error('Error fetching call history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransfer = async (callSid: string, toNumber: string) => {
    try {
      const res = await fetch('/api/twilio/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ CallSid: callSid, To: toNumber }),
      });
      if (res.ok) {
        alert('Call transferred successfully');
      }
    } catch (error) {
      console.error('Error transferring call:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'incoming':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-gray-500';
      case 'transferred':
        return 'bg-purple-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getDepartmentColor = (dept: string) => {
    const colors: Record<string, string> = {
      sales: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      support: 'bg-green-500/10 text-green-500 border-green-500/20',
      finance: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      hr: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
      reception: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    };
    return colors[dept] || 'bg-gray-500/10 text-gray-500';
  };

  const getLanguageLabel = (code: string) => {
    const labels: Record<string, string> = {
      en: 'English',
      zh: '中文',
      ta: 'தமிழ்',
      hi: 'हिंदी',
      id: 'Bahasa Indonesia',
      ms: 'Bahasa Melayu',
    };
    return labels[code] || code;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Call Monitor</h1>
          <p className="text-muted-foreground mt-1">Real-time call monitoring and management</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={cn('w-3 h-3 rounded-full', connected ? 'bg-green-500' : 'bg-red-500')} />
          <span className="text-sm">{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">
            Active Calls
            {activeCalls.length > 0 && (
              <Badge variant="secondary" className="ml-2">{activeCalls.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">Call History</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeCalls.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <PhoneOff className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium text-muted-foreground">No active calls</p>
                <p className="text-sm text-muted-foreground">Calls will appear here when they come in</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeCalls.map((call) => (
                <Card key={call.callSid} className="relative overflow-hidden">
                  <div className={cn('absolute top-0 left-0 w-1 h-full', getStatusColor(call.status))} />
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Phone className="w-5 h-5" />
                          {call.from}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">To: {call.to}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={getDepartmentColor(call.department)}>
                          {call.department}
                        </Badge>
                        <Badge variant="outline">{getLanguageLabel(call.language)}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Volume2 className="w-4 h-4" />
                          Started: {new Date(call.startTime).toLocaleTimeString()}
                        </span>
                        <span className={cn(
                          'flex items-center gap-1 capitalize',
                          call.status === 'active' && 'text-green-500',
                        )}>
                          <span className={cn('w-2 h-2 rounded-full', getStatusColor(call.status))} />
                          {call.status}
                        </span>
                      </div>
                    </div>

                    {/* Live Transcript */}
                    {call.transcript && call.transcript.length > 0 && (
                      <div className="bg-accent/50 rounded-lg p-3 mb-4 max-h-32 overflow-auto">
                        <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          Live Transcript
                        </h4>
                        <div className="space-y-1">
                          {call.transcript.slice(-5).map((item: { speaker: string; text: string }, idx: number) => (
                            <div key={idx} className="text-sm">
                              <span className={cn(
                                'font-medium text-xs',
                                item.speaker === 'caller' ? 'text-blue-500' : 'text-green-500'
                              )}>
                                {item.speaker === 'caller' ? 'Caller' : 'AI'}:
                              </span>{' '}
                              <span className="text-muted-foreground">{item.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedCall(call)}
                      >
                        View Details
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleTransfer(call.callSid, '+6561234568')}
                      >
                        <PhoneForwarded className="w-4 h-4 mr-1" />
                        Transfer
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {callHistory.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-muted-foreground">No call history</p>
                  </div>
                ) : (
                  callHistory.map((call) => (
                    <div 
                      key={call.callSid} 
                      className="p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn('w-2 h-2 rounded-full', getStatusColor(call.status))} />
                        <div>
                          <p className="font-medium">{call.from}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(call.startTime).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className={getDepartmentColor(call.department)}>
                          {call.department}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {call.duration ? `${Math.floor(call.duration / 60)}m ${call.duration % 60}s` : 'N/A'}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedCall(call)}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Call Detail Dialog */}
      <Dialog open={!!selectedCall} onOpenChange={() => setSelectedCall(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Call Details</DialogTitle>
            <DialogDescription>
              Call ID: {selectedCall?.callSid}
            </DialogDescription>
          </DialogHeader>
          
          {selectedCall && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">From</p>
                  <p className="font-medium">{selectedCall.from}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">To</p>
                  <p className="font-medium">{selectedCall.to}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <Badge className={getDepartmentColor(selectedCall.department)}>
                    {selectedCall.department}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Language</p>
                  <p className="font-medium">{getLanguageLabel(selectedCall.language)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-medium capitalize">{selectedCall.status}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Start Time</p>
                  <p className="font-medium">{new Date(selectedCall.startTime).toLocaleString()}</p>
                </div>
              </div>

              {selectedCall.transcript && selectedCall.transcript.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Transcript</h4>
                  <div className="bg-accent/50 rounded-lg p-4 space-y-2 max-h-64 overflow-auto">
                    {selectedCall.transcript.map((item, idx) => (
                      <div key={idx} className="text-sm">
                        <span className={cn(
                          'font-medium',
                          item.speaker === 'caller' ? 'text-blue-500' : 'text-green-500'
                        )}>
                          {item.speaker === 'caller' ? 'Caller' : 'AI'}:
                        </span>{' '}
                        <span>{item.text}</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}