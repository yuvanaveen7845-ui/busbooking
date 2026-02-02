const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail', // or any other service
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendConfirmationEmail = async (booking) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || process.env.EMAIL_USER.includes('your_email')) {
            console.warn('⚠️ EMAIL WARNING: Credentials missing or set to placeholder. Email not sent.');
            console.warn('Please update EMAIL_USER and EMAIL_PASS in backend/.env');
            return;
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: booking.email,
            subject: 'Booking Confirmation - YuvaTravels',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                    <h2 style="color: #6366f1;">Booking Confirmed!</h2>
                    <p>Dear ${booking.passengerName || 'Passenger'},</p>
                    <p>Your booking with <strong>YuvaTravels</strong> has been successfully confirmed.</p>
                    
                    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Booking ID:</strong> ${booking._id}</p>
                        <p><strong>Route:</strong> ${booking.bus?.from} to ${booking.bus?.to}</p>
                        <p><strong>Date:</strong> ${new Date(booking.bus?.date).toLocaleDateString()}</p>
                        <p><strong>Seats:</strong> ${booking.seatNumbers.join(', ')}</p>
                        <p><strong>Total Amount:</strong> ₹${booking.totalAmount || 'N/A'}</p>
                    </div>

                    <p>Safe Travels!</p>
                    <p><em>The YuvaTravels Team</em></p>
                </div>
            `
        };

        console.log(`📨 Attempting to send email to ${booking.email}...`);
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully: ' + info.response);
    } catch (error) {
        console.error('❌ Error sending email:', error);
        if (error.code === 'EAUTH') {
            console.error('👉 Tip: Check your Email/App Password in .env');
        }
    }
};

const sendResetEmail = async (email, token) => {
    const resetLink = `http://localhost:5173/reset-password/${token}`;

    console.log('==============================================');
    console.log('🔗 PASSWORD RESET LINK (DEV MODE):');
    console.log(resetLink);
    console.log('==============================================');

    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || process.env.EMAIL_USER.includes('your_email')) {
            return;
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Password Reset Request - YuvaTravels',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Password Reset</h2>
                    <p>You requested a password reset. Click the link below to reset your password:</p>
                    <a href="${resetLink}" style="padding: 10px 20px; background: #6c5ce7; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
                    <p>Link expires in 1 hour.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending reset email:', error);
    }

    return resetLink;
};

module.exports = { sendConfirmationEmail, sendResetEmail };
