import crypto from 'crypto';
import db from '../config/database.js';

export const submitInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!email || !email.trim() || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email address is required.' });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO contact_inquiries (id, name, email, phone, subject, message, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'NEW', ?, ?)`,
      [
        id,
        name.trim(),
        email.trim().toLowerCase(),
        phone ? phone.trim() : null,
        subject ? subject.trim() : 'General Inquiry',
        message.trim(),
        now,
        now
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been sent to our estate team. We will respond promptly.',
      data: { id }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllInquiries = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = 'SELECT * FROM contact_inquiries WHERE 1=1';
    const params = [];

    if (status && ['NEW', 'READ', 'REPLIED', 'ARCHIVED'].includes(status)) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search && search.trim()) {
      query += ' AND (name ILIKE ? OR email ILIKE ? OR message ILIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY created_at DESC';

    const inquiries = await db.all(query, params);

    res.status(200).json({
      success: true,
      data: { inquiries }
    });
  } catch (error) {
    next(error);
  }
};

export const updateInquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = ['NEW', 'READ', 'REPLIED', 'ARCHIVED'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const existing = await db.get('SELECT * FROM contact_inquiries WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Contact inquiry not found.' });
    }

    const newStatus = status || existing.status;
    const newNotes = adminNotes !== undefined ? adminNotes : existing.admin_notes;
    const now = new Date().toISOString();

    await db.run(
      `UPDATE contact_inquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?`,
      [newStatus, newNotes, now, id]
    );

    const updated = await db.get('SELECT * FROM contact_inquiries WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Inquiry status updated successfully.',
      data: { inquiry: updated }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteInquiry = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.run('DELETE FROM contact_inquiries WHERE id = ?', [id]);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Contact inquiry not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Inquiry deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
