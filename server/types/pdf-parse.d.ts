declare module 'pdf-parse' {
  interface PdfParseResult {
    text: string;
    numpages: number;
    info: any;
    metadata: any;
  }
  function pdfParse(buffer: Buffer, options?: any): Promise<PdfParseResult>;
  export default pdfParse;
}
