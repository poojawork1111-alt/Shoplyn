import Breadcrumb from '../components/Breadcrumb';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'Shoplyn collects only the information required to process orders, personalize product recommendations, and maintain your account security—such as your name, email, mobile number, and delivery addresses.',
      },
      {
        heading: '2. Payment Security',
        body: 'All online transactions are tokenized via PCI-DSS compliant gateways (Razorpay). Shoplyn never stores raw card numbers, CVV codes, or net-banking passwords on our servers.',
      },
      {
        heading: '3. Data Preferences',
        body: 'You may update your profile details, unsubscribe from marketing dispatches, or request account deletion anytime via your Profile settings or concierge@shoplyn.store.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Platform Usage',
        body: 'By accessing Shoplyn, you agree to provide accurate account and delivery information and refrain from automated scraping or unauthorized commercial resale.',
      },
      {
        heading: '2. Pricing & Availability',
        body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Promo codes are subject to minimum order thresholds and validity windows.',
      },
      {
        heading: '3. Limitation of Liability',
        body: 'Shoplyn acts as an authorized retailer for partner brands. Manufacturer warranties apply directly per each product specification.',
      },
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. 14-Day Return Window',
        body: 'Unused items with original tags, seals, and packaging are eligible for a full refund or size exchange within 14 calendar days of delivery.',
      },
      {
        heading: '2. Reverse Pickup',
        body: 'Complimentary doorstep pickup is arranged within 48 hours of submitting a return request in My Orders.',
      },
      {
        heading: '3. Refund Timelines',
        body: 'Once quality-verified at our hub, refunds are credited within 24–48 hours for UPI/Wallets and 3–5 business days for Credit/Debit cards.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Dispatch & Transit Times',
        body: 'Orders placed before 2:00 PM IST ship the same business day. Standard shipping arrives in 3–4 days; Express Priority arrives in 1–2 days.',
      },
      {
        heading: '2. Free Shipping Threshold',
        body: 'Standard delivery is complimentary on all orders of ₹999 or higher. Orders below ₹999 carry a flat ₹79 shipping fee.',
      },
      {
        heading: '3. Live Tracking',
        body: 'Every dispatched shipment includes a dedicated tracking number accessible via Order Details and Track Order pages.',
      },
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const doc = POLICIES[type] || POLICIES.privacy;

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: doc.title }]} />

      <div className="mx-auto max-w-4xl rounded-2xl border border-[#E8E5E2] bg-white p-5 sm:rounded-3xl sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
          Shoplyn Policies · Updated {doc.updated}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#171717]">{doc.title}</h1>

        <div className="mt-5 space-y-4 border-t border-[#E8E5E2] pt-5">
          {doc.sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-lg font-bold text-[#171717]">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#303030]">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
