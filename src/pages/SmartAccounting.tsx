import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import DocumentUpload from '@/components/DocumentUpload';
import { 
  Calculator, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Download,
  Building,
  Percent,
  BarChart3,
  Wallet,
  FileText,
  Briefcase,
  ArrowRightLeft,
  LineChart,
  DollarSign,
  Target
} from 'lucide-react';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardSummary {
  financialSnapshot: {
    cash: number;
    accountsReceivable: number;
    accountsPayable: number;
    workingCapital: number;
  };
  performance: {
    revenue: number;
    grossProfit: number;
    grossMargin: string;
    ebitda: number;
    ebitdaMargin: string;
    netProfit: number;
    netMargin: string;
  };
  keyMetrics: {
    currentRatio: string;
    quickRatio: string;
    dso: string;
    runway: string;
  };
  alerts: Array<{ type: string; message: string }>;
}

interface BalanceSheet {
  assets: {
    current: { items: any[]; total: number };
    nonCurrent: { items: any[]; total: number };
    total: number;
  };
  liabilities: {
    current: { items: any[]; total: number };
    nonCurrent: { items: any[]; total: number };
    total: number;
  };
  equity: { items: any[]; total: number };
  balanced: boolean;
}

interface ProfitLoss {
  revenue: { total: number; byProduct?: Record<string, number> };
  cogs: { total: number };
  grossProfit: { amount: number; margin: string };
  operatingExpenses: Record<string, number>;
  ebitda: { amount: number; margin: string };
  ebit: { amount: number; margin: string };
  netProfit: { amount: number; margin: string };
}

export default function SmartAccounting() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null);
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheet | null>(null);
  const [profitLoss, setProfitLoss] = useState<ProfitLoss | null>(null);
  const [ratios, setRatios] = useState<any>(null);
  const [productProfitability, setProductProfitability] = useState<any[]>([]);
  const [cashFlowForecast, setCashFlowForecast] = useState<any>(null);
  const [budgetVariance, setBudgetVariance] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('2024-12');
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
    fetchBalanceSheet();
    fetchProfitLoss();
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [ratioRes, productRes, cashRes, varianceRes] = await Promise.all([
        fetch('/api/accounting/ratio-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ as_of_date: '2024-12-31', ratios: ['all'] }),
        }),
        fetch('/api/accounting/product-profitability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ period_start: '2024-01-01', period_end: '2024-12-31', include_overhead_allocation: true }),
        }),
        fetch('/api/accounting/cash-flow-forecast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ start_week: '2025-01-06' }),
        }),
        fetch('/api/accounting/variance-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ period: '2024-12', compare_to: 'budget', threshold_percent: 1 }),
        }),
      ]);
      const ratioData = (await ratioRes.json()).data;
      const productData = (await productRes.json()).data;
      const cashData = (await cashRes.json()).data;
      const varianceData = (await varianceRes.json()).data;
      if (ratioData) setRatios(ratioData.ratios);
      if (productData) setProductProfitability(productData.products || []);
      if (cashData) setCashFlowForecast(cashData);
      if (varianceData) setBudgetVariance(varianceData.variances || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/accounting/dashboard-summary');
      const data = await response.json();
      if (data.success) {
        setDashboardData(data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const fetchBalanceSheet = async () => {
    try {
      const response = await fetch('/api/accounting/balance-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ as_of_date: '2024-12-31', format: 'detailed' })
      });
      const data = await response.json();
      if (data.success) {
        setBalanceSheet(data.data);
      }
    } catch (error) {
      console.error('Error fetching balance sheet:', error);
    }
  };

  const fetchProfitLoss = async () => {
    try {
      const response = await fetch('/api/accounting/profit-loss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          period_start: '2024-01-01', 
          period_end: '2024-12-31',
          by_segment: true,
          by_product: true
        })
      });
      const data = await response.json();
      if (data.success) {
        setProfitLoss(data.data);
      }
    } catch (error) {
      console.error('Error fetching P&L:', error);
    }
  };

  const generateRatioAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/accounting/ratio-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ as_of_date: '2024-12-31', ratios: ['all'] })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Ratio analysis generated');
      }
    } catch (error) {
      toast.error('Failed to generate ratio analysis');
    } finally {
      setLoading(false);
    }
  };

  const generateBoardPack = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/accounting/board-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period: '2024-12' })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Board pack generated successfully');
      }
    } catch (error) {
      toast.error('Failed to generate board pack');
    } finally {
      setLoading(false);
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'info': return <Clock className="w-4 h-4 text-blue-500" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Smart Accounting & CFO</h1>
          <p className="text-muted-foreground mt-1">
            Complete Financial Management - Bookkeeping, Reporting & Strategic Analysis
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateBoardPack} disabled={loading}>
            <Briefcase className="w-4 h-4 mr-2" />
            Generate Board Pack
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Reports
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Cash Position</p>
                  <p className="text-2xl font-bold">S${dashboardData.financialSnapshot.cash.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-green-500" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Runway: {dashboardData.keyMetrics.runway}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Revenue (YTD)</p>
                  <p className="text-2xl font-bold">S${dashboardData.performance.revenue.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                </div>
              </div>

            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Net Profit</p>
                  <p className="text-2xl font-bold">S${dashboardData.performance.netProfit.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-purple-500" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Margin: {dashboardData.performance.netMargin}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">EBITDA</p>
                  <p className="text-2xl font-bold">S${dashboardData.performance.ebitda.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-amber-500" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Margin: {dashboardData.performance.ebitdaMargin}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alerts */}
      {dashboardData?.alerts && dashboardData.alerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dashboardData.alerts.map((alert, index) => (
            <div key={index} className={`flex items-center gap-3 p-4 rounded-lg ${
              alert.type === 'warning' ? 'bg-amber-500/10' :
              alert.type === 'success' ? 'bg-green-500/10' : 'bg-blue-500/10'
            }`}>
              {getAlertIcon(alert.type)}
              <span className="text-sm">{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-6">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="financials">Financial Statements</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
          <TabsTrigger value="tax">Tax & GST</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Working Capital */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5" />
                  Working Capital
                </CardTitle>
              </CardHeader>
              <CardContent>
                {dashboardData && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Current Assets</span>
                      <span className="font-medium">S${(dashboardData.financialSnapshot.cash + dashboardData.financialSnapshot.accountsReceivable).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Current Liabilities</span>
                      <span className="font-medium">S${dashboardData.financialSnapshot.accountsPayable.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Net Working Capital</span>
                      <span className="font-bold text-lg">S${dashboardData.financialSnapshot.workingCapital.toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="p-3 bg-accent/50 rounded-lg text-center">
                        <p className="text-sm text-muted-foreground">Current Ratio</p>
                        <p className="text-xl font-bold">{dashboardData.keyMetrics.currentRatio}</p>
                      </div>
                      <div className="p-3 bg-accent/50 rounded-lg text-center">
                        <p className="text-sm text-muted-foreground">Quick Ratio</p>
                        <p className="text-xl font-bold">{dashboardData.keyMetrics.quickRatio}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="w-5 h-5" />
                  Performance Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                {dashboardData && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Gross Profit</p>
                        <p className="text-lg font-medium">S${dashboardData.performance.grossProfit.toLocaleString()}</p>
                        <p className="text-xs text-green-500">{dashboardData.performance.grossMargin}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">EBITDA</p>
                        <p className="text-lg font-medium">S${dashboardData.performance.ebitda.toLocaleString()}</p>
                        <p className="text-xs text-green-500">{dashboardData.performance.ebitdaMargin}</p>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground">Net Profit</p>
                      <p className="text-2xl font-bold">S${dashboardData.performance.netProfit.toLocaleString()}</p>
                      <p className="text-xs text-green-500">{dashboardData.performance.netMargin} margin</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={() => setActiveTab('financials')}>
                  <FileText className="w-6 h-6" />
                  <span>View P&L</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={() => setActiveTab('financials')}>
                  <Building className="w-6 h-6" />
                  <span>Balance Sheet</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={generateRatioAnalysis}>
                  <BarChart3 className="w-6 h-6" />
                  <span>Ratio Analysis</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={() => setActiveTab('forecasting')}>
                  <Target className="w-6 h-6" />
                  <span>Budget vs Actual</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Statements Tab */}
        <TabsContent value="financials" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-4 items-center">
              <Label>Period:</Label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024-12">Dec 2024</SelectItem>
                  <SelectItem value="2024-11">Nov 2024</SelectItem>
                  <SelectItem value="2024-q4">Q4 2024</SelectItem>
                  <SelectItem value="2024-fy">FY 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export Excel
              </Button>
              <Button variant="outline">
                <FileText className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Balance Sheet */}
            <Card>
              <CardHeader>
                <CardTitle>Balance Sheet (Simplified)</CardTitle>
                <CardDescription>As of 31 December 2024</CardDescription>
              </CardHeader>
              <CardContent>
                {balanceSheet && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Assets</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Current Assets</span>
                          <span>S${balanceSheet.assets.current.total.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Non-Current Assets</span>
                          <span>S${balanceSheet.assets.nonCurrent.total.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between font-medium pt-1 border-t">
                          <span>Total Assets</span>
                          <span>S${balanceSheet.assets.total.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="font-medium mb-2">Liabilities</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Current Liabilities</span>
                          <span>S${balanceSheet.liabilities.current.total.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Non-Current Liabilities</span>
                          <span>S${balanceSheet.liabilities.nonCurrent.total.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between font-medium pt-1 border-t">
                          <span>Total Liabilities</span>
                          <span>S${balanceSheet.liabilities.total.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <div className="flex justify-between font-medium">
                        <span>Total Equity</span>
                        <span>S${balanceSheet.equity.total.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className={`p-2 rounded text-center text-sm ${balanceSheet.balanced ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
                      {balanceSheet.balanced ? '✓ Balanced' : '✗ Not Balanced'}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Profit & Loss */}
            <Card>
              <CardHeader>
                <CardTitle>Profit & Loss (Simplified)</CardTitle>
                <CardDescription>For the period 1 Jan - 31 Dec 2024</CardDescription>
              </CardHeader>
              <CardContent>
                {profitLoss && (
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Revenue</span>
                      <span className="font-medium">S${profitLoss.revenue.total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cost of Goods Sold</span>
                      <span>S${profitLoss.cogs.total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-medium pt-1 border-t">
                      <span>Gross Profit</span>
                      <span>S${profitLoss.grossProfit.amount.toLocaleString()} ({profitLoss.grossProfit.margin})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Operating Expenses</span>
                      <span>S${Object.values(profitLoss.operatingExpenses).reduce((a, b) => a + b, 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-medium pt-1 border-t">
                      <span>EBITDA</span>
                      <span>S${profitLoss.ebitda.amount.toLocaleString()} ({profitLoss.ebitda.margin})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Depreciation</span>
                      <span>S${profitLoss.operatingExpenses.depreciation?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between font-medium pt-1 border-t">
                      <span>EBIT</span>
                      <span>S${profitLoss.ebit.amount.toLocaleString()} ({profitLoss.ebit.margin})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Interest & Tax</span>
                      <span>S${(profitLoss.ebit.amount - profitLoss.netProfit.amount).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg pt-2 border-t-2">
                      <span>Net Profit</span>
                      <span className="text-green-600">S${profitLoss.netProfit.amount.toLocaleString()} ({profitLoss.netProfit.margin})</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Liquidity Ratios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Current Ratio</span>
                    <Badge variant="outline">{ratios?.liquidity?.currentRatio ?? '—'}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Quick Ratio</span>
                    <Badge variant="outline">{ratios?.liquidity?.quickRatio ?? '—'}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Cash Ratio</span>
                    <Badge variant="outline">{ratios?.liquidity?.cashRatio ?? '—'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Profitability Ratios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Gross Margin</span>
                    <Badge className="bg-green-500/10 text-green-500">{ratios?.profitability?.grossMargin ?? '—'}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Operating Margin</span>
                    <Badge className="bg-green-500/10 text-green-500">{ratios?.profitability?.operatingMargin ?? '—'}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Net Margin</span>
                    <Badge className="bg-green-500/10 text-green-500">{ratios?.profitability?.netMargin ?? '—'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Efficiency Ratios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Asset Turnover</span>
                    <Badge variant="outline">{ratios?.efficiency?.assetTurnover ? `${ratios.efficiency.assetTurnover}x` : '—'}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">DSO</span>
                    <Badge variant="outline">{ratios?.efficiency?.dso ?? '—'}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Inventory Turnover</span>
                    <Badge variant="outline">{ratios?.efficiency?.inventoryTurnover ? `${ratios.efficiency.inventoryTurnover}x` : '—'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Product Profitability Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Gross Profit</TableHead>
                    <TableHead className="text-right">Gross Margin</TableHead>
                    <TableHead className="text-right">Net Profit</TableHead>
                    <TableHead className="text-right">Net Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productProfitability.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-6">
                        No product data available
                      </TableCell>
                    </TableRow>
                  ) : (
                    productProfitability.map((product) => (
                      <TableRow key={product.name}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="text-right">S${product.revenue.toLocaleString()}</TableCell>
                        <TableCell className="text-right">S${product.grossProfit.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <Badge className="bg-green-500/10 text-green-500">{product.grossMargin}</Badge>
                        </TableCell>
                        <TableCell className="text-right">S${product.netProfit.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <Badge className="bg-green-500/10 text-green-500">{product.netMargin}</Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Forecasting Tab */}
        <TabsContent value="forecasting" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>13-Week Cash Flow Forecast</CardTitle>
                <CardDescription>Starting from current week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-accent/50 rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Opening Balance</p>
                      <p className="text-lg font-bold">S${(cashFlowForecast?.weeks?.[0]?.openingBalance ?? 0).toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-accent/50 rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Min Balance</p>
                      <p className="text-lg font-bold text-amber-500">S${(cashFlowForecast?.minimumBalance ?? 0).toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-accent/50 rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Avg Balance</p>
                      <p className="text-lg font-bold text-green-500">S${(cashFlowForecast?.averageBalance ?? 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={cashFlowForecast?.weeks ?? []}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Bar dataKey="closingBalance" fill="#10b981" name="Closing Balance" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>12-Month Rolling Forecast</CardTitle>
                <CardDescription>Scenario: Base Case</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(() => {
                    const weeks = cashFlowForecast?.weeks || [];
                    if (weeks.length === 0) {
                      return <p className="text-sm text-muted-foreground text-center py-8">No forecast data available.</p>;
                    }
                    return (
                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-4">
                          <div className="p-3 bg-accent/50 rounded-lg text-center">
                            <p className="text-xs text-muted-foreground">Weeks</p>
                            <p className="text-lg font-bold">{weeks.length}</p>
                          </div>
                          <div className="p-3 bg-accent/50 rounded-lg text-center">
                            <p className="text-xs text-muted-foreground">Min Balance</p>
                            <p className="text-lg font-bold">S${(cashFlowForecast.minimumBalance ?? 0).toLocaleString()}</p>
                          </div>
                          <div className="p-3 bg-accent/50 rounded-lg text-center">
                            <p className="text-xs text-muted-foreground">Avg Balance</p>
                            <p className="text-lg font-bold">S${(cashFlowForecast.averageBalance ?? 0).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Budget vs Actual</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Budget</TableHead>
                    <TableHead className="text-right">Actual</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                    <TableHead className="text-right">%</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budgetVariance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-6">
                        No budget variance data available
                      </TableCell>
                    </TableRow>
                  ) : (
                    budgetVariance.map((v) => {
                      const favorable = v.variance > 0;
                      return (
                        <TableRow key={v.item}>
                          <TableCell>{v.item}</TableCell>
                          <TableCell className="text-right">S${v.budget.toLocaleString()}</TableCell>
                          <TableCell className="text-right">S${v.actual.toLocaleString()}</TableCell>
                          <TableCell className={`text-right ${favorable ? 'text-green-500' : 'text-red-500'}`}>
                            {favorable ? '+' : ''}S${v.variance.toLocaleString()}
                          </TableCell>
                          <TableCell className={`text-right ${favorable ? 'text-green-500' : 'text-red-500'}`}>
                            {v.variancePercent > 0 ? '+' : ''}{v.variancePercent}%
                          </TableCell>
                          <TableCell>
                            <Badge className={favorable ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}>
                              {favorable ? 'Favorable' : 'Unfavorable'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tax & GST Tab */}
        <TabsContent value="tax" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Percent className="w-5 h-5" />
                  GST F5 Return (Q4 2024)
                </CardTitle>
                <CardDescription>GST Rate: 9% | Due: 31 Jan 2025</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Box 1: Output Tax</p>
                      <p className="text-lg font-medium">S$9,000</p>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Box 2: Input Tax</p>
                      <p className="text-lg font-medium">S$4,500</p>
                    </div>
                  </div>
                  <div className="p-4 bg-amber-500/10 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Box 3: Net GST Payable</span>
                      <span className="text-xl font-bold text-amber-600">S$4,500</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button className="flex-1">
                      <Calculator className="w-4 h-4 mr-2" />
                      Generate F5
                    </Button>
                    <Button variant="outline" className="flex-1">
                      File with IRAS
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Corporate Tax (YA 2024)
                </CardTitle>
                <CardDescription>Tax Rate: 17%</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Revenue</span>
                    <span>S$500,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Allowable Expenses</span>
                    <span className="text-green-500">-S$300,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Capital Allowances</span>
                    <span className="text-green-500">-S$50,000</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-medium">
                    <span>Chargeable Income</span>
                    <span>S$150,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax @ 17%</span>
                    <span>S$25,500</span>
                  </div>
                  <div className="flex justify-between text-green-600">
                    <span className="text-muted-foreground">Less: Tax Exemptions</span>
                    <span>-S$42,500</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Tax Payable</span>
                    <span className="text-green-600">S$0</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Tax Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-amber-500/10 rounded-lg">
                  <Clock className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="font-medium">GST F5 Filing</p>
                    <p className="text-sm text-muted-foreground">Due: 31 Jan 2025</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-500/10 rounded-lg">
                  <Clock className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium">ECI Filing</p>
                    <p className="text-sm text-muted-foreground">Due: 31 Mar 2025</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium">Form C-S</p>
                    <p className="text-sm text-muted-foreground">Due: 30 Nov 2025</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="space-y-4">
          <DocumentUpload 
            onUploadComplete={(doc: any) => {
              toast.success(`Document ${doc.fileName} uploaded and processed`);
              setDocuments(prev => [...prev, doc]);
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle>Recent Documents</CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No documents uploaded yet</p>
                  <p className="text-sm text-muted-foreground">Upload invoices, receipts, or bank statements</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Extracted Data</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">{doc.fileName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{doc.documentType}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            doc.status === 'processed' 
                              ? 'bg-green-500/10 text-green-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }>
                            {doc.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {doc.extractedData && (
                            <div className="text-sm text-muted-foreground">
                              {doc.extractedData.vendor && <div>Vendor: {doc.extractedData.vendor}</div>}
                              {doc.extractedData.amount && <div>Amount: S${doc.extractedData.amount}</div>}
                              {doc.extractedData.gstAmount && <div>GST: S${doc.extractedData.gstAmount}</div>}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
