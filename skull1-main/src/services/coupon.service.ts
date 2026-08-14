import { prisma } from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { Coupon, CouponDiscountType } from '@prisma/client';

export class CouponService {
  async createCoupon(data: {
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    maxDiscountAmount?: number;
    minOrderAmount?: number;
    startDate?: Date;
    endDate?: Date;
    usageLimit?: number;
  }): Promise<Coupon> {
    const code = data.code.toUpperCase().trim();
    if (!code) {
      throw new AppError(400, 'Coupon code is required');
    }

    const existing = await prisma.coupon.findUnique({
      where: { code },
    });
    if (existing) {
      throw new AppError(400, 'Coupon code already exists');
    }

    return prisma.coupon.create({
      data: {
        code,
        discountType: data.discountType,
        discountValue: data.discountValue,
        maxDiscountAmount: data.maxDiscountAmount ?? null,
        minOrderAmount: data.minOrderAmount ?? 0.0,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null,
        usageLimit: data.usageLimit ?? null,
      },
    });
  }

  async getAllCoupons(): Promise<Coupon[]> {
    return prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteCoupon(id: string): Promise<Coupon> {
    const coupon = await prisma.coupon.findUnique({
      where: { id },
    });
    if (!coupon) {
      throw new AppError(404, 'Coupon not found');
    }

    // We can soft delete/deactivate or hard delete
    return prisma.coupon.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async validateCoupon(code: string, orderSubtotal: number): Promise<{ coupon: Coupon; discountAmount: number }> {
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!coupon) {
      throw new AppError(404, 'Coupon not found');
    }

    if (!coupon.isActive) {
      throw new AppError(400, 'Coupon is inactive');
    }

    const now = new Date();
    if (coupon.startDate && coupon.startDate > now) {
      throw new AppError(400, 'Coupon is not active yet');
    }

    if (coupon.endDate && coupon.endDate < now) {
      throw new AppError(400, 'Coupon has expired');
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError(400, 'Coupon usage limit has been reached');
    }

    if (orderSubtotal < coupon.minOrderAmount) {
      throw new AppError(400, `Minimum order amount of ₹${coupon.minOrderAmount} is required to apply this coupon`);
    }

    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = orderSubtotal * (coupon.discountValue / 100);
      if (coupon.maxDiscountAmount !== null) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
      }
    } else if (coupon.discountType === 'FIXED') {
      discountAmount = Math.min(coupon.discountValue, orderSubtotal);
    }

    return {
      coupon,
      discountAmount: Number(discountAmount.toFixed(2)),
    };
  }
}
