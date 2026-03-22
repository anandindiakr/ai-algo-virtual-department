import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
// Badge not used
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Key, Bell, Shield, Save, Database } from 'lucide-react';

interface Integration {
  name: string;
  enabled: boolean;
  config: Record<string, string>;
}

export default function Settings() {
  const [settings, setSettings] = useState({
    openai: {
      apiKey: '',
      model: 'gpt-4o',
    },
    deepgram: {
      apiKey: '',
    },
    elevenlabs: {
      apiKey: '',
      voiceId: '21m00Tcm4TlvDq8ikWAM',
    },
    notifications: {
      email: true,
      slack: false,
      webhook: '',
    },
    security: {
      requireAuth: true,
      apiKeyRequired: true,
    },
  });

  const [integrations, setIntegrations] = useState<Record<string, Integration>>({
    xero: { name: 'Xero', enabled: false, config: { clientId: '' } },
    talenox: { name: 'Talenox', enabled: false, config: { apiKey: '' } },
    hubspot: { name: 'HubSpot', enabled: false, config: { apiKey: '' } },
    zendesk: { name: 'Zendesk', enabled: false, config: { subdomain: '', apiKey: '' } },
  });

  const [hasChanges, setHasChanges] = useState(false);

  const handleSave = () => {
    // Save to localStorage for demo
    localStorage.setItem('app-settings', JSON.stringify(settings));
    localStorage.setItem('integrations', JSON.stringify(integrations));
    setHasChanges(false);
    alert('Settings saved successfully');
  };

  const updateSettings = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const updateIntegration = (name: string, field: string, value: any) => {
    setIntegrations(prev => ({
      ...prev,
      [name]: {
        ...prev[name],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure system settings and integrations</p>
        </div>
        <Button onClick={handleSave} disabled={!hasChanges}>
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="api" className="w-full">
        <TabsList>
          <TabsTrigger value="api">
            <Key className="w-4 h-4 mr-2" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Database className="w-4 h-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="w-4 h-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>OpenAI Configuration</CardTitle>
              <CardDescription>
                Configure OpenAI API for AI agent responses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">API Key</label>
                <Input
                  type="password"
                  value={settings.openai.apiKey}
                  onChange={(e) => updateSettings('openai', 'apiKey', e.target.value)}
                  placeholder="sk-..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Model</label>
                <select
                  value={settings.openai.model}
                  onChange={(e) => updateSettings('openai', 'model', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  <option value="gpt-4o">GPT-4o</option>
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deepgram Configuration</CardTitle>
              <CardDescription>
                Configure Deepgram for speech-to-text
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">API Key</label>
                <Input
                  type="password"
                  value={settings.deepgram.apiKey}
                  onChange={(e) => updateSettings('deepgram', 'apiKey', e.target.value)}
                  placeholder="Your Deepgram API key"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ElevenLabs Configuration</CardTitle>
              <CardDescription>
                Configure ElevenLabs for text-to-speech
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">API Key</label>
                <Input
                  type="password"
                  value={settings.elevenlabs.apiKey}
                  onChange={(e) => updateSettings('elevenlabs', 'apiKey', e.target.value)}
                  placeholder="Your ElevenLabs API key"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Voice ID</label>
                <Input
                  value={settings.elevenlabs.voiceId}
                  onChange={(e) => updateSettings('elevenlabs', 'voiceId', e.target.value)}
                  placeholder="Voice ID for TTS"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Third-Party Integrations</CardTitle>
              <CardDescription>
                Connect with external services for enhanced functionality
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {Object.entries(integrations).map(([key, integration]) => (
                <div key={key} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{integration.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {key === 'xero' && 'Accounting and invoicing'}
                        {key === 'talenox' && 'HR and payroll management'}
                        {key === 'hubspot' && 'CRM and lead management'}
                        {key === 'zendesk' && 'Customer support ticketing'}
                      </p>
                    </div>
                    <Switch
                      checked={integration.enabled}
                      onCheckedChange={(checked) => updateIntegration(key, 'enabled', checked)}
                    />
                  </div>
                  
                  {integration.enabled && (
                    <div className="space-y-3 pt-3 border-t">
                      {Object.entries(integration.config).map(([configKey, configValue]) => (
                        <div key={configKey} className="space-y-1">
                          <label className="text-sm font-medium capitalize">
                            {configKey.replace(/([A-Z])/g, ' $1').trim()}
                          </label>
                          <Input
                            type={configKey.includes('Key') ? 'password' : 'text'}
                            value={configValue}
                            onChange={(e) =>
                              updateIntegration(key, 'config', {
                                ...integration.config,
                                [configKey]: e.target.value,
                              })
                            }
                            placeholder={`Enter ${configKey}`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>
                Configure how you receive alerts and notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-muted-foreground">
                    Receive email alerts for critical events
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => updateSettings('notifications', 'email', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Slack Notifications</h4>
                  <p className="text-sm text-muted-foreground">
                    Send notifications to Slack channel
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.slack}
                  onCheckedChange={(checked) => updateSettings('notifications', 'slack', checked)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Webhook URL</label>
                <Input
                  value={settings.notifications.webhook}
                  onChange={(e) => updateSettings('notifications', 'webhook', e.target.value)}
                  placeholder="https://hooks.slack.com/services/..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Configure security and access control
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Require Authentication</h4>
                  <p className="text-sm text-muted-foreground">
                    Require login to access the dashboard
                  </p>
                </div>
                <Switch
                  checked={settings.security.requireAuth}
                  onCheckedChange={(checked) => updateSettings('security', 'requireAuth', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">API Key Required</h4>
                  <p className="text-sm text-muted-foreground">
                    Require API key for webhook endpoints
                  </p>
                </div>
                <Switch
                  checked={settings.security.apiKeyRequired}
                  onCheckedChange={(checked) => updateSettings('security', 'apiKeyRequired', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
