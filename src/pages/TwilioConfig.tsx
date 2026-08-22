import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, Webhook, Key, TestTube, Loader2, CheckCircle2, XCircle, Info } from 'lucide-react';
import { toast } from 'sonner';

interface TwilioNumber {
  number: string;
  department: string;
  label: string;
}

interface TwilioConfig {
  accountSid: string;
  authTokenConfigured: boolean;
  webhookUrl: string;
  phoneNumbers: TwilioNumber[];
}

export default function TwilioConfig() {
  const [config, setConfig] = useState<TwilioConfig>({
    accountSid: '',
    authTokenConfigured: false,
    webhookUrl: '',
    phoneNumbers: [],
  });
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        setConfig((prev) => ({ ...prev, ...data.config.twilio }));
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/twilio/test', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setTestResult({ ok: true, message: `Connected to Twilio account "${data.friendlyName}" (${data.status}).` });
        toast.success('Twilio connection successful');
      } else {
        setTestResult({ ok: false, message: data.error || 'Twilio connection failed.' });
        toast.error('Twilio connection failed');
      }
    } catch (error) {
      setTestResult({ ok: false, message: 'Could not reach the server to test Twilio.' });
      toast.error('Twilio connection failed');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Twilio Configuration</h1>
          <p className="text-muted-foreground mt-1">Phone numbers and webhook settings</p>
        </div>
        <Button variant="outline" onClick={handleTestConnection} disabled={isTesting}>
          {isTesting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <TestTube className="w-4 h-4 mr-2" />}
          {isTesting ? 'Testing...' : 'Test Connection'}
        </Button>
      </div>

      <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50 border border-border">
        <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Twilio credentials and numbers are managed via environment variables
          (<code>TWILIO_ACCOUNT_SID</code>, <code>TWILIO_AUTH_TOKEN</code>, <code>TWILIO_PHONE_NUMBER</code>, and the
          optional <code>TWILIO_*_NUMBER</code> department lines). They cannot be edited from this screen — update them in
          your deployment's environment settings.
        </p>
      </div>

      {testResult && (
        <div className={`flex items-start gap-3 p-4 rounded-lg border ${testResult.ok ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          {testResult.ok ? (
            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          )}
          <p className="text-sm">{testResult.message}</p>
        </div>
      )}

      <Tabs defaultValue="credentials" className="w-full">
        <TabsList>
          <TabsTrigger value="credentials">
            <Key className="w-4 h-4 mr-2" />
            Credentials
          </TabsTrigger>
          <TabsTrigger value="numbers">
            <Phone className="w-4 h-4 mr-2" />
            Phone Numbers
          </TabsTrigger>
          <TabsTrigger value="webhook">
            <Webhook className="w-4 h-4 mr-2" />
            Webhook
          </TabsTrigger>
        </TabsList>

        <TabsContent value="credentials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Twilio Credentials</CardTitle>
              <CardDescription>Current server configuration (read-only)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-accent/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Account SID</p>
                  <p className="font-mono mt-1">{config.accountSid || 'Not configured'}</p>
                </div>
                <div className="p-4 bg-accent/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Auth Token</p>
                  <p className="font-mono mt-1 flex items-center gap-2">
                    {config.authTokenConfigured ? (
                      <>
                        <span className="w-2 h-2 bg-green-500 rounded-full" />
                        Configured
                      </>
                    ) : (
                      'Not configured'
                    )}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Found in your Twilio Console dashboard. Set them as environment variables before deploying.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="numbers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Phone Numbers</CardTitle>
              <CardDescription>Numbers configured for each department via environment variables</CardDescription>
            </CardHeader>
            <CardContent>
              {config.phoneNumbers.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  No Twilio numbers configured. Set <code>TWILIO_PHONE_NUMBER</code> (and optional department numbers) in
                  the environment.
                </div>
              ) : (
                <div className="space-y-3">
                  {config.phoneNumbers.map((num, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{num.label}</p>
                        <p className="text-sm text-muted-foreground capitalize">{num.department}</p>
                      </div>
                      <p className="font-mono text-sm">{num.number}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhook" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Configuration</CardTitle>
              <CardDescription>Configure these endpoints in your Twilio Console for each number</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Webhook Base URL</label>
                <div className="p-2 border rounded-md bg-background font-mono text-sm">
                  {config.webhookUrl || 'Not configured — set TWILIO_WEBHOOK_URL'}
                </div>
              </div>

              <div className="bg-accent/50 rounded-lg p-4 space-y-2">
                <h4 className="font-medium">Webhook Endpoints</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Voice Webhook:</span>
                    <code className="bg-background px-2 py-1 rounded">{config.webhookUrl || '…'}/voice</code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status Callback:</span>
                    <code className="bg-background px-2 py-1 rounded">{config.webhookUrl || '…'}/status</code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">SMS Webhook:</span>
                    <code className="bg-background px-2 py-1 rounded">{config.webhookUrl || '…'}/sms</code>
                  </div>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                <h4 className="font-medium text-amber-700 dark:text-amber-400">Important</h4>
                <p className="text-sm text-amber-600 dark:text-amber-300 mt-1">
                  The webhook URL must be publicly accessible, and the server validates Twilio's{' '}
                  <code>X-Twilio-Signature</code> on every request.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
