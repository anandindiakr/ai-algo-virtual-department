# Airtable Schema for AI Algo Virtual Department

## Base: AI Algo Virtual Department

### Table: Call Logs
| Field Name | Type | Description |
|------------|------|-------------|
| Call SID | Single line text | Twilio call SID (unique) |
| From | Single line text | Caller phone number |
| To | Single line text | Called number |
| Department | Single select | reception, sales, support, finance, hr |
| Status | Single select | incoming, active, completed, failed, transferred |
| Start Time | Date | Call start timestamp |
| End Time | Date | Call end timestamp |
| Duration | Number | Call duration in seconds |
| Transcript | Long text | JSON array of transcript segments |
| Language | Single line text | Detected language code |
| Actions | Long text | JSON array of actions taken |
| Notes | Long text | Additional notes |

### Table: Tickets
| Field Name | Type | Description |
|------------|------|-------------|
| Title | Single line text | Ticket title |
| Department | Single select | sales, support, finance, hr |
| Description | Long text | Ticket description |
| Priority | Single select | low, medium, high, urgent |
| Status | Single select | open, in_progress, pending, resolved, closed |
| Customer Email | Email | Customer email address |
| Assigned To | Single line text | Assigned agent/employee |
| Created At | Date | Creation timestamp |
| Updated At | Date | Last update timestamp |

### Table: Leads
| Field Name | Type | Description |
|------------|------|-------------|
| Name | Single line text | Lead name |
| Email | Email | Lead email |
| Phone | Single line text | Lead phone |
| Company | Single line text | Company name |
| Industry | Single line text | Industry |
| Company Size | Single line text | Company size |
| Interest | Single line text | Product of interest |
| Budget Range | Single line text | Budget range |
| Timeline | Single line text | Purchase timeline |
| Status | Single select | new, contacted, qualified, proposal, negotiation, won, lost |
| Source | Single line text | Lead source |
| Notes | Long text | Additional notes |
| Created At | Date | Creation timestamp |

### Table: Invoices
| Field Name | Type | Description |
|------------|------|-------------|
| Invoice Number | Single line text | Unique invoice number |
| Customer | Single line text | Customer name |
| Customer Email | Email | Customer email |
| Amount | Currency | Invoice amount |
| Description | Long text | Invoice description |
| Status | Single select | draft, sent, paid, overdue, cancelled |
| Due Date | Date | Payment due date |
| Paid Date | Date | Payment received date |

### Table: Employees
| Field Name | Type | Description |
|------------|------|-------------|
| Employee ID | Single line text | Unique employee ID |
| Name | Single line text | Employee name |
| Email | Email | Employee email |
| Phone | Single line text | Employee phone |
| Department | Single line text | Department |
| Position | Single line text | Job position |
| Hire Date | Date | Hire date |
| Status | Single select | active, inactive, terminated |

### Table: Leave Requests
| Field Name | Type | Description |
|------------|------|-------------|
| Employee | Link to Employees | Reference to employee |
| Leave Type | Single select | annual, medical, childcare, maternity, paternity, unpaid |
| Start Date | Date | Leave start date |
| End Date | Date | Leave end date |
| Days | Number | Number of days |
| Reason | Long text | Leave reason |
| Status | Single select | pending, approved, rejected |
| Approved By | Single line text | Approver name |

### Table: Products
| Field Name | Type | Description |
|------------|------|-------------|
| Name | Single line text | Product name |
| Description | Long text | Product description |
| Features | Long text | JSON array of features |
| Pricing | Long text | JSON object with pricing tiers |
| Active | Checkbox | Is product active |

## API Integration

### Airtable API Key
Get your API key from: https://airtable.com/create/tokens

### Base ID
Find your base ID in the API documentation: https://airtable.com/{BASE_ID}/api/docs

### Environment Variables
```env
AIRTABLE_API_KEY=your_api_key
AIRTABLE_BASE_ID=your_base_id
```

### Node.js Integration
```javascript
import Airtable from 'airtable';

const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY })
  .base(process.env.AIRTABLE_BASE_ID);

// Example: Create a call log
await base('Call Logs').create({
  'Call SID': callSid,
  'From': from,
  'To': to,
  'Department': department,
  'Status': status,
  'Start Time': new Date().toISOString(),
  'Language': language,
});
```
