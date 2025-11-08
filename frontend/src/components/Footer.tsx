import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-black text-white pt-20 pb-12"> {/* Increased padding */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Contact, Find Store, Newsletter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 border-b border-gray-700 pb-8">
          {/* Contact Advisor */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase mb-3">Contact an Advisor</h3>
            <p className="text-xs text-gray-400 mb-2">Please contact Zenithics Client Care...</p>
            <p className="text-xs text-gray-400">Email: <a href="mailto:care@zenithics.com" className="hover:underline">care@zenithics.com</a></p>
            <p className="text-xs text-gray-400">Phone: <a href="tel:+91XXXXXXXXXX" className="hover:underline">+91 XXXXXXXXXX</a></p> {/* Add your phone */}
          </div>

          {/* Find a Store (Placeholder) */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase mb-3">Find Us</h3>
            <form className="flex">
              <input
                type="text"
                placeholder="City or zip code"
                className="bg-black border border-gray-600 text-xs p-2 flex-grow focus:outline-none focus:border-white"
              />
              <button type="submit" className="border border-gray-600 p-2 ml-2 hover:bg-gray-800">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19ZM21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </form>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase mb-3">Newsletter</h3>
            <form className="flex">
              <input
                type="email"
                placeholder="Subscribe"
                className="bg-black border border-gray-600 text-xs p-2 flex-grow focus:outline-none focus:border-white"
              />
               <button type="submit" className="border border-gray-600 p-2 ml-2 hover:bg-gray-800 text-xs uppercase tracking-widest">
                Submit
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Section: Link Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 text-xs">
          <div>
            <h4 className="font-semibold tracking-wider uppercase mb-3">Explore Zenithics</h4>
            <ul>
              <li className="mb-1"><Link to="/products/sensors" className="text-gray-400 hover:text-white">Sensors</Link></li>
              <li className="mb-1"><Link to="/products/mcus" className="text-gray-400 hover:text-white">MCUs</Link></li>
              <li className="mb-1"><Link to="/products/kits" className="text-gray-400 hover:text-white">Project Kits</Link></li>
              <li className="mb-1"><Link to="/custom-project" className="text-gray-400 hover:text-white">Custom Orders</Link></li>
              {/* Add more links */}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold tracking-wider uppercase mb-3">Online Services</h4>
            <ul>
              <li className="mb-1"><Link to="/payment-methods" className="text-gray-400 hover:text-white">Payment Methods</Link></li>
              <li className="mb-1"><Link to="/shipping" className="text-gray-400 hover:text-white">Shipping Options</Link></li>
              <li className="mb-1"><Link to="/account/orders" className="text-gray-400 hover:text-white">My Account</Link></li>
              <li className="mb-1"><Link to="/returns" className="text-gray-400 hover:text-white">Returns</Link></li>
              <li className="mb-1"><Link to="/faq" className="text-gray-400 hover:text-white">FAQ</Link></li>
            </ul>
          </div>
           <div>
            <h4 className="font-semibold tracking-wider uppercase mb-3">Boutique Services</h4>
            <ul>
              <li className="mb-1"><Link to="/repairs" className="text-gray-400 hover:text-white">Repairs</Link></li>
              <li className="mb-1"><Link to="/appointments" className="text-gray-400 hover:text-white">Book an appointment</Link></li>
              {/* Add more links */}
            </ul>
          </div>
           <div>
            <h4 className="font-semibold tracking-wider uppercase mb-3">The House of Zenithics</h4>
            <ul>
               <li className="mb-1"><Link to="/about" className="text-gray-400 hover:text-white">About Zenithics</Link></li>
               <li className="mb-1"><Link to="/careers" className="text-gray-400 hover:text-white">Careers</Link></li>
               <li className="mb-1"><Link to="/legal" className="text-gray-400 hover:text-white">Legal Statement</Link></li>
               <li className="mb-1"><Link to="/privacy" className="text-gray-400 hover:text-white">Privacy Policy</Link></li>
               {/* Add more links */}
            </ul>
          </div>
        </div>

        {/* Copyright & Settings */}
        <div className="text-center text-xs text-gray-500 border-t border-gray-700 pt-8">
          <p className="mb-2">ZENITHICS PRIVATE LIMITED | Pune, Maharashtra, India</p>
          <p>&copy; {new Date().getFullYear()} Zenithics. All Rights Reserved.</p>
           {/* Add language/contrast toggles here if needed */}
        </div>
      </div>
    </footer>
  );
}