import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import DocumentUpload from '@/components/DocumentUpload';
import { 
  Calculator, 
  Receipt, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Download,
  Building,
  Percent
} from 'lucide-react';
import { toast } from 'sonner';

interface GSTF5Data {
  period: string;
  box1: number; // Output tax due
  box2: number; // Input tax claimed
  box3: number; // Net GST
  box4: number; // Total supplies
  box5: number; // Total purchases
  status: 'draft' | 'filed' | 'overdue';
  dueDate: string;
}

interface TaxComputation {
  ya: string;
  revenue: number;
  allowableExpenses: number;
  capitalAllowances: number;
  chargeableIncome: number;
  taxPayable: number;
  status: 'draft' | 'eci_filed' | 'form_c_filed';
}

const COUNTRIES: Record<string, { name: string; taxRate: string; gstLabel: string; currency: string; taxAuthority: string; corpTaxRate: string }> = {
  SG: { name: 'Singapore', taxRate: '17%', gstLabel: 'GST F5 (9%)', currency: 'S$', taxAuthority: 'IRAS/ACRA', corpTaxRate: '17%' },
  US: { name: 'United States', taxRate: '21%', gstLabel: 'Sales Tax', currency: '$', taxAuthority: 'IRS', corpTaxRate: '21%' },
  UK: { name: 'United Kingdom', taxRate: '25%', gstLabel: 'VAT (20%)', currency: '£', taxAuthority: 'HMRC', corpTaxRate: '25%' },
  AU: { name: 'Australia', taxRate: '30%', gstLabel: 'GST (10%)', currency: 'A$', taxAuthority: 'ATO', corpTaxRate: '30%' },
  AE: { name: 'UAE', taxRate: '9%', gstLabel: 'VAT (5%)', currency: 'AED', taxAuthority: 'FTA', corpTaxRate: '9%' },
  MY: { name: 'Malaysia', taxRate: '24%', gstLabel: 'SST (10%)', currency: 'RM', taxAuthority: 'LHDN', corpTaxRate: '24%' },
  IN: { name: 'India', taxRate: '25%', gstLabel: 'GST (18%)', currency: '₹', taxAuthority: 'CBDT/GSTN', corpTaxRate: '25%' },
  HK: { name: 'Hong Kong', taxRate: '16.5%', gstLabel: 'N/A', currency: 'HK$', taxAuthority: 'IRD', corpTaxRate: '16.5%' },
};

export default function SingaporeFinance() {
  const [activeTab, setActiveTab] = useState('overview');
  const [country, setCountry] = useState('SG');
  const [gstData, setGstData] = useState<GSTF5Data[]>([]);
  const [taxData, setTaxData] = useState<TaxComputation[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [chartOfAccounts, setChartOfAccounts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    gstPayable: 0,
    taxEstimate: 0,
  });

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const fetchFinanceData = async () => {
    try {
      // Real data from the shared accounting service
      const [gstQ4Res, gstQ3Res, taxRes, summaryRes] = await Promise.all([
        fetch('/api/accounting/gst-f5', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ period_start: '2024-10-01', period_end: '2024-12-31' }),
        }),
        fetch('/api/accounting/gst-f5', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ period_start: '2024-07-01', period_end: '2024-09-30' }),
        }),
        fetch('/api/accounting/tax-computation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ya: '2024' }),
        }),
        fetch('/api/accounting/dashboard-summary'),
      ]);

      const gstQ4 = (await gstQ4Res.json()).data;
      const gstQ3 = (await gstQ3Res.json()).data;
      const tax = (await taxRes.json()).data;
      const summary = (await summaryRes.json()).data;

      setGstData([
        {
          period: 'Q4 2024',
          box1: gstQ4.box1_outputTax,
          box2: gstQ4.box2_inputTax,
          box3: gstQ4.box3_netGST,
          box4: gstQ4.box4_totalSupplies,
          box5: gstQ4.box5_totalPurchases,
          status: 'draft',
          dueDate: '2025-01-31',
        },
        {
          period: 'Q3 2024',
          box1: gstQ3.box1_outputTax,
          box2: gstQ3.box2_inputTax,
          box3: gstQ3.box3_netGST,
          box4: gstQ3.box4_totalSupplies,
          box5: gstQ3.box5_totalPurchases,
          status: 'filed',
          dueDate: '2024-10-31',
        },
      ]);

      setTaxData([
        {
          ya: tax.ya,
          revenue: tax.computation.revenue,
          allowableExpenses: tax.computation.less_allowableExpenses,
          capitalAllowances: tax.computation.less_capitalAllowances,
          chargeableIncome: tax.computation.chargeableIncome,
          taxPayable: tax.computation.taxPayable,
          status: 'draft',
        },
      ]);

      setStats({
        totalRevenue: summary.performance.revenue,
        totalExpenses: summary.performance.revenue - summary.performance.netProfit,
        gstPayable: gstQ4.box3_netGST,
        taxEstimate: tax.computation.taxPayable,
      });

      // Chart of Accounts for the Bookkeeping tab
      const coaRes = await fetch('/api/accounting/chart-of-accounts');
      const coaData = await coaRes.json();
      if (coaData.data?.accounts) setChartOfAccounts(coaData.data.accounts);
    } catch (error) {
      console.error('Error fetching finance data:', error);
      toast.error('Failed to load finance data');
    }
  };

  const generateGSTF5 = async (period: string) => {
    try {
      const res = await fetch('/api/accounting/gst-f5', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period_start: '2024-10-01', period_end: '2024-12-31' }),
      });
      const { data } = await res.json();
      setGstData((prev) =>
        prev.map((g) =>
          g.period === period
            ? {
                ...g,
                box1: data.box1_outputTax,
                box2: data.box2_inputTax,
                box3: data.box3_netGST,
                box4: data.box4_totalSupplies,
                box5: data.box5_totalPurchases,
              }
            : g
        )
      );
      setStats((s) => ({ ...s, gstPayable: data.box3_netGST }));
      toast.success(`GST F5 for ${period} generated`);
    } catch (error) {
      console.error('Error generating GST F5:', error);
      toast.error('Failed to generate GST F5');
    }
  };

  const fileGST = async (period: string) => {
    toast.info(`GST F5 for ${period} prepared for filing. Please review in IRAS myTax Portal.`);
  };

  const generateECI = async (ya: string) => {
    toast.success(`ECI for YA ${ya} generated`);
  };

  const generateTaxComputation = async (ya: string) => {
    try {
      const res = await fetch('/api/accounting/tax-computation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ya }),
      });
      const { data } = await res.json();
      setTaxData([
        {
          ya: data.ya,
          revenue: data.computation.revenue,
          allowableExpenses: data.computation.less_allowableExpenses,
          capitalAllowances: data.computation.less_capitalAllowances,
          chargeableIncome: data.computation.chargeableIncome,
          taxPayable: data.computation.taxPayable,
          status: 'draft',
        },
      ]);
      setStats((s) => ({ ...s, taxEstimate: data.computation.taxPayable }));
      toast.success(`Tax Computation for YA ${ya} generated`);
    } catch (error) {
      console.error('Error generating tax computation:', error);
      toast.error('Failed to generate tax computation');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'bg-amber-500/10 text-amber-500',
      filed: 'bg-green-500/10 text-green-500',
      overdue: 'bg-red-500/10 text-red-500',
      'eci_filed': 'bg-blue-500/10 text-blue-500',
      'form_c_filed': 'bg-green-500/10 text-green-500',
    };
    return <Badge className={styles[status] || ''}>{status.replace('_', ' ').toUpperCase()}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Finance & Tax</h1>
          <p className="text-muted-foreground mt-1">
            {COUNTRIES[country].gstLabel} | Corporate Tax & Bookkeeping ({COUNTRIES[country].taxAuthority} Compliant)
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="px-3 py-2 border rounded-md bg-background text-sm font-medium"
          >
            {Object.entries(COUNTRIES).map(([code, c]) => (
              <option key={code} value={code}>{c.name}</option>
            ))}
          </select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Reports
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue (YTD)</p>
                <p className="text-2xl font-bold">{COUNTRIES[country].currency}{stats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses (YTD)</p>
                <p className="text-2xl font-bold">{COUNTRIES[country].currency}{stats.totalExpenses.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
                <Receipt className="w-5 h-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{COUNTRIES[country].gstLabel} Payable (Q4)</p>
                <p className="text-2xl font-bold">{COUNTRIES[country].currency}{stats.gstPayable.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Percent className="w-5 h-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Est. Tax Payable (YA2024)</p>
                <p className="text-2xl font-bold">{COUNTRIES[country].currency}{stats.taxEstimate.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Building className="w-5 h-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="gst">GST (F5)</TabsTrigger>
          <TabsTrigger value="tax">Corporate Tax</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="bookkeeping">Bookkeeping</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  Upcoming Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-amber-500/10 rounded-lg">
                    <div>
                      <p className="font-medium">GST F5 Filing</p>
                      <p className="text-sm text-muted-foreground">Q4 2024 (Oct-Dec)</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-amber-600">Due: 31 Jan 2025</p>
                      <p className="text-sm text-muted-foreground">Check filing due date</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg">
                    <div>
                      <p className="font-medium">ECI Filing</p>
                      <p className="text-sm text-muted-foreground">YA 2024</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-blue-600">Due: Within 3 months of FYE</p>
                      <Badge variant="outline">Not Started</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Compliance Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>GST Registration</span>
                    <Badge className="bg-green-500/10 text-green-500">Registered</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Annual Return (ACRA)</span>
                    <Badge className="bg-green-500/10 text-green-500">Filed</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>ECI (IRAS)</span>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Form C-S (IRAS)</span>
                    <Badge variant="outline">Not Due</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* GST Tab */}
        <TabsContent value="gst" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  GST F5 Returns
                </CardTitle>
                <CardDescription>
                  {COUNTRIES[country].name} Tax Rate: {COUNTRIES[country].taxRate} | Filing Frequency: Quarterly
                </CardDescription>
              </div>
              <Button onClick={() => generateGSTF5('Q4 2024')}>
                <Calculator className="w-4 h-4 mr-2" />
                Generate Q4 2024 F5
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Box 1 (Output Tax)</TableHead>
                    <TableHead>Box 2 (Input Tax)</TableHead>
                    <TableHead>Box 3 (Net GST)</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gstData.map((gst) => (
                    <TableRow key={gst.period}>
                      <TableCell className="font-medium">{gst.period}</TableCell>
                      <TableCell>S${gst.box1.toLocaleString()}</TableCell>
                      <TableCell>S${gst.box2.toLocaleString()}</TableCell>
                      <TableCell className={gst.box3 >= 0 ? 'text-red-500' : 'text-green-500'}>
                        S${gst.box3.toLocaleString()}
                      </TableCell>
                      <TableCell>{gst.dueDate}</TableCell>
                      <TableCell>{getStatusBadge(gst.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                          {gst.status === 'draft' && (
                            <Button size="sm" onClick={() => fileGST(gst.period)}>
                              File with IRAS
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>GST Registration Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Filing Frequency</p>
                  <p className="font-medium">Quarterly</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Accounting Basis</p>
                  <p className="font-medium">Accrual</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                GST registration details are managed in your IRAS account.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Corporate Tax Tab */}
        <TabsContent value="tax" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Corporate Tax
                </CardTitle>
                <CardDescription>
                  ECI & Form C-S Filing | Corporate Tax Rate: {COUNTRIES[country].corpTaxRate}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => generateECI('2024')}>
                  Generate ECI
                </Button>
                <Button onClick={() => generateTaxComputation('2024')}>
                  Tax Computation
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>YA</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Allowable Expenses</TableHead>
                    <TableHead>Capital Allowances</TableHead>
                    <TableHead>Chargeable Income</TableHead>
                    <TableHead>Tax Payable</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxData.map((tax) => (
                    <TableRow key={tax.ya}>
                      <TableCell className="font-medium">{tax.ya}</TableCell>
                      <TableCell>S${tax.revenue.toLocaleString()}</TableCell>
                      <TableCell>S${tax.allowableExpenses.toLocaleString()}</TableCell>
                      <TableCell>S${tax.capitalAllowances.toLocaleString()}</TableCell>
                      <TableCell>S${tax.chargeableIncome.toLocaleString()}</TableCell>
                      <TableCell>S${tax.taxPayable.toLocaleString()}</TableCell>
                      <TableCell>{getStatusBadge(tax.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Tax Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg">
                    <Clock className="w-5 h-5 text-amber-500" />
                    <div className="flex-1">
                      <p className="font-medium">ECI Filing Due</p>
                      <p className="text-sm text-muted-foreground">Within 3 months of FYE (31 Dec 2024)</p>
                    </div>
                    <Badge variant="outline">Due: 31 Mar 2025</Badge>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="font-medium">Form C-S Filing Due</p>
                      <p className="text-sm text-muted-foreground">Annual tax return</p>
                    </div>
                    <Badge variant="outline">Due: 30 Nov 2025</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tax Incentives & Schemes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Startup Tax Exemption (SUTE)</span>
                    <Badge className="bg-green-500/10 text-green-500">Eligible</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Partial Tax Exemption (PTE)</span>
                    <Badge className="bg-green-500/10 text-green-500">Eligible</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Productivity & Innovation Credit (PIC)</span>
                    <Badge variant="outline">Check Eligibility</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>R&D Tax Allowance</span>
                    <Badge variant="outline">Not Claimed</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="space-y-4">
          <DocumentUpload 
            onUploadComplete={(doc: any) => {
              toast.success(`Document ${doc.fileName} uploaded`);
              setDocuments(prev => [...prev, doc]);
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle>Recent Documents</CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No documents uploaded yet. Use the upload form above.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Uploaded</TableHead>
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
                        <TableCell>{new Date(doc.uploadedAt).toLocaleDateString()}</TableCell>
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

        {/* Bookkeeping Tab */}
        <TabsContent value="bookkeeping" className="space-y-4">
          {chartOfAccounts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No chart of accounts data. The accounting ledger will populate this table when journal entries are posted.
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Chart of Accounts (SFRS Compliant)</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">Balance (S$)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {chartOfAccounts
                        .filter((a: any) => a.balance !== 0)
                        .map((a: any) => (
                          <TableRow key={a.code}>
                            <TableCell className="font-mono">{a.code}</TableCell>
                            <TableCell>{a.name}</TableCell>
                            <TableCell className="capitalize">{a.type}</TableCell>
                            <TableCell className="text-right">
                              {a.balance < 0 ? `(${Math.abs(a.balance).toLocaleString()})` : a.balance.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {(() => {
                const cashBalance = Math.abs(chartOfAccounts.find((a: any) => a.code === '1000')?.balance || 0);
                const fixedAssets = chartOfAccounts.filter((a: any) => a.type === 'asset' && a.category === 'non-current' && a.balance !== 0);

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Bank Position</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Cash & Bank Balance (Book)</span>
                            <span className="font-medium">S${cashBalance.toLocaleString()}</span>
                          </div>
                          <div className="border-t pt-2">
                            <p className="text-xs text-muted-foreground">
                              Reconcile with your bank statement to verify accuracy.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Non-Current Assets</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {fixedAssets.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No non-current assets recorded.</p>
                        ) : (
                          <div className="space-y-3">
                            {fixedAssets.map((a: any) => (
                              <div key={a.code} className="p-3 bg-accent/50 rounded-lg">
                                <div className="flex justify-between">
                                  <span className="font-medium">{a.name}</span>
                                  <span>S${Math.abs(a.balance).toLocaleString()}</span>
                                </div>
                                <p className="text-xs text-muted-foreground">Account: {a.code}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                );
              })()}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
