import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Twitter, Youtube, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#E8E5E2] bg-[#171717] text-white">
      <div className="shoplyn-container py-6 lg:py-8">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-4 space-y-3 sm:space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F45B18] text-lg font-extrabold text-white">
                S
              </div>
              <span className="text-xl font-extrabold tracking-tight">Shoplyn</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#E8E5E2]/75">
              A modern curated commerce destination bringing together design-led electronics,
              tailored apparel, warm interiors, and botanical essentials.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#303030] text-white transition hover:bg-[#F45B18]"
              >
                <Instagram size={16} />
              </a>
              <a
                href="#twitter"
                onClick={(e) => e.preventDefault()}
                aria-label="Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#303030] text-white transition hover:bg-[#F45B18]"
              >
                <Twitter size={16} />
              </a>
              <a
                href="#youtube"
                onClick={(e) => e.preventDefault()}
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#303030] text-white transition hover:bg-[#F45B18]"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>

          {/* Shop & About */}
          <div className="col-span-1 lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F45B18]">
              Shoplyn
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8E5E2]/80">
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><Link to="/products" className="hover:text-white">All Products</Link></li>
              <li><Link to="/categories" className="hover:text-white">Categories</Link></li>
              <li><Link to="/offers" className="hover:text-white">Coupons & Offers</Link></li>
              <li><Link to="/admin/login" className="hover:text-white">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="col-span-1 lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F45B18]">
              Customer Care
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8E5E2]/80">
              <li><Link to="/help" className="hover:text-white">Help & FAQs</Link></li>
              <li><Link to="/my-orders" className="hover:text-white">My Orders</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/profile" className="hover:text-white">My Account</Link></li>
              <li><Link to="/wishlist" className="hover:text-white">Saved Wishlist</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div className="col-span-1 lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F45B18]">
              Policies
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8E5E2]/80">
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link to="/return-policy" className="hover:text-white">Return Policy</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-1 min-w-0 lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#F45B18]">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#E8E5E2]/80">
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 text-[#F45B18] shrink-0" />
                <span className="min-w-0 break-all">concierge@shoplyn.store</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 text-[#F45B18] shrink-0" />
                <span className="min-w-0">+91 20 4120 8899</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 text-[#F45B18] shrink-0" />
                <span className="min-w-0">Koregaon Park, Pune 411001</span>
              </li>
            </ul>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B18] hover:underline"
            >
              Get in touch <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2.5 border-t border-[#303030] pt-4 text-xs text-[#777777] sm:mt-7 sm:flex-row sm:pt-5">
          <p>© {new Date().getFullYear()} Shoplyn Commerce Pvt. Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded border border-[#303030] px-2.5 py-1 text-[#E8E5E2]/80">UPI</span>
            <span className="rounded border border-[#303030] px-2.5 py-1 text-[#E8E5E2]/80">VISA</span>
            <span className="rounded border border-[#303030] px-2.5 py-1 text-[#E8E5E2]/80">MASTERCARD</span>
            <span className="rounded border border-[#303030] px-2.5 py-1 text-[#E8E5E2]/80">RAZORPAY</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
