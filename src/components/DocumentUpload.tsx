import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Upload, File, Check, AlertCircle, X, FileText, Receipt, Banknote, Calculator } from 'lucide-react';

interface DocumentUploadProps {
  onUploadComplete?: (document: any) => void;
  allowedTypes?: string[];
  maxSize?: number;
}

const documentTypeIcons: Record<string, any> = {
  invoice: FileText,
  receipt: Receipt,
  bank_statement: Banknote,
  gst_return: Calculator,
  tax_document: FileText,
  expense_claim: Receipt,
  other: File,
};

const documentTypeLabels: Record<string, string> = {
  invoice: 'Invoice',
  receipt: 'Receipt',
  bank_statement: 'Bank Statement',
  gst_return: 'GST Return',
  tax_document: 'Tax Document',
  expense_claim: 'Expense Claim',
  other: 'Other',
};

export default function DocumentUpload({ 
  onUploadComplete,
  maxSize = 10 * 1024 * 1024, // 10MB
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedType, setSelectedType] = useState<string>('invoice');
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
      await uploadFile(file);
    }
  }, [selectedType]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpg', '.jpeg', '.png'],
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxSize,
    multiple: true,
  });

  const uploadFile = async (file: File) => {
    setUploading(true);
    setProgress(0);

    try {
      // Convert file to base64
      const base64 = await fileToBase64(file);
      
      // Determine file type
      const fileType = getFileType(file.name);
      
      // Upload
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_name: file.name,
          file_type: fileType,
          document_type: selectedType,
          base64_content: base64.split(',')[1], // Remove data URL prefix
        }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      setUploadedFiles(prev => [...prev, result.document]);
      toast.success(`${file.name} uploaded successfully`);
      
      if (onUploadComplete) {
        onUploadComplete(result.document);
      }

      // Auto-extract if it's an invoice or receipt
      if (['invoice', 'receipt', 'bank_statement'].includes(selectedType)) {
        extractDocumentData(result.document.id);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`Failed to upload ${file.name}`);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const extractDocumentData = async (documentId: string) => {
    try {
      const response = await fetch(`/api/documents/extract/${documentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extraction_type: selectedType }),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('Document data extracted');
        
        // Update the file in the list
        setUploadedFiles(prev => 
          prev.map(f => 
            f.id === documentId 
              ? { ...f, status: 'processed', extractedData: result.extracted_data }
              : f
          )
        );
      }
    } catch (error) {
      console.error('Extraction error:', error);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  };

  const getFileType = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return 'image';
    return ext;
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload Documents
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Document Type Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Document Type</label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(documentTypeLabels).map(([type, label]) => {
              const Icon = documentTypeIcons[type];
              return (
                <Button
                  key={type}
                  variant={selectedType === type ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedType(type)}
                  className="flex items-center gap-1"
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
            transition-colors duration-200
            ${isDragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-muted-foreground/25 hover:border-muted-foreground/50'
            }
          `}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          {isDragActive ? (
            <p className="text-primary font-medium">Drop files here...</p>
          ) : (
            <>
              <p className="font-medium mb-1">
                Drag & drop files here, or click to select
              </p>
              <p className="text-sm text-muted-foreground">
                PDF, JPG, PNG, CSV, Excel up to 10MB
              </p>
            </>
          )}
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* File Rejections */}
        {fileRejections.length > 0 && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-destructive mb-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Some files were rejected</span>
            </div>
            <ul className="text-sm text-destructive/80 space-y-1">
              {fileRejections.map(({ file, errors }) => (
                <li key={file.name}>
                  {file.name}: {errors.map(e => e.message).join(', ')}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Uploaded Files</label>
            <div className="space-y-2">
              {uploadedFiles.map((file) => {
                const Icon = documentTypeIcons[file.documentType] || File;
                return (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-accent/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{file.fileName}</p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {documentTypeLabels[file.documentType]}
                          </Badge>
                          {file.status === 'processed' && (
                            <Badge variant="default" className="text-xs bg-green-500">
                              <Check className="w-3 h-3 mr-1" />
                              Processed
                            </Badge>
                          )}
                          {file.status === 'processing' && (
                            <Badge variant="secondary" className="text-xs">
                              Processing...
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(file.id)}
                      className="text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
