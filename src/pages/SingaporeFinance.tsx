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

export default function SingaporeFinance() {
  const [activeTab, setActiveTab] = useState('overview');
  const [gstData, setGstData] = useState<GSTF5Data[]>([]);
  const [taxData, setTaxData] = useState<TaxComputation[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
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
    // Mock data - in production, fetch from API
    setGstData([
      {
        period: 'Q4 2024',
        box1: 9000,
        box2: 4500,
        box3: 4500,
        box4: 100000,
        box5: 50000,
        status: 'draft',
        dueDate: '2025-01-31',
      },
      {
        period: 'Q3 2024',
        box1: 8100,
        box2: 4050,
        box3: 4050,
        box4: 90000,
        box5: 45000,
        status: 'filed',
        dueDate: '2024-10-31',
      },
    ]);

    setTaxData([
      {
        ya: '2024',
        revenue: 500000,
        allowableExpenses: 300000,
        capitalAllowances: 50000,
        chargeableIncome: 150000,
        taxPayable: 25500,
        status: 'draft',
      },
    ]);

    setStats({
      totalRevenue: 500000,
      totalExpenses: 300000,
      gstPayable: 4500,
      taxEstimate: 25500,
    });
  };

  const generateGSTF5 = async (period: string) => {
    toast.success(`GST F5 for ${period} generated`);
  };

  const fileGST = async (period: string) => {
    toast.info(`GST F5 for ${period} prepared for filing. Please review in IRAS myTax Portal.`);
  };

  const generateECI = async (ya: string) => {
    toast.success(`ECI for YA ${ya} generated`);
  };

  const generateTaxComputation = async (ya: string) => {
    toast.success(`Tax Computation for YA ${ya} generated`);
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
          <h1 className="text-3xl font-bold">Singapore Finance & Tax</h1>
          <p className="text-muted-foreground mt-1">
            GST, Corporate Tax & Bookkeeping (IRAS/ACRA Compliant)
          </p>
        </div>
        <div className="flex gap-2">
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
                <p className="text-2xl font-bold">S${stats.totalRevenue.toLocaleString()}</p>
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
                <p className="text-2xl font-bold">S${stats.totalExpenses.toLocaleString()}</p>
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
                <p className="text-sm text-muted-foreground">GST Payable (Q4)</p>
                <p className="text-2xl font-bold">S${stats.gstPayable.toLocaleString()}</p>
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
                <p className="text-2xl font-bold">S${stats.taxEstimate.toLocaleString()}</p>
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
                      <p className="text-sm text-muted-foreground">15 days remaining</p>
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
                  Current GST Rate: 9% | Filing Frequency: Quarterly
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
                  <p className="text-sm text-muted-foreground">GST Registration Number</p>
                  <p className="font-medium">M9037XXXX</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Effective Date</p>
                  <p className="font-medium">1 Jan 2020</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Filing Frequency</p>
                  <p className="font-medium">Quarterly</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Accounting Basis</p>
                  <p className="font-medium">Accrual</p>
                </div>
              </div>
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
                  ECI & Form C-S Filing | Corporate Tax Rate: 17%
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
          <Card>
            <CardHeader>
              <CardTitle>Chart of Accounts (SFRS Compliant)</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account Code</TableHead>
                    <TableHead>Account Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Balance (S$)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono">1000</TableCell>
                    <TableCell>Cash at Bank (DBS)</TableCell>
                    <TableCell>Asset</TableCell>
                    <TableCell className="text-right">125,000.00</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">1100</TableCell>
                    <TableCell>Accounts Receivable</TableCell>
                    <TableCell>Asset</TableCell>
                    <TableCell className="text-right">45,000.00</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">1500</TableCell>
                    <TableCell>Office Equipment</TableCell>
                    <TableCell>Fixed Asset</TableCell>
                    <TableCell className="text-right">25,000.00</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">2000</TableCell>
                    <TableCell>Accounts Payable</TableCell>
                    <TableCell>Liability</TableCell>
                    <TableCell className="text-right">(18,000.00)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">2500</TableCell>
                    <TableCell>GST Payable</TableCell>
                    <TableCell>Liability</TableCell>
                    <TableCell className="text-right">(4,500.00)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">3000</TableCell>
                    <TableCell>Share Capital</TableCell>
                    <TableCell>Equity</TableCell>
                    <TableCell className="text-right">(100,000.00)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">4000</TableCell>
                    <TableCell>Revenue</TableCell>
                    <TableCell>Income</TableCell>
                    <TableCell className="text-right">(500,000.00)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">5000</TableCell>
                    <TableCell>Operating Expenses</TableCell>
                    <TableCell>Expense</TableCell>
                    <TableCell className="text-right">300,000.00</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Bank Reconciliation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bank Statement Balance (31 Dec 2024)</span>
                    <span className="font-medium">S$125,000.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Book Balance</span>
                    <span className="font-medium">S$125,000.00</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="font-medium">Difference</span>
                    <span className="font-medium text-green-500">S$0.00 (Reconciled)</span>
                  </div>
                  <Button className="w-full">
                    <Calculator className="w-4 h-4 mr-2" />
                    Run Reconciliation
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fixed Assets Register</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-accent/50 rounded-lg">
                    <div className="flex justify-between">
                      <span className="font-medium">Laptop Computers</span>
                      <span>S$12,000.00</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Purchased: 15 Jan 2024 | CA Rate: 100% (1-year write-off)
                    </p>
                  </div>
                  <div className="p-3 bg-accent/50 rounded-lg">
                    <div className="flex justify-between">
                      <span className="font-medium">Office Furniture</span>
                      <span>S$8,000.00</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Purchased: 01 Mar 2024 | CA Rate: 25% (3-year write-off)
                    </p>
                  </div>
                  <div className="p-3 bg-accent/50 rounded-lg">
                    <div className="flex justify-between">
                      <span className="font-medium">Server Equipment</span>
                      <span>S$5,000.00</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Purchased: 10 Jun 2024 | CA Rate: 100% (1-year write-off)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
