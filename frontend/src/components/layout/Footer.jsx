import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiYoutube } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-semibold mb-4">Entertainment</h3>
            <ul className="space-y-2">
              <li><Link to="/category/movie" className="hover:text-white transition-colors">Movies</Link></li>
              <li><Link to="/category/concert" className="hover:text-white transition-colors">Concerts</Link></li>
              <li><Link to="/category/sports" className="hover:text-white transition-colors">Sports</Link></li>
              <li><Link to="/category/theatre" className="hover:text-white transition-colors">Theatre</Link></li>
              <li><Link to="/category/comedy" className="hover:text-white transition-colors">Comedy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Help</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">For Partners</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">List Your Event</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Partner Login</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Reseller Program</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Corporate Bookings</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Connect With Us</h3>
            <div className="flex space-x-4 mb-4">
              <a href="#" className="hover:text-white transition-colors"><FiFacebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-white transition-colors"><FiTwitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-white transition-colors"><FiInstagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-white transition-colors"><FiYoutube className="w-5 h-5" /></a>
            </div>
            <h3 className="text-white font-semibold mb-2">Download App</h3>
            <div className="space-y-2">
              <a href="#" className="block">
                <img src="https://via.placeholder.com/120x40?text=App+Store" alt="App Store" className="h-10" />
              </a>
              <a href="#" className="block">
                <img src="https://via.placeholder.com/120x40?text=Play+Store" alt="Play Store" className="h-10" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} EntertainTix. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
