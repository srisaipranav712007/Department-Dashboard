import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../services/auditService';

export const handleFileUpload = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    await logAudit({
      userId: req.user?.userId,
      userName: req.user?.name,
      role: req.user?.role,
      action: 'UPLOAD',
      module: 'STORAGE',
      details: `Uploaded file: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)} KB)`,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: fileUrl,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
