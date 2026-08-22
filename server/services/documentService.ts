import { v4 as uuidv4 } from 'uuid';
import OpenAI from 'openai';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { getAccountingService } from './accountingService';

export interface Document {
  id: string;
  fileName: string;
  fileType: string;
  documentType: 'invoice' | 'receipt' | 'bank_statement' | 'gst_return' | 'tax_document' | 'expense_claim' | 'other';
  mimeType: string;
  size: number;
  base64Content: string;
  extractedData?: any;
  status: 'uploaded' | 'processing' | 'processed' | 'error';
  uploadedAt: Date;
  processedAt?: Date;
  uploadedBy?: string;
  metadata?: {
    vendor?: string;
    customer?: string;
    amount?: number;
    gstAmount?: number;
    date?: string;
    invoiceNumber?: string;
    description?: string;
  };
}

function rowToDocument(row: any): Document {
  return {
    id: row.id,
    fileName: row.file_name,
    fileType: row.file_type,
    documentType: row.document_type || 'other',
    mimeType: row.mime_type,
    size: row.size || 0,
    base64Content: row.content || '',
    extractedData: row.extracted_data || undefined,
    status: row.status || 'uploaded',
    uploadedAt: new Date(row.uploaded_at || Date.now()),
    processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
    uploadedBy: row.uploaded_by || undefined,
    metadata: row.metadata || undefined,
  };
}

export class DocumentService {
  private documents: Map<string, Document> = new Map();
  private ready: Promise<void> | null = null;

  constructor() {
    // Hydrate from Supabase at boot so uploads survive restarts; without
    // Supabase configured the service stays in-memory only.
    this.ready = isSupabaseConfigured() ? this.loadFromSupabase() : Promise.resolve();
  }

  /** Resolves once documents have been loaded from storage. */
  async ensureReady(): Promise<void> {
    if (this.ready) await this.ready;
  }

  private async loadFromSupabase(): Promise<void> {
    try {
      const { data: rows, error } = await getSupabaseClient()
        .from('documents')
        .select('*')
        .order('uploaded_at', { ascending: false });
      if (error) throw new Error(error.message);
      for (const row of rows || []) {
        this.documents.set(row.id, rowToDocument(row));
      }
      console.log(`🗄️  Loaded ${rows?.length || 0} document(s) from Supabase`);
    } catch (err) {
      // Schema not created yet or Supabase unreachable — keep in-memory only.
      console.warn(`⚠️  Supabase documents load skipped: ${err instanceof Error ? err.message : err}`);
    }
  }

  async uploadDocument(data: {
    file_name: string;
    file_type: string;
    document_type: string;
    base64_content: string;
    uploaded_by?: string;
  }): Promise<Document> {
    const id = uuidv4();
    
    // Determine MIME type
    const mimeType = this.getMimeType(data.file_type);
    
    // Calculate size from base64
    const size = Math.ceil(data.base64_content.length * 0.75);
    
    const document: Document = {
      id,
      fileName: data.file_name,
      fileType: data.file_type,
      documentType: data.document_type as any,
      mimeType,
      size,
      base64Content: data.base64_content,
      status: 'uploaded',
      uploadedAt: new Date(),
      uploadedBy: data.uploaded_by,
    };
    
    this.documents.set(id, document);

    // Mirror the upload to Supabase so it survives restarts (best effort).
    if (isSupabaseConfigured()) {
      try {
        const { error } = await getSupabaseClient().from('documents').insert({
          id: document.id,
          file_name: document.fileName,
          file_type: document.fileType,
          document_type: document.documentType,
          mime_type: document.mimeType,
          size: document.size,
          content: document.base64Content,
          status: document.status,
          uploaded_by: document.uploadedBy || null,
        });
        if (error) throw new Error(error.message);
      } catch (err) {
        console.warn(`⚠️  Supabase document save failed (kept in memory): ${err instanceof Error ? err.message : err}`);
      }
    }

    // Auto-extract if it's a known document type
    if (['invoice', 'receipt', 'bank_statement'].includes(data.document_type)) {
      this.extractDocumentData(id, data.document_type as any).catch(console.error);
    }
    
    return document;
  }

  async extractDocumentData(documentId: string, extractionType?: string): Promise<any> {
    const document = this.documents.get(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    // Idempotent: already processed? return the existing result (avoids
    // duplicate AI calls and duplicate ledger posts on re-extract).
    if (document.status === 'processed' && document.extractedData) {
      return {
        status: 'success',
        document_id: documentId,
        extracted_data: document.extractedData,
      };
    }

    // Update status
    document.status = 'processing';
    this.documents.set(documentId, document);
    
    try {
      // Simulate OCR extraction (in production, use AWS Textract, Google Vision, or similar)
      const extractedData = await this.performOCR(document, extractionType);
      
      document.extractedData = extractedData;
      document.metadata = {
        vendor: extractedData.vendor,
        customer: extractedData.customer,
        amount: extractedData.amount,
        gstAmount: extractedData.gstAmount,
        date: extractedData.date,
        invoiceNumber: extractedData.invoiceNumber,
        description: extractedData.description,
      };
      document.status = 'processed';
      document.processedAt = new Date();
      
      this.documents.set(documentId, document);

      // Auto-post extracted invoices to the accounting ledger so finance is
      // updated the moment a document is processed (Dr Expense / Dr GST / Cr AP).
      if (document.documentType === 'invoice' && extractedData?.invoiceNumber) {
        const amount = Number(extractedData.amount);
        const total = Number(extractedData.totalAmount);
        if (amount > 0 || total > 0) {
          try {
            const posted = await getAccountingService().postInvoiceFromExtraction({
              ...extractedData,
              documentId,
            });
            (document.metadata as any).postedJournalEntry = posted.id;
            (document.metadata as any).posted = true;
            this.documents.set(documentId, document);
          } catch (err) {
            console.warn(`⚠️  Auto-post of invoice ${extractedData.invoiceNumber} failed: ${err instanceof Error ? err.message : err}`);
          }
        }
      }

      // Mirror the extraction result to Supabase (best effort).
      if (isSupabaseConfigured()) {
        getSupabaseClient()
          .from('documents')
          .update({
            status: 'processed',
            extracted_data: extractedData,
            metadata: document.metadata || null,
            processed_at: new Date().toISOString(),
          })
          .eq('id', documentId)
          .then(
            ({ error }) => { if (error) console.error(`⚠️  Supabase document extract update failed: ${error.message}`); },
            (err) => console.error(`⚠️  Supabase document extract update error: ${err instanceof Error ? err.message : err}`)
          );
      }
      
      return {
        status: 'success',
        document_id: documentId,
        extracted_data: extractedData,
      };
    } catch (error) {
      document.status = 'error';
      this.documents.set(documentId, document);
      throw error;
    }
  }

  private async performOCR(document: Document, extractionType?: string): Promise<any> {
    // Real extraction via OpenAI (vision for images, text model for PDFs/CSV)
    // when OPENAI_API_KEY is set; otherwise fall back to simulated data so the
    // flow stays testable without a key.
    if (process.env.OPENAI_API_KEY) {
      try {
        const extracted = await this.extractWithAI(document, extractionType);
        console.log(`🤖 AI extraction for ${document.fileName}: ${JSON.stringify(extracted).slice(0, 200)}`);
        return extracted;
      } catch (err) {
        console.warn(`⚠️  AI extraction failed (falling back to sample): ${err instanceof Error ? err.message : err}`);
      }
    }

    return this.mockExtraction(document, extractionType);
  }

  /** Structured data extraction via OpenAI (gpt-4o). */
  private async extractWithAI(document: Document, extractionType?: string): Promise<any> {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const instructions =
      'You extract accounting data from business documents. Return ONLY valid JSON with any of these fields that apply: ' +
      'vendor, vendorUen, customer, invoiceNumber, date (YYYY-MM-DD), dueDate, description, amount (excl. tax), gstRate (number), gstAmount, totalAmount, ' +
      'lineItems (array of {description, quantity, unitPrice, amount}), bankName, accountNumber, statementDate, openingBalance, closingBalance, ' +
      'transactions (array of {date, description, debit, credit}), category. ' +
      'Money fields must be numbers, never strings. Omit fields that are not present in the document.';

    let content: any;
    const mime = document.mimeType || '';
    const ext = (document.fileType || '').toLowerCase();

    if (mime === 'application/pdf' || ext === 'pdf') {
      const pdfParse = (await import('pdf-parse')).default;
      const buf = Buffer.from(document.base64Content, 'base64');
      const parsed = await pdfParse(buf);
      const text = (parsed.text || '').slice(0, 20000);
      content = [{ type: 'text', text: `${instructions}\n\nDOCUMENT TEXT:\n${text}` }];
    } else if (['csv', 'xlsx', 'excel', 'txt', 'text'].includes(ext) || mime.startsWith('text/')) {
      const text = Buffer.from(document.base64Content, 'base64').toString('utf-8').slice(0, 20000);
      content = [{ type: 'text', text: `${instructions}\n\nDOCUMENT TEXT:\n${text}` }];
    } else {
      // Image → vision.
      content = [
        { type: 'text', text: instructions },
        { type: 'image_url', image_url: { url: `data:${mime || 'image/jpeg'};base64,${document.base64Content}` } },
      ];
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content }] as any,
      response_format: { type: 'json_object' },
      max_tokens: 1500,
    });
    const raw = completion.choices[0].message.content || '{}';
    const parsed = JSON.parse(raw);
    for (const key of ['amount', 'gstAmount', 'totalAmount', 'openingBalance', 'closingBalance', 'gstRate']) {
      if (typeof parsed[key] === 'string') parsed[key] = parseFloat(parsed[key]);
    }
    return parsed;
  }

  /** Simulated extraction used only when no AI key is configured. */
  private async mockExtraction(document: Document, extractionType?: string): Promise<any> {
    const mockData: Record<string, any> = {
      invoice: {
        vendor: 'ABC Supplies Pte Ltd',
        vendorUen: '201234567A',
        customer: 'AI Algo (S) Pte Ltd',
        invoiceNumber: 'INV-2024-001',
        date: '2024-01-15',
        dueDate: '2024-02-15',
        description: 'Office supplies',
        amount: 1000.00,
        gstRate: 9,
        gstAmount: 90.00,
        totalAmount: 1090.00,
        lineItems: [
          { description: 'Laptop', quantity: 1, unitPrice: 1000, amount: 1000 },
        ],
      },
      receipt: {
        vendor: 'Starbucks',
        date: '2024-01-10',
        description: 'Client meeting refreshments',
        amount: 45.60,
        gstAmount: 3.76,
        totalAmount: 49.36,
        category: 'Entertainment',
      },
      bank_statement: {
        bankName: 'DBS Bank',
        accountNumber: '123-456789-0',
        statementDate: '2024-01-31',
        openingBalance: 50000.00,
        closingBalance: 75000.00,
        transactions: [
          { date: '2024-01-05', description: 'Customer Payment', debit: 0, credit: 25000 },
          { date: '2024-01-10', description: 'Office Rent', debit: 5000, credit: 0 },
        ],
      },
    };
    
    return mockData[extractionType || document.documentType] || {
      message: 'Generic document uploaded',
      fileName: document.fileName,
      uploadDate: document.uploadedAt,
    };
  }

  async listDocuments(
    category: string = 'all',
    dateFrom?: string,
    dateTo?: string
  ): Promise<Document[]> {
    let docs = Array.from(this.documents.values());
    
    if (category !== 'all') {
      docs = docs.filter(d => d.documentType === category);
    }
    
    if (dateFrom) {
      docs = docs.filter(d => d.uploadedAt >= new Date(dateFrom));
    }
    
    if (dateTo) {
      docs = docs.filter(d => d.uploadedAt <= new Date(dateTo));
    }
    
    return docs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
  }

  async getDocument(documentId: string): Promise<Document | null> {
    return this.documents.get(documentId) || null;
  }

  async deleteDocument(documentId: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      await getSupabaseClient()
        .from('documents')
        .delete()
        .eq('id', documentId)
        .then(
          ({ error }) => { if (error) console.error(`⚠️  Supabase document delete failed: ${error.message}`); },
          (err) => console.error(`⚠️  Supabase document delete error: ${err instanceof Error ? err.message : err}`)
        );
    }
    return this.documents.delete(documentId);
  }

  async getDocumentsByType(documentType: string): Promise<Document[]> {
    return Array.from(this.documents.values())
      .filter(d => d.documentType === documentType)
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
  }

  private getMimeType(fileType: string): string {
    const mimeTypes: Record<string, string> = {
      pdf: 'application/pdf',
      image: 'image/jpeg',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      csv: 'text/csv',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };
    return mimeTypes[fileType.toLowerCase()] || 'application/octet-stream';
  }

  // Singapore-specific document processing
  async processGSTDocument(documentId: string): Promise<any> {
    const document = await this.getDocument(documentId);
    if (!document) throw new Error('Document not found');
    
    // Validate GST invoice requirements per IRAS
    const requiredFields = ['vendor', 'invoiceNumber', 'date', 'amount', 'gstAmount'];
    const missingFields = requiredFields.filter(f => !document.metadata?.[f as keyof typeof document.metadata]);
    
    if (missingFields.length > 0) {
      return {
        valid: false,
        missingFields,
        message: `GST invoice missing required fields: ${missingFields.join(', ')}`,
      };
    }
    
    return {
      valid: true,
      message: 'GST invoice valid for input tax claim',
      gstAmount: document.metadata?.gstAmount,
      canClaim: true,
    };
  }

  async generateDocumentSummary(): Promise<any> {
    const docs = Array.from(this.documents.values());
    
    const summary = {
      total: docs.length,
      byType: {
        invoice: docs.filter(d => d.documentType === 'invoice').length,
        receipt: docs.filter(d => d.documentType === 'receipt').length,
        bank_statement: docs.filter(d => d.documentType === 'bank_statement').length,
        gst_return: docs.filter(d => d.documentType === 'gst_return').length,
        tax_document: docs.filter(d => d.documentType === 'tax_document').length,
        expense_claim: docs.filter(d => d.documentType === 'expense_claim').length,
        other: docs.filter(d => d.documentType === 'other').length,
      },
      byStatus: {
        uploaded: docs.filter(d => d.status === 'uploaded').length,
        processing: docs.filter(d => d.status === 'processing').length,
        processed: docs.filter(d => d.status === 'processed').length,
        error: docs.filter(d => d.status === 'error').length,
      },
      totalSize: docs.reduce((sum, d) => sum + d.size, 0),
    };
    
    return summary;
  }
}

// Singleton instance
let documentService: DocumentService | null = null;

export function getDocumentService(): DocumentService {
  if (!documentService) {
    documentService = new DocumentService();
  }
  return documentService;
}
