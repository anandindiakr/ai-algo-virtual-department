# 🇸🇬 Singapore Finance & Tax Guide

## Overview

The AI Algo Virtual Department now includes a **Singapore-compliant Finance & Tax module** that handles:

- ✅ **Bookkeeping** (Double-entry, SFRS compliant)
- ✅ **GST Filing** (F5 returns, 9% rate)
- ✅ **Corporate Tax** (ECI, Form C-S)
- ✅ **Document Management** (OCR, invoice processing)
- ✅ **Bank Reconciliation**
- ✅ **Capital Allowances** (IRAS rates)

---

## 📊 Accessing the Singapore Finance Dashboard

### URL
Navigate to: `http://localhost:3000/singapore-finance`

Or click **"SG Finance & Tax"** in the left sidebar.

---

## 🧾 How the Finance Agent Works

### 1. Document Upload & OCR

The Finance Agent can process uploaded documents:

**Supported Documents:**
- Invoices (PDF, JPG, PNG)
- Receipts
- Bank Statements (PDF, CSV, Excel)
- GST Returns
- Tax Documents

**How to Upload:**
1. Go to **Documents** tab
2. Select document type (Invoice, Receipt, etc.)
3. Drag & drop files or click to select
4. The system automatically extracts data using OCR

**What Happens After Upload:**
- Document is stored securely
- OCR extracts key data (vendor, amount, GST, date)
- Data is validated for GST compliance
- Document is categorized for bookkeeping

---

### 2. GST (Goods & Services Tax)

**Current Rate:** 9% (as of 2024)

**GST F5 Return includes:**
- **Box 1:** Output tax due (GST collected from customers)
- **Box 2:** Input tax claimed (GST paid to suppliers)
- **Box 3:** Net GST (Box 1 - Box 2)
- **Box 4:** Total value of supplies
- **Box 5:** Total value of purchases

**Filing Frequency:** Quarterly

**Due Dates:**
- Q1 (Jan-Mar): 30 April
- Q2 (Apr-Jun): 31 July
- Q3 (Jul-Sep): 31 October
- Q4 (Oct-Dec): 31 January

**How to Generate GST F5:**
1. Go to **GST (F5)** tab
2. Click **"Generate Q4 2024 F5"** button
3. Review the calculated values
4. Click **"File with IRAS"** to prepare for submission

**GST Registration Threshold:**
- S$1 million in taxable turnover (12 months)
- Must register within 30 days of exceeding threshold

---

### 3. Corporate Income Tax

**Tax Rate:** 17% (Singapore)

**Key Filings:**

#### A. Estimated Chargeable Income (ECI)
- **Due:** Within 3 months of Financial Year End (FYE)
- **Purpose:** Estimate tax payable for the year
- **Penalty:** Late filing penalties apply

#### B. Form C-S / Form C
- **Due:** 30 November (for December FYE)
- **Purpose:** Actual tax return filing
- **Form C-S:** For smaller companies (revenue ≤ S$5M)
- **Form C:** Full tax return

**Tax Computation includes:**
- Revenue
- Less: Allowable expenses
- Less: Capital allowances
- = Chargeable income
- Tax @ 17%

**Tax Incentives:**
- Startup Tax Exemption (SUTE) - 75% exemption on first S$100K
- Partial Tax Exemption (PTE) - 50% exemption on next S$100K

---

### 4. Bookkeeping (SFRS Compliant)

**Chart of Accounts:**
```
1000-1999: Assets (Cash, AR, Fixed Assets)
2000-2999: Liabilities (AP, GST Payable, Loans)
3000-3999: Equity (Share Capital, Retained Earnings)
4000-4999: Income (Revenue)
5000-5999: Expenses (Operating Expenses)
```

**Double-Entry System:**
Every transaction has equal debit and credit entries.

**Example - Sales Invoice:**
```
Debit: Accounts Receivable (1100)  $1,090
Credit: Revenue (4000)             $1,000
Credit: GST Payable (2500)         $90
```

**Bank Reconciliation:**
- Match bank statement with GL
- Identify unreconciled items
- Ensure zero difference

---

### 5. Capital Allowances (IRAS Rates)

**1-Year Write-off (100%):**
- Computers & peripherals
- Software
- Office equipment (<$5,000 each)

**3-Year Write-off (33.33% per year):**
- Office furniture & fittings
- General plant & machinery

**Other Rates:**
- Motor vehicles: 20% per year
- Buildings: 3% per year (industrial), 2% (commercial)

**Example Calculation:**
```
Laptop purchased: $3,000
Capital allowance (100%): $3,000
Tax savings @ 17%: $510
```

---

## 📁 Document Management

### Uploading Documents

1. **Select Document Type**
   - Invoice (for AR)
   - Receipt (for expenses)
   - Bank Statement (for reconciliation)
   - GST Return
   - Tax Document
   - Expense Claim

2. **Drag & Drop or Click to Select**
   - Max file size: 10MB
   - Supported formats: PDF, JPG, PNG, CSV, Excel

3. **Automatic Processing**
   - OCR extracts data
   - Validation checks
   - Categorization

### Document Status

| Status | Meaning |
|--------|---------|
| Uploaded | File received, pending processing |
| Processing | OCR extraction in progress |
| Processed | Data extracted, ready for use |
| Error | Processing failed, manual review needed |

---

## 🔄 How the AI Agent Uses Documents

### Scenario 1: Customer Calls About Invoice

**Caller:** "I want to check my invoice INV-2024-001"

**AI Agent:**
1. Searches uploaded invoices
2. Finds INV-2024-001
3. Extracts: Customer, amount, due date, status
4. Responds: "Invoice INV-2024-001 for $1,090 is due on 15 Feb 2024. Would you like to make a payment?"

### Scenario 2: GST Input Tax Claim

**User uploads supplier invoice**

**AI Agent:**
1. Extracts invoice data
2. Validates GST registration number
3. Checks GST amount is correct (9%)
4. Verifies supporting documents
5. Flags for input tax claim in next GST F5

### Scenario 3: Expense Reimbursement

**Employee uploads receipt**

**AI Agent:**
1. Extracts vendor, amount, date
2. Categorizes expense (travel, meals, etc.)
3. Checks against company policy
4. Creates expense claim
5. Routes to manager for approval

---

## 📋 Compliance Checklist

### Monthly
- [ ] Bank reconciliation
- [ ] Review AP aging
- [ ] Review AR aging
- [ ] Process expense claims

### Quarterly
- [ ] Generate GST F5
- [ ] File GST with IRAS (within 1 month)
- [ ] Review financial statements

### Annually
- [ ] File ECI (within 3 months of FYE)
- [ ] Prepare Form C-S/C
- [ ] File Annual Return (ACRA)
- [ ] Review capital allowances
- [ ] Tax planning

---

## 🔐 Security & Privacy

- Documents stored securely
- Access controlled by user permissions
- Audit trail for all transactions
- Encrypted data transmission

---

## 🆘 Getting Help

### Common Issues

**Q: Document upload fails**
- Check file size (< 10MB)
- Check file format (PDF, JPG, PNG, CSV, Excel)
- Try refreshing the page

**Q: OCR extraction is incorrect**
- Ensure document is clear and readable
- Check if document type is correct
- Manual correction may be needed

**Q: GST calculation looks wrong**
- Verify GST rate (currently 9%)
- Check invoice dates
- Review exempt/zero-rated supplies

---

## 📞 Contact

For support:
- Email: finance@aialgo.com.sg
- Phone: +65 6123 4570

---

## 📚 Resources

- [IRAS Website](https://www.iras.gov.sg)
- [ACRA Website](https://www.acra.gov.sg)
- [GST Act (Singapore)](https://sso.agc.gov.sg/Act/GSTA1993)
- [SFRS](https://www.asc.gov.sg)
