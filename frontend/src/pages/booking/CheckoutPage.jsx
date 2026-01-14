import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiClock, FiTag, FiCreditCard, FiSmartphone, FiGlobe, FiDollarSign } from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    selectedSeats, selectedEvent, selectedShow, lockExpiresAt,
    promoCode, discount, applyPromoCode, removePromoCode, clearCart
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [availableOffers, setAvailableOffers] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [timeRemaining, setTimeRemaining] = useState(300);
  const [contactInfo, setContactInfo] = useState({
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (!selectedSeats?.length || !selectedShow) {
      navigate('/');
      return;
    }
    loadOffers();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!lockExpiresAt) return;

    const interval = setInterval(() => {
      const now = new Date();
      const expiry = new Date(lockExpiresAt);
      const diff = Math.max(0, Math.floor((expiry - now) / 1000));
      setTimeRemaining(diff);

      if (diff === 0) {
        toast.error('Session expired. Please select seats again.');
        clearCart();
        navigate('/');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lockExpiresAt]);

  const loadOffers = async () => {
    try {
      const response = await api.get('/bookings/offers', {
        params: { eventId: selectedEvent?.id, amount: getTotalAmount() },
      });
      setAvailableOffers(response.data.offers);
    } catch (error) {
      console.error('Failed to load offers:', error);
    }
  };

  const getTotalAmount = () => {
    return selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
  };

  const getTaxes = () => {
    const taxable = getTotalAmount() - discount;
    return parseFloat((taxable * 0.18).toFixed(2));
  };

  const getConvenienceFee = () => {
    const taxable = getTotalAmount() - discount;
    return parseFloat((taxable * 0.025).toFixed(2));
  };

  const getFinalAmount = () => {
    return getTotalAmount() - discount + getTaxes() + getConvenienceFee();
  };

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;

    setValidatingPromo(true);
    try {
      const response = await api.post('/bookings/validate-promo', {
        code: promoInput,
        eventId: selectedEvent?.id,
        amount: getTotalAmount(),
        paymentMethod: selectedPayment,
      });

      if (response.data.valid) {
        applyPromoCode(response.data.promoCode, response.data.discount);
        toast.success(`Discount of $${response.data.discount} applied!`);
        setPromoInput('');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid promo code');
    }
    setValidatingPromo(false);
  };

  const handleApplyOffer = async (offer) => {
    setPromoInput(offer.code);
    await handleApplyPromo();
  };

  const handlePayment = async () => {
    if (!contactInfo.email) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/bookings', {
        showId: selectedShow.id,
        seatIds: selectedSeats.map((s) => s.id),
        promoCode: promoCode?.code,
        paymentMethod: selectedPayment,
        contactEmail: contactInfo.email,
        contactPhone: contactInfo.phone,
      });

      toast.success('Booking confirmed!');
      clearCart();
      navigate(`/confirmation/${response.data.booking.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    }
    setLoading(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: FiCreditCard },
    { id: 'upi', name: 'UPI', icon: FiSmartphone },
    { id: 'netbanking', name: 'Net Banking', icon: FiGlobe },
    { id: 'wallet', name: 'Wallet', icon: FiDollarSign },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Timer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-yellow-800">
          <FiClock className="w-5 h-5" />
          <span>Complete payment within</span>
        </div>
        <span className="text-xl font-bold text-yellow-800">{formatTime(timeRemaining)}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={contactInfo.email}
                  onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={contactInfo.phone}
                  onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>
          </div>

          {/* Promo Code */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Apply Promo Code</h2>

            {promoCode ? (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <FiTag className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">{promoCode.code}</span>
                  <span className="text-green-600">- ${discount} off</span>
                </div>
                <button
                  onClick={removePromoCode}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter promo code"
                />
                <button
                  onClick={handleApplyPromo}
                  disabled={validatingPromo || !promoInput}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  {validatingPromo ? 'Checking...' : 'Apply'}
                </button>
              </div>
            )}

            {/* Available Offers */}
            {!promoCode && availableOffers.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Available Offers</p>
                <div className="space-y-2">
                  {availableOffers.map((offer) => (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:border-primary-300"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{offer.name}</p>
                        <p className="text-sm text-gray-500">{offer.description}</p>
                        <p className="text-xs text-primary-600 mt-1">Code: {offer.code}</p>
                      </div>
                      <button
                        onClick={() => handleApplyOffer(offer)}
                        className="px-4 py-1 text-primary-600 border border-primary-600 rounded hover:bg-primary-50"
                      >
                        Apply
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Payment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPayment(method.id)}
                    className={`flex items-center space-x-3 p-4 border rounded-lg transition-colors ${
                      selectedPayment === method.id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${selectedPayment === method.id ? 'text-primary-600' : 'text-gray-400'}`} />
                    <span className={selectedPayment === method.id ? 'text-primary-700 font-medium' : 'text-gray-700'}>
                      {method.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedPayment === 'card' && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-3">Test Card Numbers:</p>
                <p className="text-sm font-mono">4242 4242 4242 4242 (Success)</p>
                <p className="text-sm font-mono">4000 0000 0000 0002 (Declined)</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

            {/* Event Info */}
            <div className="flex space-x-4 mb-4 pb-4 border-b">
              <img
                src={selectedEvent?.posterUrl || 'https://via.placeholder.com/80x120'}
                alt={selectedEvent?.title}
                className="w-20 h-28 object-cover rounded-lg"
              />
              <div>
                <h3 className="font-medium text-gray-900">{selectedEvent?.title}</h3>
                <p className="text-sm text-gray-500">
                  {new Date(selectedShow?.showDate).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric'
                  })}
                </p>
                <p className="text-sm text-gray-500">{selectedShow?.showTime?.slice(0, 5)}</p>
                <p className="text-sm text-gray-500">{selectedEvent?.venue?.name}</p>
              </div>
            </div>

            {/* Seats */}
            <div className="mb-4 pb-4 border-b">
              <p className="text-sm font-medium text-gray-700 mb-2">
                {selectedSeats.length} Ticket(s)
              </p>
              <p className="text-sm text-gray-500">
                {selectedSeats.map((s) => s.label).join(', ')}
              </p>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 mb-4 pb-4 border-b">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>${getTotalAmount().toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Taxes (18% GST)</span>
                <span>${getTaxes().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Convenience Fee</span>
                <span>${getConvenienceFee().toFixed(2)}</span>
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between text-lg font-semibold mb-6">
              <span>Total</span>
              <span>${getFinalAmount().toFixed(2)}</span>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing...' : `Pay $${getFinalAmount().toFixed(2)}`}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              By clicking Pay, you agree to our Terms & Conditions
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
