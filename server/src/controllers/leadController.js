import validator from "validator";
import Lead from "../models/Lead.js";
import { sendLeadNotification } from "../utils/sendEmail.js";

// Requirement #2: capture visitor details so you can follow up on their interest,
// even if they never create an account.
export const createLead = async (req, res, next) => {
  try {
    const { name, email, phone, message, interestedIn } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required." });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email." });
    }

    const lead = await Lead.create({ name, email, phone, message, interestedIn });

    // Notify the business owner by email (non-blocking — don't fail the request if email fails)
    sendLeadNotification(lead).catch((e) => console.error("Lead email failed:", e.message));

    res.status(201).json({ message: "Thanks! We'll get in touch with you shortly.", lead });
  } catch (err) {
    next(err);
  }
};

// Admin-only: view all captured leads
export const getLeads = async (req, res, next) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json({ leads });
  } catch (err) {
    next(err);
  }
};
