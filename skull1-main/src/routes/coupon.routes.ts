import { Router } from 'express';
import { CouponController } from '../controllers/coupon.controller';
import { protect } from '../middlewares/auth.middleware';
import { restrictToAdmin } from '../middlewares/admin.middleware';

const router = Router();
const controller = new CouponController();

// Validate endpoint (requires standard authentication)
router.post('/validate', protect, controller.validateCoupon);

// Admin-only endpoints
const adminCouponRouter = Router();
adminCouponRouter.use(protect, restrictToAdmin);
adminCouponRouter.post('/', controller.createCoupon);
adminCouponRouter.get('/', controller.getAllCoupons);
adminCouponRouter.delete('/:id', controller.deleteCoupon);

export { adminCouponRouter };
export default router;
