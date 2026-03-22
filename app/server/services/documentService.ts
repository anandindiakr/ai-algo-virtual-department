import { v4 as uuidv4 } from 'uuid';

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

export class DocumentService {
  private documents: Map<string, Document> = new Map();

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
    // Mock OCR extraction - in production, integrate with:
    // - AWS Textract
    // - Google Cloud Vision API
    // - Azure Form Recognizer
    // - IRIS, Xero, or other accounting software OCR
    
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
