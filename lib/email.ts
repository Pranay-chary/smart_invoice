// Production email service using SendGrid API

interface EmailOptions {
  to: string
  subject: string
  html: string
  text: string
}

// SendGrid email service using fetch API
const sendEmailWithSendGrid = async (options: EmailOptions) => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      throw new Error("SendGrid API key is not configured")
    }

    const response = await fetch("https://api.sendgrid.v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: options.to }],
            subject: options.subject,
          },
        ],
        from: {
          email: process.env.SMTP_FROM || "noreply@smartinvoice.com",
          name: "Smart Invoice",
        },
        content: [
          { type: "text/plain", value: options.text },
          { type: "text/html", value: options.html },
        ],
      }),
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error("SendGrid API error:", response.status, errorData)
      throw new Error(`SendGrid API error: ${response.status} - ${errorData}`)
    }

    const responseData = await response.text()
    console.log("✅ Email sent successfully via SendGrid")
    return {
      success: true,
      messageId: `sendgrid-${Date.now()}`,
      message: "Email sent successfully via SendGrid",
      response: responseData,
    }
  } catch (error) {
    console.error("❌ SendGrid email error:", error)
    throw error
  }
}

// Fallback mock email service for development (when no API key)
const sendEmailMock = async (options: EmailOptions) => {
  console.log("📧 MOCK EMAIL SERVICE - Email would be sent:")
  console.log("To:", options.to)
  console.log("Subject:", options.subject)
  console.log("From:", process.env.SMTP_FROM || "noreply@smartinvoice.com")
  console.log("HTML Preview (first 200 chars):", options.html.substring(0, 200) + "...")
  console.log("Text Preview (first 200 chars):", options.text.substring(0, 200) + "...")

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  return {
    success: true,
    messageId: `mock-${Date.now()}`,
    message: "Email sent successfully (simulated - check console for content)",
  }
}

// Main email sending function
const sendEmail = async (options: EmailOptions) => {
  // Always try SendGrid first if API key is available
  if (process.env.SENDGRID_API_KEY) {
    console.log("🚀 Sending email via SendGrid...")
    return await sendEmailWithSendGrid(options)
  } else {
    console.warn("⚠️ No SendGrid API key found, using mock email service")
    console.warn("⚠️ To send real emails, add SENDGRID_API_KEY environment variable")
    return await sendEmailMock(options)
  }
}

export const sendVerificationEmail = async (email: string, token: string, firstName?: string) => {
  try {
    const verificationLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/verify?token=${token}`

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Account</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            margin: 0; 
            padding: 0; 
            background-color: #f8f9fa;
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
          }
          .email-wrapper {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 40px 30px; 
            text-align: center; 
          }
          .content { 
            padding: 40px 30px; 
          }
          .button { 
            display: inline-block; 
            background: #2563eb; 
            color: white; 
            padding: 14px 32px; 
            text-decoration: none; 
            border-radius: 8px; 
            margin: 24px 0; 
            font-weight: 600;
            font-size: 16px;
            transition: background-color 0.2s;
          }
          .button:hover {
            background: #1d4ed8;
          }
          .footer { 
            text-align: center; 
            margin-top: 40px; 
            color: #6b7280; 
            font-size: 14px; 
            padding: 20px;
            border-top: 1px solid #e5e7eb;
          }
          .logo { 
            font-size: 28px; 
            font-weight: bold; 
            margin-bottom: 12px; 
          }
          .link-box {
            background: #f3f4f6; 
            padding: 16px; 
            border-radius: 8px; 
            word-break: break-all;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 13px;
            border: 1px solid #e5e7eb;
            margin: 16px 0;
          }
          .features {
            margin: 32px 0;
          }
          .feature-item {
            margin: 16px 0;
            padding: 16px;
            background: #f8fafc;
            border-radius: 8px;
            border-left: 4px solid #2563eb;
          }
          .feature-item h4 {
            margin: 0 0 8px 0;
            color: #1f2937;
          }
          .feature-item p {
            margin: 0;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="email-wrapper">
            <div class="header">
              <div class="logo">📄 Smart Invoice</div>
              <h1 style="margin: 0; font-size: 24px;">Welcome${firstName ? ` ${firstName}` : ""}!</h1>
              <p style="margin: 12px 0 0 0; opacity: 0.9;">Thanks for joining Smart Invoice. Let's verify your email address.</p>
            </div>
            <div class="content">
              <h2 style="color: #1f2937; margin-top: 0;">Verify Your Email Address</h2>
              <p>To complete your registration and start managing your invoices with AI-powered insights, please click the button below:</p>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${verificationLink}" class="button">Verify Email Address</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <div class="link-box">
                ${verificationLink}
              </div>
              
              <p style="color: #dc2626; font-weight: 600;"><strong>⏰ This link will expire in 24 hours.</strong></p>
              
              <div class="features">
                <h3 style="color: #1f2937;">What's Next?</h3>
                <div class="feature-item">
                  <h4>🤖 AI-Powered OCR</h4>
                  <p>Upload invoices and let AI extract data automatically</p>
                </div>
                <div class="feature-item">
                  <h4>📊 Smart Analytics</h4>
                  <p>Get insights about your spending patterns</p>
                </div>
                <div class="feature-item">
                  <h4>💰 Subscription Tracking</h4>
                  <p>Never miss a payment again</p>
                </div>
                <div class="feature-item">
                  <h4>🔒 Bank-Level Security</h4>
                  <p>Your data is protected with enterprise-grade encryption</p>
                </div>
              </div>
            </div>
            <div class="footer">
              <p>If you didn't create an account with Smart Invoice, you can safely ignore this email.</p>
              <p style="margin: 8px 0 0 0;">© 2024 Smart Invoice. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `

    const textContent = `
Welcome to Smart Invoice${firstName ? ` ${firstName}` : ""}!

Thanks for joining Smart Invoice. To complete your registration, please verify your email address by visiting this link:

${verificationLink}

This link will expire in 24 hours.

What's Next?
• Upload invoices and let AI extract data automatically
• Get smart insights about your spending patterns  
• Track subscriptions and never miss a payment
• Keep your data secure with bank-level encryption

If you didn't create an account with Smart Invoice, you can safely ignore this email.

© 2024 Smart Invoice. All rights reserved.
    `

    const result = await sendEmail({
      to: email,
      subject: "Verify Your Smart Invoice Account",
      html: htmlContent,
      text: textContent,
    })

    console.log("✅ Verification email sent successfully:", result.messageId)
    return result
  } catch (error) {
    console.error("❌ Failed to send verification email:", error)
    throw new Error(`Failed to send verification email: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

export const sendPasswordResetEmail = async (email: string, token: string, firstName?: string) => {
  try {
    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            margin: 0; 
            padding: 0; 
            background-color: #f8f9fa;
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
          }
          .email-wrapper {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); 
            color: white; 
            padding: 40px 30px; 
            text-align: center; 
          }
          .content { 
            padding: 40px 30px; 
          }
          .button { 
            display: inline-block; 
            background: #dc2626; 
            color: white; 
            padding: 14px 32px; 
            text-decoration: none; 
            border-radius: 8px; 
            margin: 24px 0; 
            font-weight: 600;
            font-size: 16px;
          }
          .footer { 
            text-align: center; 
            margin-top: 40px; 
            color: #6b7280; 
            font-size: 14px; 
            padding: 20px;
            border-top: 1px solid #e5e7eb;
          }
          .logo { 
            font-size: 28px; 
            font-weight: bold; 
            margin-bottom: 12px; 
          }
          .warning { 
            background: #fef3c7; 
            border: 1px solid #f59e0b; 
            padding: 20px; 
            border-radius: 8px; 
            margin: 24px 0; 
          }
          .link-box {
            background: #f3f4f6; 
            padding: 16px; 
            border-radius: 8px; 
            word-break: break-all;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 13px;
            border: 1px solid #e5e7eb;
            margin: 16px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="email-wrapper">
            <div class="header">
              <div class="logo">📄 Smart Invoice</div>
              <h1 style="margin: 0; font-size: 24px;">Password Reset Request</h1>
            </div>
            <div class="content">
              <p>Hello${firstName ? ` ${firstName}` : ""},</p>
              
              <p>We received a request to reset your Smart Invoice password. If you made this request, click the button below to reset your password:</p>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${resetLink}" class="button">Reset Password</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <div class="link-box">
                ${resetLink}
              </div>
              
              <div class="warning">
                <strong>⚠️ Security Notice:</strong>
                <ul style="margin: 12px 0;">
                  <li>This link will expire in 1 hour for security reasons</li>
                  <li>If you didn't request this reset, please ignore this email</li>
                  <li>Your password will remain unchanged until you create a new one</li>
                </ul>
              </div>
            </div>
            <div class="footer">
              <p>If you're having trouble with the button above, copy and paste the URL into your web browser.</p>
              <p style="margin: 8px 0 0 0;">© 2024 Smart Invoice. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `

    const textContent = `
Password Reset Request - Smart Invoice

Hello${firstName ? ` ${firstName}` : ""},

We received a request to reset your Smart Invoice password. If you made this request, visit this link to reset your password:

${resetLink}

SECURITY NOTICE:
• This link will expire in 1 hour for security reasons
• If you didn't request this reset, please ignore this email
• Your password will remain unchanged until you create a new one

© 2024 Smart Invoice. All rights reserved.
    `

    const result = await sendEmail({
      to: email,
      subject: "Reset Your Smart Invoice Password",
      html: htmlContent,
      text: textContent,
    })

    console.log("✅ Password reset email sent successfully:", result.messageId)
    return result
  } catch (error) {
    console.error("❌ Failed to send password reset email:", error)
    throw new Error(`Failed to send password reset email: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

export const sendWelcomeEmail = async (email: string, firstName: string) => {
  try {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Smart Invoice</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            margin: 0; 
            padding: 0; 
            background-color: #f8f9fa;
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
          }
          .email-wrapper {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background: linear-gradient(135deg, #059669 0%, #047857 100%); 
            color: white; 
            padding: 40px 30px; 
            text-align: center; 
          }
          .content { 
            padding: 40px 30px; 
          }
          .button { 
            display: inline-block; 
            background: #059669; 
            color: white; 
            padding: 14px 32px; 
            text-decoration: none; 
            border-radius: 8px; 
            margin: 24px 0; 
            font-weight: 600;
            font-size: 16px;
          }
          .footer { 
            text-align: center; 
            margin-top: 40px; 
            color: #6b7280; 
            font-size: 14px; 
            padding: 20px;
            border-top: 1px solid #e5e7eb;
          }
          .logo { 
            font-size: 28px; 
            font-weight: bold; 
            margin-bottom: 12px; 
          }
          .feature { 
            background: #f8fafc; 
            padding: 24px; 
            margin: 20px 0; 
            border-radius: 8px; 
            border-left: 4px solid #2563eb; 
          }
          .feature h3 {
            margin: 0 0 12px 0;
            color: #1f2937;
            font-size: 18px;
          }
          .feature p {
            margin: 0;
            color: #6b7280;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="email-wrapper">
            <div class="header">
              <div class="logo">📄 Smart Invoice</div>
              <h1 style="margin: 0; font-size: 24px;">Welcome to Smart Invoice, ${firstName}! 🎉</h1>
              <p style="margin: 12px 0 0 0; opacity: 0.9;">Your account is now verified and ready to use!</p>
            </div>
            <div class="content">
              <h2 style="color: #1f2937; margin-top: 0;">You're all set! Here's what you can do now:</h2>
              
              <div class="feature">
                <h3>🤖 AI-Powered OCR</h3>
                <p>Upload invoices and let our AI automatically extract vendor, amount, date, and category information.</p>
              </div>
              
              <div class="feature">
                <h3>📊 Smart Analytics</h3>
                <p>Get insights into your spending patterns, identify trends, and optimize your expenses.</p>
              </div>
              
              <div class="feature">
                <h3>💰 Subscription Tracking</h3>
                <p>Never miss a payment again. Track all your recurring subscriptions in one place.</p>
              </div>
              
              <div class="feature">
                <h3>🔒 Bank-Level Security</h3>
                <p>Your data is protected with enterprise-grade encryption and security measures.</p>
              </div>
              
              <div style="text-align: center; margin: 40px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">Start Managing Your Invoices</a>
              </div>
              
              <h3 style="color: #1f2937;">Need Help Getting Started?</h3>
              <ul style="color: #6b7280;">
                <li>📚 Check out our Help Center</li>
                <li>💬 Contact our support team at support@smartinvoice.com</li>
                <li>🎥 Watch our video tutorials</li>
              </ul>
            </div>
            <div class="footer">
              <p>Thanks for choosing Smart Invoice!</p>
              <p style="margin: 8px 0 0 0;">© 2024 Smart Invoice. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `

    const textContent = `
Welcome to Smart Invoice, ${firstName}! 🎉

Your account is now verified and ready to use!

Here's what you can do now:

🤖 AI-Powered OCR
Upload invoices and let our AI automatically extract vendor, amount, date, and category information.

📊 Smart Analytics
Get insights into your spending patterns, identify trends, and optimize your expenses.

💰 Subscription Tracking
Never miss a payment again. Track all your recurring subscriptions in one place.

🔒 Bank-Level Security
Your data is protected with enterprise-grade encryption and security measures.

Start managing your invoices: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard

Need help? Contact our support team at support@smartinvoice.com

Thanks for choosing Smart Invoice!
© 2024 Smart Invoice. All rights reserved.
    `

    const result = await sendEmail({
      to: email,
      subject: "Welcome to Smart Invoice! 🎉",
      html: htmlContent,
      text: textContent,
    })

    console.log("✅ Welcome email sent successfully:", result.messageId)
    return result
  } catch (error) {
    console.error(' Error sending payment confirmation email:', error)
    throw error
  }
}

interface PaymentConfirmationDetails {
  type: 'invoice' | 'subscription'
  vendor: string
  amount: number
  currency: string
  paymentMethod: string
  transactionId: string
}

export const sendPaymentConfirmationEmail = async (
  email: string,
  firstName: string,
  details: PaymentConfirmationDetails
) => {
  try {
    const subject = `Payment Confirmation - ${details.type === 'invoice' ? 'Invoice Paid' : 'Subscription Renewed'}`

    const formattedAmount = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: details.currency
    }).format(details.amount)

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 8px; }
          .details { margin: 20px 0; }
          .details table { width: 100%; border-collapse: collapse; }
          .details td { padding: 8px; border-bottom: 1px solid #eee; }
          .details td:first-child { font-weight: bold; width: 40%; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Payment Confirmation</h2>
        </div>
        <div class="content">
          <p>Dear ${firstName},</p>
          <p>Your payment has been successfully processed. Here are the details:</p>
          
          <div class="details">
            <table>
              <tr>
                <td>Payment For</td>
                <td>${details.type === 'invoice' ? 'Invoice' : 'Subscription'} - ${details.vendor}</td>
              </tr>
              <tr>
                <td>Amount Paid</td>
                <td>${formattedAmount}</td>
              </tr>
              <tr>
                <td>Payment Method</td>
                <td>${details.paymentMethod}</td>
              </tr>
              <tr>
                <td>Transaction ID</td>
                <td>${details.transactionId}</td>
              </tr>
              <tr>
                <td>Date & Time</td>
                <td>${new Date().toLocaleString('en-IN')}</td>
              </tr>
            </table>
          </div>

          <p>Thank you for your payment. If you have any questions, please don't hesitate to contact our support team.</p>
        </div>
        <div class="footer">
          <p>This is an automated message, please do not reply to this email.</p>
          <p>© 2024 Smart Invoice. All rights reserved.</p>
        </div>
      </body>
      </html>
    `

    const textContent = `
      Payment Confirmation

      Dear ${firstName},

      Your payment has been successfully processed. Here are the details:

      Payment For: ${details.type === 'invoice' ? 'Invoice' : 'Subscription'} - ${details.vendor}
      Amount Paid: ${formattedAmount}
      Payment Method: ${details.paymentMethod}
      Transaction ID: ${details.transactionId}
      Date & Time: ${new Date().toLocaleString('en-IN')}

      Thank you for your payment. If you have any questions, please don't hesitate to contact our support team.

      This is an automated message, please do not reply to this email.
      © 2024 Smart Invoice. All rights reserved.
    `

    await sendEmail({
      to: email,
      subject,
      html: htmlContent,
      text: textContent,
    })

    console.log(`✅ Payment confirmation email sent to ${email}`)
  } catch (error) {
    console.error('❌ Error sending payment confirmation email:', error)
    throw error
  }
}

// Test email configuration
export const testEmailConfiguration = async () => {
  try {
    console.log(" Testing email configuration...")

    if (!process.env.SENDGRID_API_KEY) {
      return {
        success: false,
        message: "SendGrid API key is not configured",
        error: "Missing SENDGRID_API_KEY environment variable",
      }
    }

    // Test with a sample email
    const result = await sendEmail({
      to: "test@example.com",
      subject: "Smart Invoice - Email Configuration Test",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb;">📄 Smart Invoice</h1>
          <h2>Email Configuration Test</h2>
          <p>This is a test email to verify that your email configuration is working correctly.</p>
          <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <strong>✅ Email system is working!</strong>
          </div>
          <p>If you received this email, your SendGrid integration is configured properly.</p>
          <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
        </div>
      `,
      text: `Smart Invoice - Email Configuration Test\n\nThis is a test email to verify that your email configuration is working correctly.\n\n✅ Email system is working!\n\nIf you received this email, your SendGrid integration is configured properly.\n\nTimestamp: ${new Date().toISOString()}`,
    })

    console.log("✅ Email configuration test successful")
    return { success: true, message: "Email configuration is valid", result }
  } catch (error) {
    console.error("❌ Email configuration test failed:", error)
    return {
      success: false,
      message: "Email configuration test failed",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
