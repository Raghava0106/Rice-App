import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Sends the business owner an email the moment a visitor submits their interest.
export const sendLeadNotification = async (lead) => {
  if (!process.env.SMTP_USER) {
    console.log("SMTP not configured — skipping email, lead saved to DB only.");
    return;
  }

  await transporter.sendMail({
    from: `"Rice Business Website" <${process.env.SMTP_USER}>`,
    to: process.env.OWNER_NOTIFY_EMAIL,
    subject: `New website inquiry from ${lead.name}`,
    html: `
      <h3>New inquiry received</h3>
      <p><b>Name:</b> ${lead.name}</p>
      <p><b>Email:</b> ${lead.email}</p>
      <p><b>Phone:</b> ${lead.phone || "-"}</p>
      <p><b>Interested in:</b> ${lead.interestedIn || "-"}</p>
      <p><b>Message:</b> ${lead.message || "-"}</p>
    `,
  });
};
