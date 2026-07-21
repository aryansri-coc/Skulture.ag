import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { env } from '../config/env';
import logger from './logger';
import { prisma } from '../config/database';

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY as string) : null;

// Initialize NodeMailer transporter if SMTP variables are set
const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    })
  : null;

export async function sendOtpEmail(to: string, name: string, otp: string): Promise<void> {
  const subject = 'Verify Your Email - Skulture';
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #333333; text-align: center;">Welcome to Skulture!</h2>
      <p style="font-size: 16px; color: #555555;">Hi ${name},</p>
      <p style="font-size: 16px; color: #555555;">Thank you for registering. Please use the following 6-digit verification code to verify your email address:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #000000; background-color: #f5f5f5; padding: 10px 20px; border-radius: 5px; border: 1px solid #dddddd;">
          ${otp}
        </span>
      </div>
      
      <p style="font-size: 14px; color: #888888; text-align: center;">This code will expire in 10 minutes.</p>
      <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #999999; text-align: center;">If you did not request this code, please ignore this email.</p>
    </div>
  `;

  try {
    const fromAddress = env.EMAIL_FROM_AUTH;
    // 1. Try sending via SMTP if configured
    if (transporter) {
      const from = env.SMTP_FROM_EMAIL || env.SMTP_USER || fromAddress;
      await transporter.sendMail({
        from,
        to,
        subject,
        html: htmlContent,
      });
      logger.info(`Verification OTP email successfully sent via SMTP to ${to} from ${from}.`);
      return;
    }

    // 2. Try sending via Resend if configured
    if (resend) {
      const { data, error } = await resend.emails.send({
        from: fromAddress,
        to: [to],
        subject,
        html: htmlContent,
      });

      if (error) {
        logger.error(`Resend API returned error for verification email to ${to}:`, error);
        throw new Error(error.message);
      }

      logger.info(`Verification OTP email successfully sent via Resend.`, {
        to,
        from: fromAddress,
        emailId: data?.id,
      });
      return;
    }

    // 3. Mock Fallback (if neither is configured)
    if (env.NODE_ENV === 'development') {
      logger.warn(`[MAIL MOCK] Neither SMTP nor Resend API key is configured. Here is the OTP code for ${to} (${name}): ${otp}`);
      console.log(`\n==================================================`);
      console.log(`[EMAIL OTP CODE] for ${to}:`);
      console.log(`Code: ${otp}`);
      console.log(`==================================================\n`);
    } else {
      logger.warn(`[MAIL MOCK] Neither SMTP nor Resend API key is configured. OTP code hidden in production.`);
    }
  } catch (err: any) {
    logger.error(`Failed to send verification email to ${to} (from: ${env.EMAIL_FROM_AUTH}):`, err);
    // In dev, let's fallback to console log so development is not blocked
    if (env.NODE_ENV === 'development') {
      console.log(`\n==================================================`);
      console.log(`[EMAIL OTP CODE FALLBACK] for ${to} (due to error: ${err.message}):`);
      console.log(`Code: ${otp}`);
      console.log(`==================================================\n`);
    } else {
      throw err;
    }
  }
}

function renderOrderEmailLayout({
  title,
  subtitle,
  name,
  badgeIcon,
  badgeBg,
  badgeBorder,
  badgeColor,
  detailsHtml,
  ctaText = 'Track Your Order',
  ctaUrl = 'https://skulture.in/account',
}: {
  title: string;
  subtitle: string;
  name: string;
  badgeIcon: string;
  badgeBg: string;
  badgeBorder: string;
  badgeColor: string;
  detailsHtml: string;
  ctaText?: string;
  ctaUrl?: string;
}) {
  return `
    <div style="background-color: #f4f5f7; padding: 40px 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; line-height: 1.6;">
      <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e5e7eb;">
        
        <!-- Header Banner -->
        <div style="background: #0f172a; padding: 32px 24px; text-align: center; border-bottom: 3px solid #ef4444;">
          <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase;">SKULTURE</h1>
          <p style="color: #94a3b8; font-size: 13px; margin: 4px 0 0 0; font-weight: 500;">PREMIUM 3D PRINTING & CREATIVE MODELS</p>
        </div>

        <!-- Main Content Body -->
        <div style="padding: 32px 28px;">
          <!-- Badge & Heading -->
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; width: 56px; height: 56px; background-color: ${badgeBg}; border-radius: 50%; border: 2px solid ${badgeBorder}; line-height: 52px; margin-bottom: 12px;">
              <span style="color: ${badgeColor}; font-size: 26px; font-weight: bold;">${badgeIcon}</span>
            </div>
            <h2 style="margin: 0; font-size: 22px; font-weight: 700; color: #0f172a;">${title}</h2>
            <p style="margin: 6px 0 0 0; font-size: 14px; color: #64748b;">${subtitle}</p>
          </div>

          <p style="font-size: 15px; color: #334155; margin-bottom: 20px;">Hi <strong>${name}</strong>,</p>

          <!-- Details Card -->
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 28px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              ${detailsHtml}
            </table>
          </div>

          ${ctaText && ctaUrl ? `
          <!-- Action CTA Button -->
          <div style="text-align: center; margin-bottom: 32px;">
            <a href="${ctaUrl}" style="background-color: #ef4444; color: #ffffff; font-size: 14px; font-weight: 700; padding: 14px 32px; border-radius: 8px; text-decoration: none; display: inline-block; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);">
              ${ctaText}
            </a>
          </div>
          ` : ''}

          <!-- Support Notice -->
          <div style="border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
            <p style="font-size: 13px; color: #64748b; margin: 0;">
              Have questions about your order? Reach out to our support team anytime at <a href="mailto:support@skulture.in" style="color: #ef4444; text-decoration: none; font-weight: 600;">support@skulture.in</a>.
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;">
          <p style="margin: 0 0 4px 0; font-weight: 600; color: #64748b;">Thank you for choosing Skulture!</p>
          <p style="margin: 0 0 6px 0;">© ${new Date().getFullYear()} Skulture. All rights reserved.</p>
          <p style="margin: 6px 0 0 0; font-size: 11px; color: #94a3b8; font-style: italic;">This is an auto-generated email, please do not reply to this email.</p>
        </div>

      </div>
    </div>
  `;
}

async function sendEmailCore(to: string, subject: string, htmlContent: string, fromAddress = env.EMAIL_FROM_NOREPLY): Promise<void> {
  try {
    if (transporter) {
      const from = env.SMTP_FROM_EMAIL || env.SMTP_USER || fromAddress;
      await transporter.sendMail({ from, to, subject, html: htmlContent });
      logger.info(`Email successfully sent via SMTP to ${to} [${subject}].`);
      return;
    }

    if (resend) {
      const { data, error } = await resend.emails.send({
        from: fromAddress,
        to: [to],
        subject,
        html: htmlContent,
      });
      if (error) throw new Error(error.message);
      logger.info(`Email successfully sent via Resend to ${to}.`, { emailId: data?.id, subject });
      return;
    }

    if (env.NODE_ENV === 'development') {
      logger.warn(`[MAIL MOCK] Email to ${to}: "${subject}"`);
      console.log(`\n==================================================\n[EMAIL MOCK] To: ${to} | Subject: ${subject}\n==================================================\n`);
    }
  } catch (err: any) {
    logger.error(`Failed to send email to ${to} ("${subject}"):`, err);
  }
}

export async function sendOrderConfirmationEmail(
  to: string,
  name: string,
  orderNumber: string,
  totalAmount: number
): Promise<void> {
  const subject = `Order Confirmed #${orderNumber} - Skulture`;
  const htmlContent = renderOrderEmailLayout({
    title: 'Order Confirmed!',
    subtitle: "Thank you for your purchase. We've received your order and are preparing it for 3D printing & dispatch.",
    name,
    badgeIcon: '✓',
    badgeBg: '#ecfdf5',
    badgeBorder: '#10b981',
    badgeColor: '#10b981',
    detailsHtml: `
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Order ID:</td>
        <td style="padding: 8px 0; text-align: right; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 15px;">#${orderNumber}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Total Amount:</td>
        <td style="padding: 8px 0; text-align: right; font-weight: 800; color: #ef4444; font-size: 16px;">₹${totalAmount.toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Order Status:</td>
        <td style="padding: 8px 0; text-align: right;">
          <span style="background-color: #dbeafe; color: #1d4ed8; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">Confirmed</span>
        </td>
      </tr>
    `,
  });

  await sendEmailCore(to, subject, htmlContent);
}

export async function sendOrderShippedEmail(
  to: string,
  name: string,
  orderNumber: string,
  carrier?: string,
  trackingId?: string,
  trackingUrl?: string
): Promise<void> {
  const subject = `Your Order #${orderNumber} Has Shipped! - Skulture`;
  const htmlContent = renderOrderEmailLayout({
    title: 'Order Shipped!',
    subtitle: `Great news! Your order #${orderNumber} is on its way.`,
    name,
    badgeIcon: '📦',
    badgeBg: '#eff6ff',
    badgeBorder: '#3b82f6',
    badgeColor: '#3b82f6',
    ctaText: 'Track Shipment',
    ctaUrl: trackingUrl || 'https://skulture.in/account',
    detailsHtml: `
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Order ID:</td>
        <td style="padding: 8px 0; text-align: right; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 15px;">#${orderNumber}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Courier Partner:</td>
        <td style="padding: 8px 0; text-align: right; font-weight: 700; color: #0f172a;">${carrier || 'India Post'}</td>
      </tr>
      ${trackingId ? `
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Tracking Code:</td>
        <td style="padding: 8px 0; text-align: right; font-family: monospace; font-weight: 700; color: #ef4444; font-size: 14px;">${trackingId}</td>
      </tr>
      ` : ''}
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Status:</td>
        <td style="padding: 8px 0; text-align: right;">
          <span style="background-color: #dbeafe; color: #1d4ed8; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">Shipped</span>
        </td>
      </tr>
    `,
  });

  await sendEmailCore(to, subject, htmlContent);
}

export async function sendOrderDeliveredEmail(
  to: string,
  name: string,
  orderNumber: string
): Promise<void> {
  const subject = `Order Delivered #${orderNumber} - Skulture`;
  const htmlContent = renderOrderEmailLayout({
    title: 'Order Delivered!',
    subtitle: `Your package for order #${orderNumber} has been delivered successfully. We hope you enjoy your 3D printed products!`,
    name,
    badgeIcon: '🎉',
    badgeBg: '#ecfdf5',
    badgeBorder: '#10b981',
    badgeColor: '#10b981',
    ctaText: 'View Order',
    ctaUrl: 'https://skulture.in/account',
    detailsHtml: `
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Order ID:</td>
        <td style="padding: 8px 0; text-align: right; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 15px;">#${orderNumber}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Delivery Status:</td>
        <td style="padding: 8px 0; text-align: right;">
          <span style="background-color: #dcfce7; color: #15803d; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">Delivered</span>
        </td>
      </tr>
    `,
  });

  await sendEmailCore(to, subject, htmlContent);
}

export async function sendOrderReturnApprovedEmail(
  to: string,
  name: string,
  orderNumber: string
): Promise<void> {
  const subject = `Return Request Approved #${orderNumber} - Skulture`;
  const htmlContent = renderOrderEmailLayout({
    title: 'Return Approved!',
    subtitle: `Your return request for order #${orderNumber} has been approved by the Skulture team.`,
    name,
    badgeIcon: '↩️',
    badgeBg: '#fffbeb',
    badgeBorder: '#f59e0b',
    badgeColor: '#d97706',
    ctaText: 'View Order Details',
    ctaUrl: 'https://skulture.in/account',
    detailsHtml: `
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Order ID:</td>
        <td style="padding: 8px 0; text-align: right; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 15px;">#${orderNumber}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Return Status:</td>
        <td style="padding: 8px 0; text-align: right;">
          <span style="background-color: #fef3c7; color: #b45309; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">Return Approved</span>
        </td>
      </tr>
    `,
  });

  await sendEmailCore(to, subject, htmlContent);
}

export async function sendOrderReturnedEmail(
  to: string,
  name: string,
  orderNumber: string,
  totalAmount: number,
  paymentMethod?: string,
  returnUpiId?: string
): Promise<void> {
  const subject = `Return Completed & Refund Processed #${orderNumber} - Skulture`;
  const refundDetail = paymentMethod === 'COD' 
    ? `Refund to UPI: ${returnUpiId || 'Provided UPI ID'}` 
    : 'Refunded via Razorpay to Original Payment Source';

  const htmlContent = renderOrderEmailLayout({
    title: 'Return & Refund Completed!',
    subtitle: `Your return for order #${orderNumber} is complete. Your refund of ₹${totalAmount.toFixed(2)} has been processed.`,
    name,
    badgeIcon: '💳',
    badgeBg: '#ecfdf5',
    badgeBorder: '#10b981',
    badgeColor: '#10b981',
    ctaText: 'View Dashboard',
    ctaUrl: 'https://skulture.in/account',
    detailsHtml: `
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Order ID:</td>
        <td style="padding: 8px 0; text-align: right; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 15px;">#${orderNumber}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Refund Amount:</td>
        <td style="padding: 8px 0; text-align: right; font-weight: 800; color: #10b981; font-size: 16px;">₹${totalAmount.toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Refund Destination:</td>
        <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #0f172a; font-size: 12px;">${refundDetail}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Status:</td>
        <td style="padding: 8px 0; text-align: right;">
          <span style="background-color: #dcfce7; color: #15803d; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">Returned & Refunded</span>
        </td>
      </tr>
    `,
  });

  await sendEmailCore(to, subject, htmlContent);
}

export async function sendPasswordResetOtpEmail(to: string, name: string, otp: string): Promise<void> {
  const subject = 'Reset Your Password - Skulture';
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #333333; text-align: center;">Reset Your Password</h2>
      <p style="font-size: 16px; color: #555555;">Hi ${name},</p>
      <p style="font-size: 16px; color: #555555;">We received a request to reset your password. Please use the following 6-digit OTP code to complete the reset:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #000000; background-color: #f5f5f5; padding: 10px 20px; border-radius: 5px; border: 1px solid #dddddd;">
          ${otp}
        </span>
      </div>
      
      <p style="font-size: 14px; color: #888888; text-align: center;">This code will expire in 10 minutes.</p>
      <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #999999; text-align: center;">If you did not request a password reset, please ignore this email.</p>
    </div>
  `;

  try {
    const fromAddress = env.EMAIL_FROM_AUTH;
    if (transporter) {
      const from = env.SMTP_FROM_EMAIL || env.SMTP_USER || fromAddress;
      await transporter.sendMail({
        from,
        to,
        subject,
        html: htmlContent,
      });
      logger.info(`Password reset OTP email successfully sent via SMTP to ${to} from ${from}.`);
      return;
    }

    if (resend) {
      const { data, error } = await resend.emails.send({
        from: fromAddress,
        to: [to],
        subject,
        html: htmlContent,
      });

      if (error) {
        logger.error(`Resend API returned error for password reset email to ${to}:`, error);
        throw new Error(error.message);
      }

      logger.info(`Password reset OTP email successfully sent via Resend.`, {
        to,
        from: fromAddress,
        emailId: data?.id,
      });
      return;
    }

    // Fallback
    if (env.NODE_ENV === 'development') {
      logger.warn(`[MAIL MOCK] Neither SMTP nor Resend API key is configured. Password reset OTP code for ${to} (${name}): ${otp}`);
      console.log(`\n==================================================`);
      console.log(`[PASSWORD RESET OTP CODE] for ${to}:`);
      console.log(`Code: ${otp}`);
      console.log(`==================================================\n`);
    } else {
      logger.warn(`[MAIL MOCK] Neither SMTP nor Resend API key is configured. Password reset OTP code hidden in production.`);
    }
  } catch (err: any) {
    logger.error(`Failed to send password reset email to ${to} (from: ${env.EMAIL_FROM_AUTH}):`, err);
    if (env.NODE_ENV === 'development') {
      console.log(`\n==================================================`);
      console.log(`[PASSWORD RESET OTP CODE FALLBACK] for ${to} (due to error: ${err.message}):`);
      console.log(`Code: ${otp}`);
      console.log(`==================================================\n`);
    } else {
      throw err;
    }
  }
}

export async function sendSupportRequestEmail(
  userEmail: string,
  userName: string,
  subject: string,
  message: string
): Promise<void> {
  const emailSubject = `New Support Request: ${subject}`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #333333; text-align: center; border-bottom: 2px solid #ff4444; padding-bottom: 10px;">Support Request</h2>
      <p style="font-size: 14px; color: #555555;"><strong>From User:</strong> ${userName} (${userEmail})</p>
      <p style="font-size: 14px; color: #555555;"><strong>Subject:</strong> ${subject}</p>
      <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
      <p style="font-size: 14px; color: #333333; font-weight: bold;">Message:</p>
      <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; font-size: 14px; color: #333333; white-space: pre-wrap; line-height: 1.5; border: 1px solid #eeeeee;">
        ${message}
      </div>
    </div>
  `;

  const globalSettings = await prisma.settings.findUnique({
    where: { id: 'global' }
  });
  const toEmail = globalSettings?.supportEmail || 'sanchit7613@gmail.com';
  const fromAddress = env.EMAIL_FROM_NOREPLY;

  try {
    if (transporter) {
      const from = env.SMTP_FROM_EMAIL || env.SMTP_USER || fromAddress;
      await transporter.sendMail({
        from,
        to: toEmail,
        replyTo: userEmail,
        subject: emailSubject,
        html: htmlContent,
      });
      logger.info(`Support email successfully sent via SMTP to ${toEmail} from ${from}.`);
      return;
    }

    if (resend) {
      const { data, error } = await resend.emails.send({
        from: fromAddress,
        to: [toEmail],
        replyTo: userEmail,
        subject: emailSubject,
        html: htmlContent,
      });

      if (error) {
        logger.error(`Resend API returned error for support email:`, error);
        throw new Error(error.message);
      }

      logger.info(`Support email successfully sent via Resend to ${toEmail}.`, { emailId: data?.id });
      return;
    }

    // Mock Fallback
    if (env.NODE_ENV === 'development') {
      logger.warn(`[MAIL MOCK] Neither SMTP nor Resend API key is configured. Support request details:`);
      console.log(`\n==================================================`);
      console.log(`[SUPPORT EMAIL MOCK] to ${toEmail}:`);
      console.log(`From: ${userName} (${userEmail})`);
      console.log(`Subject: ${subject}`);
      console.log(`Message: ${message}`);
      console.log(`==================================================\n`);
    } else {
      logger.warn(`[MAIL MOCK] Support request email suppressed in production.`);
    }
  } catch (err: any) {
    logger.error(`Failed to send support email:`, err);
    if (env.NODE_ENV === 'development') {
      console.log(`\n==================================================`);
      console.log(`[SUPPORT EMAIL FALLBACK] (due to error: ${err.message}):`);
      console.log(`From: ${userName} (${userEmail})`);
      console.log(`Subject: ${subject}`);
      console.log(`Message: ${message}`);
      console.log(`==================================================\n`);
    } else {
      throw err;
    }
  }
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const subject = "Welcome to Skulture! - Let's Get Creative";
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #333333; text-align: center; border-bottom: 2px solid #ff4444; padding-bottom: 10px;">Welcome to Skulture!</h2>
      <p style="font-size: 16px; color: #555555;">Hi ${name},</p>
      <p style="font-size: 16px; color: #555555;">Thank you for successfully verifying your account. We are absolutely thrilled to have you join the Skulture community!</p>
      <p style="font-size: 14px; color: #555555; line-height: 1.5;">
        At Skulture, we specialize in high-quality, premium 3D printing products, custom manufacturing solutions, and creative models.
        You can now explore our full product catalog, customize items, and manage your orders directly from your personal dashboard.
      </p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://skulture.in/products" style="font-size: 14px; font-weight: bold; color: #ffffff; background-color: #ff4444; padding: 12px 25px; border-radius: 5px; text-decoration: none; display: inline-block;">
          Explore Products
        </a>
      </div>
      
      <p style="font-size: 14px; color: #555555;">If you ever have any questions or custom inquiries, please don't hesitate to reach out to us using the Support Inquiry form in your dashboard or reply directly to this email.</p>
      <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #999999; text-align: center;">Let's print something amazing together!<br /><strong>Team Skulture</strong></p>
    </div>
  `;

  try {
    const fromAddress = env.EMAIL_FROM_NOREPLY;
    if (transporter) {
      const from = env.SMTP_FROM_EMAIL || env.SMTP_USER || fromAddress;
      await transporter.sendMail({
        from,
        to,
        subject,
        html: htmlContent,
      });
      logger.info(`Welcome email successfully sent via SMTP to ${to} from ${from}.`);
      return;
    }

    if (resend) {
      const { data, error } = await resend.emails.send({
        from: fromAddress,
        to: [to],
        subject,
        html: htmlContent,
      });

      if (error) {
        logger.error(`Resend API returned error for welcome email to ${to}:`, error);
        throw new Error(error.message);
      }

      logger.info(`Welcome email successfully sent via Resend.`, {
        to,
        from: fromAddress,
        emailId: data?.id,
      });
      return;
    }

    // Mock Fallback
    if (env.NODE_ENV === 'development') {
      logger.warn(`[MAIL MOCK] Neither SMTP nor Resend API key is configured. Welcome email simulated for ${to} (${name}).`);
    }
  } catch (err: any) {
    logger.error(`Failed to send welcome email to ${to} (from: ${env.EMAIL_FROM_NOREPLY}):`, err);
  }
}
