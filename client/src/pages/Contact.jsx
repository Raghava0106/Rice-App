import LeadForm from "../components/LeadForm.jsx";

export default function Contact() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-14">
      <h1 className="text-2xl font-bold text-paddy-800 mb-2">Get in touch</h1>
      <p className="text-gray-600 mb-8">
        Whether it's a bulk export order or a bag for your kitchen, tell us what you need
        and we'll follow up personally.
      </p>
      <LeadForm interestedIn="Contact page enquiry" />
    </div>
  );
}
