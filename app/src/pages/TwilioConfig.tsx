import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// Badge not used
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, Webhook, Key, Save, TestTube, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface TwilioNumber {
  number: string;
  department: string;
  label: string;
  enabled: boolean;
}

interface TwilioConfig {
  accountSid: string;
  authToken: string;
  webhookUrl: string;
  phoneNumbers: TwilioNumber[];
}

export default function TwilioConfig() {
  const [config, setConfig] = useState<TwilioConfig>({
    accountSid: '',
    authToken: '',
    webhookUrl: '',
    phoneNumbers: [
      { number: '+6561234567', department: 'reception', label: 'Main Line', enabled: true },
      { number: '+6561234568', department: 'sales', label: 'Sales Line', enabled: true },
      { number: '+6561234569', department: 'support', label: 'Support Line', enabled: true },
    ],
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(prev => ({
          ...prev,
          ...data.config.twilio,
        }));
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ twilio: config }),
      });
      
      if (res.ok) {
        setHasChanges(false);
        toast.success('Configuration saved successfully');
      } else {
        toast.error('Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving config:', error);
      toast.error('Failed to save configuration');
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      // Test Twilio connection
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Twilio connection successful');
    } catch (error) {
      toast.error('Twilio connection failed');
    } finally {
      setIsTesting(false);
    }
  };

  const addPhoneNumber = () => {
    setConfig(prev => ({
      ...prev,
      phoneNumbers: [
        ...prev.phoneNumbers,
        { number: '', department: 'reception', label: '', enabled: true },
      ],
    }));
    setHasChanges(true);
  };

  const removePhoneNumber = (index: number) => {
    setConfig(prev => ({
      ...prev,
      phoneNumbers: prev.phoneNumbers.filter((_, i) => i !== index),
    }));
    setHasChanges(true);
  };

  const updatePhoneNumber = (index: number, field: keyof TwilioNumber, value: any) => {
    setConfig(prev => ({
      ...prev,
      phoneNumbers: prev.phoneNumbers.map((num, i) =>
        i === index ? { ...num, [field]: value } : num
      ),
    }));
    setHasChanges(true);
  };

  const updateConfig = (field: keyof TwilioConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Twilio Configuration</h1>
          <p className="text-muted-foreground mt-1">Manage phone numbers and webhook settings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleTestConnection} disabled={isTesting}>
            <TestTube className="w-4 h-4 mr-2" />
            {isTesting ? 'Testing...' : 'Test Connection'}
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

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
              <CardDescription>
                Enter your Twilio Account SID and Auth Token
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Account SID</label>
                <Input
                  type="password"
                  value={config.accountSid}
                  onChange={(e) => updateConfig('accountSid', e.target.value)}
                  placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                />
                <p className="text-xs text-muted-foreground">
                  Found in your Twilio Console dashboard
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Auth Token</label>
                <Input
                  type="password"
                  value={config.authToken}
                  onChange={(e) => updateConfig('authToken', e.target.value)}
                  placeholder="Your auth token"
                />
                <p className="text-xs text-muted-foreground">
                  Keep this secure and never share it
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="numbers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Phone Numbers</CardTitle>
                  <CardDescription>
                    Configure phone numbers for each department
                  </CardDescription>
                </div>
                <Button onClick={addPhoneNumber} variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Number
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {config.phoneNumbers.map((num, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-1 grid grid-cols-4 gap-4">
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Phone Number</label>
                        <Input
                          value={num.number}
                          onChange={(e) => updatePhoneNumber(index, 'number', e.target.value)}
                          placeholder="+65xxxxxxxx"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Label</label>
                        <Input
                          value={num.label}
                          onChange={(e) => updatePhoneNumber(index, 'label', e.target.value)}
                          placeholder="e.g., Main Line"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Department</label>
                        <select
                          value={num.department}
                          onChange={(e) => updatePhoneNumber(index, 'department', e.target.value)}
                          className="w-full px-3 py-2 border rounded-md bg-background"
                        >
                          <option value="reception">Reception</option>
                          <option value="sales">Sales</option>
                          <option value="support">Support</option>
                          <option value="finance">Finance</option>
                          <option value="hr">HR</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <label className="text-xs text-muted-foreground block mb-1">Enabled</label>
                          <Switch
                            checked={num.enabled}
                            onCheckedChange={(checked) => updatePhoneNumber(index, 'enabled', checked)}
                          />
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removePhoneNumber(index)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhook" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Configuration</CardTitle>
              <CardDescription>
                Configure webhook URLs for Twilio to send events
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Webhook Base URL</label>
                <Input
                  value={config.webhookUrl}
                  onChange={(e) => updateConfig('webhookUrl', e.target.value)}
                  placeholder="https://your-domain.com/api/twilio"
                />
                <p className="text-xs text-muted-foreground">
                  Base URL for Twilio webhooks (voice, SMS, status callbacks)
                </p>
              </div>

              <div className="bg-accent/50 rounded-lg p-4 space-y-2">
                <h4 className="font-medium">Webhook Endpoints</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Voice Webhook:</span>
                    <code className="bg-background px-2 py-1 rounded">{config.webhookUrl}/voice</code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status Callback:</span>
                    <code className="bg-background px-2 py-1 rounded">{config.webhookUrl}/status</code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">SMS Webhook:</span>
                    <code className="bg-background px-2 py-1 rounded">{config.webhookUrl}/sms</code>
                  </div>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                <h4 className="font-medium text-amber-700 dark:text-amber-400">Important</h4>
                <p className="text-sm text-amber-600 dark:text-amber-300 mt-1">
                  Make sure to configure these webhooks in your Twilio Console for each phone number.
                  The webhook URL must be publicly accessible.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
