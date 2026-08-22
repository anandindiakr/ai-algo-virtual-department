import express from 'express';
import { getDocumentService } from '../services/documentService';
import { getMeetingService } from '../services/meetingService';
import { listEscalations } from '../services/escalationService';

const router = express.Router();

// Global search across the whole org: calls, tickets, leads, documents,
// meetings and escalations.
router.get('/', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) {
      return res.json({
        query: '',
        results: { calls: [], tickets: [], leads: [], documents: [], meetings: [], escalations: [] },
      });
    }

    const dbService = req.app.locals.dbService;
    const documentService = getDocumentService();
    const meetingService = getMeetingService();

    const [calls, tickets, leads, documents, meetings, escalations] = await Promise.all([
      dbService.getCallLogs(500, 0),
      dbService.getTickets(),
      dbService.getLeads(),
      documentService.listDocuments('all'),
      meetingService.listMeetings(),
      listEscalations(),
    ]);

    const match = (value: unknown) => String(value || '').toLowerCase().includes(q);

    const results = {
      calls: calls
        .filter((c: any) => match(c.from) || match(c.to) || match(c.department) || match(c.transcript) || match(c.status))
        .slice(0, 25),
      tickets: tickets
        .filter((t: any) => match(t.title) || match(t.description) || match(t.department) || match(t.status))
        .slice(0, 25),
      leads: leads
        .filter((l: any) => match(l.name) || match(l.email) || match(l.phone) || match(l.company) || match(l.industry) || match(l.interest))
        .slice(0, 25),
      documents: documents
        .filter((d: any) => match(d.fileName) || match(d.documentType) || match(d.metadata?.vendor) || match(d.metadata?.invoiceNumber))
        .slice(0, 25),
      meetings: meetings
        .filter((m: any) => match(m.title) || match(m.attendeeName) || match(m.meetingType) || match(m.notes))
        .slice(0, 25),
      escalations: escalations
        .filter((e: any) => match(e.fromName) || match(e.department) || match(e.reason) || match(e.contact) || match(e.status))
        .slice(0, 25),
    };

    res.json({ query: q, results });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

export default router;
