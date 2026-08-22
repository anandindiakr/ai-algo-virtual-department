import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useWebSocket } from '../contexts/WebSocketContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Phone, Ticket, Users, TrendingUp, Activity, Clock, Bot, Building } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Stats {
  totalCalls: number;
  activeCalls: number;
  openTickets: number;
  newLeads: number;
  callsToday: number;
}

const departmentColors: Record<string, string> = {
  sales: '#3b82f6',
  support: '#10b981',
  finance: '#f59e0b',
  hr: '#ec4899',
  reception: '#8b5cf6',
};

const languageColors: Record<string, string> = {
  en: '#3b82f6',
  zh: '#ef4444',
  ta: '#10b981',
  hi: '#f59e0b',
  id: '#8b5cf6',
  ms: '#ec4899',
};

export default function Dashboard() {
  const { t } = useLanguage();
  const { stats: wsStats } = useWebSocket();
  const [stats, setStats] = useState<Stats>({
    totalCalls: 0,
    activeCalls: 0,
    openTickets: 0,
    newLeads: 0,
    callsToday: 0,
  });
  const [departmentStats, setDepartmentStats] = useState<any[]>([]);
  const [languageStats, setLanguageStats] = useState<any[]>([]);
  const [hourlyData, setHourlyData] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats
      const statsRes = await fetch('/api/dashboard/stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(prev => ({ ...prev, ...statsData.stats }));
      }

      // Fetch department stats
      const deptRes = await fetch('/api/dashboard/departments');
      if (deptRes.ok) {
        const deptData = await deptRes.json();
        setDepartmentStats(deptData.departments);
      }

      // Fetch language stats
      const langRes = await fetch('/api/dashboard/languages');
      if (langRes.ok) {
        const langData = await langRes.json();
        setLanguageStats(langData.languages);
      }

      // Fetch hourly volume
      const hourlyRes = await fetch('/api/dashboard/hourly-volume');
      if (hourlyRes.ok) {
        const hourlyData = await hourlyRes.json();
        setHourlyData(hourlyData.hourly);
      }

      // Fetch recent activity
      const activityRes = await fetch('/api/dashboard/activity');
      if (activityRes.ok) {
        const activityData = await activityRes.json();
        setRecentActivity(activityData.activities.slice(0, 10));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const statCards = [
    { title: t('dashboard.activeCalls'), value: wsStats?.activeCalls || stats.activeCalls, icon: Phone, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
    { title: t('dashboard.totalCalls'), value: stats.totalCalls, icon: TrendingUp, color: 'text-green-500', bgColor: 'bg-green-500/10' },
    { title: t('dashboard.openTickets'), value: stats.openTickets, icon: Ticket, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
    { title: t('dashboard.newLeads'), value: stats.newLeads, icon: Users, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard.welcome')}</h1>
        <p className="text-muted-foreground mt-1">{t('dashboard.overview')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <p className="text-3xl font-bold mt-2">{card.value}</p>
                </div>
                <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Expert Agents Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            AI Expert Virtual Department Agents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Router Agent */}
            <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20 hover:border-blue-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">Router Agent</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Intelligently routes calls to appropriate departments</p>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-blue-500/20 rounded">Intent Detection</span>
                <span className="text-xs px-2 py-0.5 bg-blue-500/20 rounded">Multi-language</span>
              </div>
            </div>
            
            {/* Smart Accounting & CFO */}
            <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">Smart Accounting & CFO</span>
                <span className="text-xs text-amber-600 bg-amber-500/20 px-2 py-0.5 rounded-full">25+ yrs</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Chartered Accountant & CFO with SFRS/IFRS expertise</p>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-amber-500/20 rounded">GST F5</span>
                <span className="text-xs px-2 py-0.5 bg-amber-500/20 rounded">Financial Statements</span>
                <span className="text-xs px-2 py-0.5 bg-amber-500/20 rounded">Tax</span>
                <span className="text-xs px-2 py-0.5 bg-amber-500/20 rounded">Budgeting</span>
              </div>
            </div>
            
            {/* Smart HR Director */}
            <div className="p-4 bg-pink-500/10 rounded-lg border border-pink-500/20 hover:border-pink-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">Smart HR Director</span>
                <span className="text-xs text-pink-600 bg-pink-500/20 px-2 py-0.5 rounded-full">20+ yrs</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Senior HR Director with Singapore Employment Act expertise</p>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-pink-500/20 rounded">Recruitment</span>
                <span className="text-xs px-2 py-0.5 bg-pink-500/20 rounded">Payroll</span>
                <span className="text-xs px-2 py-0.5 bg-pink-500/20 rounded">Leave</span>
                <span className="text-xs px-2 py-0.5 bg-pink-500/20 rounded">Performance</span>
              </div>
            </div>
            
            {/* Smart Receptionist */}
            <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/20 hover:border-purple-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">Smart Receptionist</span>
                <span className="text-xs text-purple-600 bg-purple-500/20 px-2 py-0.5 rounded-full">15+ yrs</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Executive Assistant with multi-language support</p>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-purple-500/20 rounded">Call Routing</span>
                <span className="text-xs px-2 py-0.5 bg-purple-500/20 rounded">Visitor Mgmt</span>
                <span className="text-xs px-2 py-0.5 bg-purple-500/20 rounded">Calendar</span>
                <span className="text-xs px-2 py-0.5 bg-purple-500/20 rounded">6 Languages</span>
              </div>
            </div>
            
            {/* Smart Sales Director */}
            <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20 hover:border-green-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">Smart Sales Director</span>
                <span className="text-xs text-green-600 bg-green-500/20 px-2 py-0.5 rounded-full">20+ yrs</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">B2B Sales Expert with full pipeline management</p>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-green-500/20 rounded">Lead Qualification</span>
                <span className="text-xs px-2 py-0.5 bg-green-500/20 rounded">CRM</span>
                <span className="text-xs px-2 py-0.5 bg-green-500/20 rounded">Proposals</span>
                <span className="text-xs px-2 py-0.5 bg-green-500/20 rounded">Forecasting</span>
              </div>
            </div>
            
            {/* Smart Customer Success */}
            <div className="p-4 bg-teal-500/10 rounded-lg border border-teal-500/20 hover:border-teal-500/40 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">Smart Customer Success</span>
                <span className="text-xs text-teal-600 bg-teal-500/20 px-2 py-0.5 rounded-full">20+ yrs</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Customer Success & Support Expert</p>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-teal-500/20 rounded">Support Tickets</span>
                <span className="text-xs px-2 py-0.5 bg-teal-500/20 rounded">Health Scores</span>
                <span className="text-xs px-2 py-0.5 bg-teal-500/20 rounded">Renewals</span>
                <span className="text-xs px-2 py-0.5 bg-teal-500/20 rounded">Upsell</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Call Volume */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Hourly Call Volume (Today)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="hour" 
                    tickFormatter={(value) => `${value}:00`}
                    className="text-xs"
                  />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Department Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Calls by Department
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="calls"
                    nameKey="department"
                  >
                    {departmentStats.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={departmentColors[entry.department] || '#8884d8'} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {departmentStats.map((dept) => (
                <div key={dept.department} className="flex items-center gap-1 text-sm">
                  <span 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: departmentColors[dept.department] }}
                  />
                  <span className="capitalize">{dept.department}</span>
                  <span className="text-muted-foreground">({dept.calls})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inter-Department Communication Quick Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            Department Hub — Live Communication
          </CardTitle>
          <CardDescription>
            Send messages, ask for clarity, and collaborate across departments in real time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { icon: '💰', name: 'Finance', dept: 'finance' },
              { icon: '👥', name: 'HR', dept: 'hr' },
              { icon: '📈', name: 'Sales', dept: 'sales' },
              { icon: '🎧', name: 'Support', dept: 'support' },
              { icon: '📞', name: 'Reception', dept: 'reception' },
              { icon: '⚙️', name: 'Operations', dept: 'operations' },
            ].map((d) => (
              <div
                key={d.dept}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-accent/50 hover:bg-accent cursor-pointer transition-colors border border-transparent hover:border-primary/20"
                onClick={() => window.location.href = '/departments'}
              >
                <span className="text-2xl">{d.icon}</span>
                <span className="text-sm font-medium">{d.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Language Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Calls by Language</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {languageStats.map((lang) => (
                <div key={lang.language} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: languageColors[lang.language] }}
                    />
                    <span>{lang.label}</span>
                  </div>
                  <span className="font-medium">{lang.calls}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-auto">
              {recentActivity.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No recent activity</p>
              ) : (
                recentActivity.map((activity, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between p-3 bg-accent/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        activity.type === 'call' && 'bg-blue-500',
                        activity.type === 'ticket' && 'bg-amber-500',
                        activity.type === 'lead' && 'bg-green-500',
                      )} />
                      <div>
                        <p className="text-sm font-medium">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className={cn(
                      'text-xs px-2 py-1 rounded-full capitalize',
                      activity.status === 'active' && 'bg-blue-500/10 text-blue-500',
                      activity.status === 'completed' && 'bg-green-500/10 text-green-500',
                      activity.status === 'open' && 'bg-amber-500/10 text-amber-500',
                      activity.status === 'new' && 'bg-purple-500/10 text-purple-500',
                    )}>
                      {activity.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
