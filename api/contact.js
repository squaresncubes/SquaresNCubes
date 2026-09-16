import nodemailer from 'nodemailer';

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

export default async function handler(req, res) {
    // CORS setup
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    // Handle preflight request
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    // Create transporter
    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // STARTTLS
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        }
    });

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_RECEIVER || 'enquiry@thesquaresncubes.in',
            subject: `New Contact Form Submission from ${name}`,
            text: `You have received a new message from the contact form.\n\nName: ${name}\nEmail: ${email}\nMessage:\n${message}`,
            html: `
              <div style="margin:0;background:#f4f4f0;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#20231f;">
                <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e4de;border-radius:12px;overflow:hidden;">
                  <div style="background:#20231f;padding:28px 32px;"><div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#c9cec5;">Squares &amp; Cubes</div><h1 style="margin:10px 0 0;font-size:24px;line-height:1.25;font-weight:600;color:#ffffff;">New enquiry received</h1></div>
                  <div style="padding:30px 32px;"><p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#555c54;">Someone has submitted the contact form on your website.</p>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:24px;"><tr><td style="padding:12px 0;border-bottom:1px solid #eceee9;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#7a8178;width:110px;">Name</td><td style="padding:12px 0;border-bottom:1px solid #eceee9;font-size:15px;color:#20231f;">${safeName}</td></tr><tr><td style="padding:12px 0;border-bottom:1px solid #eceee9;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#7a8178;">Email</td><td style="padding:12px 0;border-bottom:1px solid #eceee9;font-size:15px;"><a href="mailto:${safeEmail}" style="color:#536b54;text-decoration:none;">${safeEmail}</a></td></tr></table>
                    <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#7a8178;margin-bottom:10px;">Message</div><div style="padding:18px;background:#f7f8f5;border-left:3px solid #536b54;border-radius:4px;font-size:15px;line-height:1.7;color:#30352f;">${safeMessage}</div><div style="margin-top:28px;text-align:center;"><a href="mailto:${safeEmail}" style="display:inline-block;background:#536b54;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:5px;font-size:14px;">Reply to enquiry</a></div>
                  </div><div style="padding:18px 32px;background:#fafbf9;border-top:1px solid #eceee9;font-size:12px;color:#858c82;">Sent from the Squares &amp; Cubes website contact form.</div>
                </div>
              </div>
          `,
            replyTo: email,
        };

        await transporter.sendMail(mailOptions);
        res.status(200).json({ success: true, message: 'Email sent successfully!' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Failed to send email. Please try again later.' });
    }
}
