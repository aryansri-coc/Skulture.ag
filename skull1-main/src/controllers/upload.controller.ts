import { Request, Response, NextFunction } from 'express';
import { UploadService } from '../services/upload.service';
import { AppError } from '../middlewares/error.middleware';

const uploadService = new UploadService();

export class UploadController {
  async uploadImage(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, 'No file uploaded');
      }
      if (req.file.size > 5 * 1024 * 1024) {
        throw new AppError(400, 'Image file size exceeds maximum limit of 5MB');
      }
      const folder = req.query.folder ? String(req.query.folder) : 'general';
      const url = await uploadService.uploadFile(req.file.path, folder);

      res.status(200).json({
        success: true,
        message: 'Image uploaded successfully',
        data: { url },
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadProductImage(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, 'No product image file uploaded');
      }
      if (req.file.size > 5 * 1024 * 1024) {
        throw new AppError(400, 'Product image file size exceeds maximum limit of 5MB');
      }
      const url = await uploadService.uploadFile(req.file.path, 'products');

      res.status(200).json({
        success: true,
        message: 'Product image uploaded successfully',
        data: { url },
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadReviewImage(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, 'No review image file uploaded');
      }
      if (req.file.size > 5 * 1024 * 1024) {
        throw new AppError(400, 'Review image file size exceeds maximum limit of 5MB');
      }
      const url = await uploadService.uploadFile(req.file.path, 'reviews');

      res.status(200).json({
        success: true,
        message: 'Review image uploaded successfully',
        data: { url },
      });
    } catch (error) {
      next(error);
    }
  }

  async uploadCustomFile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, 'No file uploaded for custom request');
      }

      const isImage = req.file.mimetype.startsWith('image/');
      const limit = isImage ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
      const limitLabel = isImage ? '5MB' : '10MB';

      if (req.file.size > limit) {
        throw new AppError(400, `File size exceeds maximum limit of ${limitLabel}`);
      }

      const url = await uploadService.uploadFile(req.file.path, 'custom-requests');

      res.status(200).json({
        success: true,
        message: 'Custom file uploaded successfully',
        data: { url },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default UploadController;
