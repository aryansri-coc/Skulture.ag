import { Request, Response, NextFunction } from 'express';
import { CouponService } from '../services/coupon.service';
import { AppError } from '../middlewares/error.middleware';

const couponService = new CouponService();

export class CouponController {
  async createCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        code,
        discountType,
        discountValue,
        maxDiscountAmount,
        minOrderAmount,
        startDate,
        endDate,
        usageLimit,
      } = req.body;

      if (!code || !discountType || discountValue === undefined) {
        throw new AppError(400, 'Missing required coupon fields (code, discountType, discountValue)');
      }

      const coupon = await couponService.createCoupon({
        code,
        discountType,
        discountValue,
        maxDiscountAmount,
        minOrderAmount,
        startDate,
        endDate,
        usageLimit,
      });

      res.status(201).json({
        success: true,
        message: 'Coupon created successfully',
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllCoupons(req: Request, res: Response, next: NextFunction) {
    try {
      const coupons = await couponService.getAllCoupons();
      res.status(200).json({
        success: true,
        message: 'Coupons retrieved successfully',
        data: coupons,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const couponId = req.params.id;
      const coupon = await couponService.deleteCoupon(couponId);
      res.status(200).json({
        success: true,
        message: 'Coupon deleted/deactivated successfully',
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  async validateCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const { code, subtotal } = req.body;
      if (!code || subtotal === undefined) {
        throw new AppError(400, 'Coupon code and order subtotal are required');
      }

      const result = await couponService.validateCoupon(code, Number(subtotal));
      res.status(200).json({
        success: true,
        message: 'Coupon is valid',
        data: {
          coupon: result.coupon,
          discountAmount: result.discountAmount,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default CouponController;
