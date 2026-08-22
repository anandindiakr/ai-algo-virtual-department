import express from 'express';
import { getMeetingService } from '../services/meetingService';

const router = express.Router();
const meetingService = getMeetingService();

// List meetings (optional ?status=)
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const meetings = await meetingService.listMeetings(status as string | undefined);
    res.json({ meetings });
  } catch (error) {
    console.error('List meetings error:', error);
    res.status(500).json({ error: 'Failed to list meetings' });
  }
});

// Create a meeting (agents also create meetings via the shared service)
router.post('/', async (req, res) => {
  try {
    const { title, meeting_type, attendee_name, attendee_email, scheduled_at, duration_minutes, notes } = req.body || {};
    if (!scheduled_at && !title) {
      return res.status(400).json({ error: 'Provide at least a title or scheduled_at' });
    }
    const meeting = await meetingService.createMeeting({
      title,
      meetingType: meeting_type,
      attendeeName: attendee_name,
      attendeeEmail: attendee_email,
      scheduledAt: scheduled_at,
      durationMinutes: duration_minutes,
      notes,
      createdBy: (req as any).user?.username || 'admin',
    });
    res.json({ success: true, meeting });
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ error: 'Failed to create meeting' });
  }
});

// Update meeting status (scheduled/completed/cancelled)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!['scheduled', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'status must be scheduled, completed or cancelled' });
    }
    const meeting = await meetingService.updateMeetingStatus(id, status);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });
    res.json({ success: true, meeting });
  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({ error: 'Failed to update meeting' });
  }
});

// Delete a meeting
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await meetingService.deleteMeeting(id);
    if (!deleted) return res.status(404).json({ error: 'Meeting not found' });
    res.json({ success: true, message: 'Meeting deleted' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    res.status(500).json({ error: 'Failed to delete meeting' });
  }
});

export default router;
