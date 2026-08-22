import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Key, Bell, Shield, Database, Info } from 'lucide-react';

const ENV_GROUPS: Array<{ icon: any; title: string; description: string; vars: string[] }> = [
  {
    icon: Key,
    title: 'AI Services',
    description: 'Power the agents, speech recognition, and text-to-speech.',
    vars: ['OPENAI_API_KEY', 'DEEPGRAM_API_KEY', 'ELEVENLABS_API_KEY'],
  },
  {
    icon: Database,
    title: 'Supabase Persistence',
    description: 'Persists calls, tickets, leads, documents and prompts across restarts.',
    vars: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Email via Resend and SMS via Twilio for missed calls, leads and escalations.',
    vars: ['RESEND_API_KEY', 'NOTIFY_EMAIL', 'NOTIFY_EMAIL_FROM', 'NOTIFY_SMS'],
  },
  {
    icon: Shield,
    title: 'Login & Security',
    description: 'Dashboard sign-in and session token signing.',
    vars: ['AUTH_USERNAME', 'AUTH_PASSWORD', 'AUTH_SECRET'],
  },
];

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Where each part of the system is configured</p>
      </div>

      <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50 border border-border">
        <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          API keys and credentials are managed as environment variables on the server — they are never stored in the
          browser. Update them in your deployment's environment settings, then restart the server.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ENV_GROUPS.map((group) => (
          <Card key={group.title}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <group.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>{group.title}</CardTitle>
                  <CardDescription>{group.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {group.vars.map((v) => (
                  <code key={v} className="block px-2 py-1 bg-muted rounded font-mono text-xs">
                    {v}
                  </code>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Twilio Numbers</CardTitle>
          <CardDescription>Voice, SMS and department transfer lines</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5">
            {['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER', 'TWILIO_WEBHOOK_URL'].map((v) => (
              <code key={v} className="block px-2 py-1 bg-muted rounded font-mono text-xs">
                {v}
              </code>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            Optional department lines: <code>TWILIO_SALES_NUMBER</code>, <code>TWILIO_SUPPORT_NUMBER</code>,{' '}
            <code>TWILIO_FINANCE_NUMBER</code>, <code>TWILIO_HR_NUMBER</code>. See the Twilio Configuration page to test
            your connection.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
