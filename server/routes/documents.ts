import express from 'express';
import { getDocumentService } from '../services/documentService';
import { logAudit } from '../services/auditService';

const router = express.Router();
const documentService = getDocumentService();

// Wait for the Supabase load before serving documents so the first request
// never answers with an empty list while rows are still being fetched.
const ensureReady = () => documentService.ensureReady();

// Upload a document
router.post('/upload', async (req, res) => {
  try {
    await ensureReady();
    const { file_name, file_type, document_type, base64_content, uploaded_by } = req.body;
    
    if (!file_name || !file_type || !document_type || !base64_content) {
      return res.status(400).json({ 
        error: 'Missing required fields: file_name, file_type, document_type, base64_content' 
      });
    }
    
    const document = await documentService.uploadDocument({
      file_name,
      file_type,
      document_type,
      base64_content,
      uploaded_by,
    });

    void logAudit({
      actor: (req as any).user?.username || uploaded_by || 'admin',
      action: 'document_upload',
      entityType: 'document',
      entityId: document.id,
      details: { fileName: document.fileName, documentType: document.documentType },
    });
    
    res.json({
      success: true,
      document: {
        id: document.id,
        fileName: document.fileName,
        documentType: document.documentType,
        status: document.status,
        uploadedAt: document.uploadedAt,
      },
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ error: 'Failed to upload document' });
  }
});

// Extract data from document (OCR)
router.post('/extract/:documentId', async (req, res) => {
  try {
    await ensureReady();
    const { documentId } = req.params;
    const { extraction_type } = req.body;
    
    const result = await documentService.extractDocumentData(documentId, extraction_type);
    res.json(result);
  } catch (error) {
    console.error('Document extraction error:', error);
    res.status(500).json({ error: 'Failed to extract document data' });
  }
});

// List documents
router.get('/', async (req, res) => {
  try {
    await ensureReady();
    const { category, date_from, date_to } = req.query;
    
    const documents = await documentService.listDocuments(
      category as string,
      date_from as string,
      date_to as string
    );
    
    res.json({
      documents: documents.map(d => ({
        id: d.id,
        fileName: d.fileName,
        documentType: d.documentType,
        status: d.status,
        uploadedAt: d.uploadedAt,
        processedAt: d.processedAt,
        metadata: d.metadata,
        size: d.size,
      })),
    });
  } catch (error) {
    console.error('List documents error:', error);
    res.status(500).json({ error: 'Failed to list documents' });
  }
});

// Get document summary
router.get('/summary', async (req, res) => {
  try {
    await ensureReady();
    const summary = await documentService.generateDocumentSummary();
    res.json(summary);
  } catch (error) {
    console.error('Document summary error:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

// Get single document
router.get('/:documentId', async (req, res) => {
  try {
    await ensureReady();
    const { documentId } = req.params;
    const document = await documentService.getDocument(documentId);
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    res.json({
      document: {
        id: document.id,
        fileName: document.fileName,
        fileType: document.fileType,
        documentType: document.documentType,
        mimeType: document.mimeType,
        size: document.size,
        status: document.status,
        uploadedAt: document.uploadedAt,
        processedAt: document.processedAt,
        uploadedBy: document.uploadedBy,
        metadata: document.metadata,
        extractedData: document.extractedData,
      },
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: 'Failed to get document' });
  }
});

// Delete document
router.delete('/:documentId', async (req, res) => {
  try {
    await ensureReady();
    const { documentId } = req.params;
    const deleted = await documentService.deleteDocument(documentId);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Document not found' });
    }

    void logAudit({
      actor: (req as any).user?.username || 'admin',
      action: 'document_delete',
      entityType: 'document',
      entityId: documentId,
    });
    
    res.json({ success: true, message: 'Document deleted' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// Validate GST document
router.post('/:documentId/validate-gst', async (req, res) => {
  try {
    await ensureReady();
    const { documentId } = req.params;
    const result = await documentService.processGSTDocument(documentId);
    res.json(result);
  } catch (error) {
    console.error('GST validation error:', error);
    res.status(500).json({ error: 'Failed to validate GST document' });
  }
});

// Get documents by type
router.get('/type/:documentType', async (req, res) => {
  try {
    await ensureReady();
    const { documentType } = req.params;
    const documents = await documentService.getDocumentsByType(documentType);
    
    res.json({
      documents: documents.map(d => ({
        id: d.id,
        fileName: d.fileName,
        documentType: d.documentType,
        status: d.status,
        uploadedAt: d.uploadedAt,
        metadata: d.metadata,
      })),
    });
  } catch (error) {
    console.error('Get documents by type error:', error);
    res.status(500).json({ error: 'Failed to get documents' });
  }
});

export default router;
