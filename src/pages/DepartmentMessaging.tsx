import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Send, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Bell,
  Search,
  ArrowRight,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  id: string;
  fromDepartment: string;
  toDepartment: string;
  subject: string;
  body: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  type: 'message' | 'clarification' | 'request' | 'escalation';
  status: 'unread' | 'read' | 'replied' | 'resolved';
  timestamp: string;
  replies?: Message[];
}

interface Department {
  id: string;
  name: string;
  color: string;
  icon: string;
}

const departments: Department[] = [
  { id: 'finance', name: 'Finance & Accounting', color: '#f59e0b', icon: '💰' },
  { id: 'hr', name: 'Human Resources', color: '#ec4899', icon: '👥' },
  { id: 'sales', name: 'Sales & Business Dev', color: '#10b981', icon: '📈' },
  { id: 'support', name: 'Customer Support', color: '#3b82f6', icon: '🎧' },
  { id: 'reception', name: 'Reception & Admin', color: '#8b5cf6', icon: '📞' },
  { id: 'operations', name: 'Operations', color: '#06b6d4', icon: '⚙️' },
];

const priorityColors: Record<string, string> = {
  low: 'bg-gray-500/10 text-gray-500',
  medium: 'bg-blue-500/10 text-blue-500',
  high: 'bg-amber-500/10 text-amber-500',
  urgent: 'bg-red-500/10 text-red-500',
};

const typeColors: Record<string, string> = {
  message: 'bg-blue-500/10 text-blue-500',
  clarification: 'bg-purple-500/10 text-purple-500',
  request: 'bg-amber-500/10 text-amber-500',
  escalation: 'bg-red-500/10 text-red-500',
};

export default function DepartmentMessaging() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [selectedDepartment, setSelectedDepartment] = useState('finance');
  const [messages, setMessages] = useState<Message[]>([]);
  const [composing, setComposing] = useState(false);
  const [newMessage, setNewMessage] = useState<{
    to: string;
    subject: string;
    body: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    type: 'message' | 'clarification' | 'request' | 'escalation';
  }>({
    to: '',
    subject: '',
    body: '',
    priority: 'medium',
    type: 'message',
  });
  const [searchQuery, setSearchQuery] = useState('');


  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/departments/messages');
      if (res.ok) {
        const data = await res.json();
        if (data.messages) setMessages(data.messages);
      }
    } catch {
      // Backend may not be available yet
    }
  };

  const sendMessage = async () => {
    if (!newMessage.to || !newMessage.subject || !newMessage.body) {
      toast.error('Please fill in all required fields');
      return;
    }

    const message: Message = {
      id: `msg-${Date.now()}`,
      fromDepartment: selectedDepartment,
      toDepartment: newMessage.to,
      subject: newMessage.subject,
      body: newMessage.body,
      priority: newMessage.priority,
      type: newMessage.type,
      status: 'unread',
      timestamp: new Date().toISOString(),
    };

    try {
      await fetch('/api/departments/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message),
      });
      setMessages(prev => [message, ...prev]);
      setComposing(false);
      setNewMessage({ to: '', subject: '', body: '', priority: 'medium', type: 'message' });
      toast.success('Message sent successfully');
    } catch {
      // Add locally even if backend unavailable
      setMessages(prev => [message, ...prev]);
      setComposing(false);
      setNewMessage({ to: '', subject: '', body: '', priority: 'medium', type: 'message' });
      toast.success('Message sent (stored locally)');
    }
  };

  const markAsRead = (id: string) => {
    setMessages(prev => 
      prev.map(m => m.id === id ? { ...m, status: 'read' } : m)
    );
  };

  const filteredMessages = messages.filter(m => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return m.subject.toLowerCase().includes(q) || m.body.toLowerCase().includes(q);
    }
    if (activeTab === 'inbox') return m.toDepartment === selectedDepartment;
    if (activeTab === 'sent') return m.fromDepartment === selectedDepartment;
    if (activeTab === 'unread') return m.toDepartment === selectedDepartment && m.status === 'unread';
    if (activeTab === 'escalations') return m.type === 'escalation' || m.priority === 'urgent';
    return true;
  });

  const unreadCount = messages.filter(
    m => m.toDepartment === selectedDepartment && m.status === 'unread'
  ).length;

  const getDeptName = (id: string) => departments.find(d => d.id === id)?.name || id;
  const getDeptIcon = (id: string) => departments.find(d => d.id === id)?.icon || '📋';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Department Hub</h1>
          <p className="text-muted-foreground mt-1">
            Cross-department communication and collaboration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
            <SelectTrigger className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {departments.map(dept => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.icon} {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setComposing(true)}>
            <MessageSquare className="w-4 h-4 mr-2" />
            New Message
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unread</p>
                <p className="text-2xl font-bold">{unreadCount}</p>
              </div>
              <Bell className="w-5 h-5 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Threads</p>
                <p className="text-2xl font-bold">{messages.filter(m => m.status !== 'resolved').length}</p>
              </div>
              <MessageSquare className="w-5 h-5 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Urgent</p>
                <p className="text-2xl font-bold">{messages.filter(m => m.priority === 'urgent').length}</p>
              </div>
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved Today</p>
                <p className="text-2xl font-bold">{messages.filter(m => m.status === 'resolved').length}</p>
              </div>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Compose / Thread Panel */}
        {composing ? (
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  New Department Message
                </span>
                <Button variant="ghost" size="sm" onClick={() => setComposing(false)}>
                  ✕
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">To Department</label>
                  <Select value={newMessage.to} onValueChange={v => setNewMessage(p => ({ ...p, to: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.filter(d => d.id !== selectedDepartment).map(dept => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.icon} {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Type</label>
                  <Select value={newMessage.type} onValueChange={v => setNewMessage(p => ({ ...p, type: v as Message['type'] }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="message">💬 Message</SelectItem>
                      <SelectItem value="clarification">❓ Clarification Request</SelectItem>
                      <SelectItem value="request">📋 Action Request</SelectItem>
                      <SelectItem value="escalation">🚨 Escalation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Priority</label>
                  <Select value={newMessage.priority} onValueChange={v => setNewMessage(p => ({ ...p, priority: v as Message['priority'] }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Subject</label>
                <Input 
                  placeholder="Brief subject line..." 
                  value={newMessage.subject}
                  onChange={e => setNewMessage(p => ({ ...p, subject: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Message</label>
                <Textarea 
                  placeholder="Write your message here..." 
                  className="min-h-[120px]"
                  value={newMessage.body}
                  onChange={e => setNewMessage(p => ({ ...p, body: e.target.value }))}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setComposing(false)}>Cancel</Button>
                <Button onClick={sendMessage}>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Department Activity */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-base">Departments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {departments.map(dept => {
                    const deptMessages = messages.filter(
                      m => (m.fromDepartment === dept.id || m.toDepartment === dept.id) && m.status !== 'resolved'
                    );
                    return (
                      <div 
                        key={dept.id}
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedDepartment === dept.id 
                            ? 'bg-primary/10 border border-primary/20' 
                            : 'bg-accent/50 hover:bg-accent'
                        }`}
                        onClick={() => setSelectedDepartment(dept.id)}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{dept.icon}</span>
                          <div>
                            <p className="text-sm font-medium">{dept.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {deptMessages.length} active thread{deptMessages.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        {dept.id === selectedDepartment && unreadCount > 0 && (
                          <Badge className="bg-primary text-primary-foreground">{unreadCount}</Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Messages List */}
            <Card className="lg:col-span-3">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {getDeptIcon(selectedDepartment)} {getDeptName(selectedDepartment)}
                    </CardTitle>
                    <CardDescription>
                      Department communication feed
                    </CardDescription>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search messages..." 
                      className="pl-9"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid grid-cols-4">
                    <TabsTrigger value="inbox" className="relative">
                      Inbox
                      {unreadCount > 0 && (
                        <span className="ml-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs inline-flex items-center justify-center">
                          {unreadCount}
                        </span>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="sent">Sent</TabsTrigger>
                    <TabsTrigger value="unread">Unread</TabsTrigger>
                    <TabsTrigger value="escalations">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Urgent
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="mt-4">
                    {filteredMessages.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="font-medium">No messages</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {activeTab === 'inbox' 
                            ? 'No messages in this department inbox yet.' 
                            : activeTab === 'sent'
                            ? 'No sent messages yet.'
                            : activeTab === 'escalations'
                            ? 'No urgent escalations.'
                            : 'All caught up!'}
                        </p>
                      </div>
                    ) : (
                      <ScrollArea className="h-[400px]">
                        <div className="space-y-3">
                          {filteredMessages.map(msg => (
                            <div
                              key={msg.id}
                              className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                                msg.status === 'unread'
                                  ? 'bg-primary/5 border-primary/20'
                                  : 'bg-accent/30 border-border hover:border-primary/20'
                              }`}
                              onClick={() => markAsRead(msg.id)}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge className={typeColors[msg.type]}>
                                      {msg.type}
                                    </Badge>
                                    <Badge className={priorityColors[msg.priority]}>
                                      {msg.priority}
                                    </Badge>
                                    {msg.status === 'unread' && (
                                      <span className="w-2 h-2 bg-primary rounded-full" />
                                    )}
                                  </div>
                                  <h4 className="font-medium text-sm">{msg.subject}</h4>
                                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                    {msg.body}
                                  </p>
                                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      {getDeptIcon(msg.fromDepartment)} {getDeptName(msg.fromDepartment)}
                                    </span>
                                    <ArrowRight className="w-3 h-3" />
                                    <span className="flex items-center gap-1">
                                      {getDeptIcon(msg.toDepartment)} {getDeptName(msg.toDepartment)}
                                    </span>
                                    <span className="flex items-center gap-1 ml-auto">
                                      <Clock className="w-3 h-3" />
                                      {new Date(msg.timestamp).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Quick Department Actions
          </CardTitle>
          <CardDescription>
            Common cross-department workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button 
              variant="outline" 
              className="h-auto py-3 flex flex-col items-center gap-2"
              onClick={() => {
                setNewMessage(p => ({ ...p, to: 'finance', type: 'request', subject: 'Budget Approval Request' }));
                setComposing(true);
              }}
            >
              <span className="text-lg">💰</span>
              <span className="text-xs">Request Budget</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-3 flex flex-col items-center gap-2"
              onClick={() => {
                setNewMessage(p => ({ ...p, to: 'hr', type: 'request', subject: 'Leave Request' }));
                setComposing(true);
              }}
            >
              <span className="text-lg">👥</span>
              <span className="text-xs">HR Request</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-3 flex flex-col items-center gap-2"
              onClick={() => {
                setNewMessage(p => ({ ...p, to: 'support', type: 'escalation', subject: 'Customer Escalation' }));
                setComposing(true);
              }}
            >
              <span className="text-lg">🚨</span>
              <span className="text-xs">Escalate Issue</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-3 flex flex-col items-center gap-2"
              onClick={() => {
                setNewMessage(p => ({ ...p, to: 'operations', type: 'clarification', subject: 'Process Clarification Needed' }));
                setComposing(true);
              }}
            >
              <span className="text-lg">❓</span>
              <span className="text-xs">Ask for Clarity</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
