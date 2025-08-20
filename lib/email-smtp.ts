import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

// Create SMTP transporter
const createTransporter = () => {
  const requiredVars = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM: process.env.SMTP_FROM
  };

  const missingVars = Object.entries(requiredVars)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missingVars.length > 0) {
    throw new Error(`SMTP configuration is incomplete. Missing variables: ${missingVars.join(', ')}`);
  }

  console.log('📧 Creating SMTP transporter with config:', {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: '****' // Masked for security
    }
  });

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      // For Gmail, we need to enable less secure app access
      rejectUnauthorized: false
    }
  });

  return transporter;
};

// Send email using SMTP
export const sendEmail = async (options: EmailOptions) => {
  console.log('🚀 Starting email send process...');
  try {
    console.log('📧 Creating SMTP transporter...');
    const transporter = createTransporter();
    
    console.log('📨 Attempting to send email...');
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });
    
    console.log('📬 Raw email response:', info);

    console.log('✅ Email sent successfully:', info.messageId);
    return {
      success: true,
      messageId: info.messageId,
      message: 'Email sent successfully',
    };
  } catch (error) {
    console.error('❌ Failed to send email:', error);
    throw error;
  }
};

// Send verification email
export const sendVerificationEmail = async (email: string, token: string, firstName?: string) => {
  const verificationLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/verify?token=${token}`;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Verify Your Email</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1>Welcome to Smart Invoice${firstName ? `, ${firstName}` : ''}!</h1>
        <p>Thank you for signing up. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationLink}" 
             style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            Verify Email
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="background-color: #f5f5f5; padding: 10px; word-break: break-all;">
          ${verificationLink}
        </p>
        <p>If you didn't create an account with Smart Invoice, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #666; font-size: 12px; text-align: center;">
          This is an automated email, please do not reply.
        </p>
      </div>
    </body>
    </html>
  `;

  const textContent = `
    Welcome to Smart Invoice${firstName ? `, ${firstName}` : ''}!
    
    Thank you for signing up. Please verify your email address by visiting this link:
    ${verificationLink}
    
    If you didn't create an account with Smart Invoice, you can safely ignore this email.
  `;

  return sendEmail({
    to: email,
    subject: 'Verify Your Email - Smart Invoice',
    html: htmlContent,
    text: textContent,
  });
};

// Test email configuration
export const testEmailConfiguration = async () => {
  try {
    const transporter = createTransporter();
    const verify = await transporter.verify();
    return {
      success: true,
      message: 'SMTP configuration is valid',
    };
  } catch (error) {
    console.error('❌ SMTP configuration error:', error);
    throw error;
  }
};
