import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiMapPin, FiDownload, FiShare2, FiX } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const BookingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      const response = await api.get(`/bookings/${id}`);
      setBooking(response.data.booking);
    } catch (error) {
      console.error('Failed to load booking:', error);
      toast.error('Booking not found');
      navigate('/my-bookings');
    }
    setLoading(false);
  };

  const handleDownload = async () => {
    try {
      const response = await api.get(`/bookings/${id}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ticket-${booking.bookingCode}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Ticket downloaded!');
    } catch (error) {
      toast.error('Failed to download ticket');
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const response = await api.post(`/bookings/${id}/cancel`, { reason: cancelReason });
      toast.success(`Booking cancelled. Refund: $${response.data.refundAmount}`);
      setShowCancelModal(false);
      loadBooking();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
    setCancelling(false);
  };

  const handleShare = async () => {
    const shareData = {
      title: `Booking: ${booking.event?.title}`,
      text: `I'm attending ${booking.event?.title}!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (!booking) {
    return null;
  }

  const canCancel = booking.status === 'confirmed' &&
    new Date(`${booking.show?.showDate}T${booking.show?.showTime}`) > new Date(Date.now() + 24 * 60 * 60 * 1000);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/my-bookings"
        className="text-gray-600 hover:text-gray-900 flex items-center space-x-2 mb-6"
      >
        <span>← Back to My Bookings</span>
      </Link>

      {/* Booking Card */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className={`p-6 ${
          booking.status === 'confirmed' ? 'bg-green-600' :
          booking.status === 'cancelled' ? 'bg-red-600' : 'bg-blue-600'
        } text-white`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-80">Booking Code</p>
              <p className="text-2xl font-bold">{booking.bookingCode}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm">
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            </div>
            {booking.qrCode && booking.status === 'confirmed' && (
              <img
                src={booking.qrCode}
                alt="QR Code"
                className="w-28 h-28 bg-white p-1 rounded-lg"
              />
            )}
          </div>
        </div>

        {/* Event Details */}
        <div className="p-6">
          <div className="flex space-x-4 mb-6">
            <img
              src={booking.event?.posterUrl || 'https://via.placeholder.com/100x150'}
              alt={booking.event?.title}
              className="w-24 h-36 object-cover rounded-lg"
            />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {booking.event?.title}
              </h2>
              <div className="space-y-1 text-gray-600">
                <div className="flex items-center space-x-2">
                  <FiCalendar className="w-4 h-4" />
                  <span>
                    {new Date(booking.show?.showDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <FiClock className="w-4 h-4" />
                  <span>{booking.show?.showTime?.slice(0, 5)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FiMapPin className="w-4 h-4" />
                  <span>{booking.event?.venue?.name}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Seats */}
          <div className="border-t pt-4 mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Seats</p>
            <div className="flex flex-wrap gap-2">
              {booking.seats?.map((seat, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 rounded-full text-sm font-medium"
                >
                  {seat.label} ({seat.category})
                </span>
              ))}
            </div>
          </div>

          {/* Payment Details */}
          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Payment Summary</p>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>${booking.totalAmount}</span>
              </div>
              {parseFloat(booking.discount) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${booking.discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Taxes</span>
                <span>${booking.taxes}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Convenience Fee</span>
                <span>${booking.convenienceFee}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t">
                <span>Total Paid</span>
                <span>${booking.finalAmount}</span>
              </div>
              {booking.refundAmount && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>Refund Amount</span>
                  <span>${booking.refundAmount}</span>
                </div>
              )}
            </div>
            <div className="mt-3 text-xs text-gray-500">
              <p>Transaction ID: {booking.transactionId}</p>
              <p>Payment Method: {booking.paymentMethod}</p>
              <p>Booked on: {new Date(booking.createdAt).toLocaleString()}</p>
            </div>
          </div>

          {/* Cancellation Info */}
          {booking.status === 'cancelled' && (
            <div className="mt-4 p-4 bg-red-50 rounded-lg">
              <p className="text-sm font-medium text-red-800">Cancellation Details</p>
              <p className="text-sm text-red-600 mt-1">Reason: {booking.cancellationReason}</p>
              <p className="text-sm text-red-600">Cancelled on: {new Date(booking.cancelledAt).toLocaleString()}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        {booking.status === 'confirmed' && (
          <div className="p-6 border-t bg-gray-50 flex flex-wrap gap-3">
            <button
              onClick={handleDownload}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <FiDownload className="w-4 h-4" />
              <span>Download Ticket</span>
            </button>
            <button
              onClick={handleShare}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              <FiShare2 className="w-4 h-4" />
              <span>Share</span>
            </button>
            {canCancel && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="flex items-center space-x-2 px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50"
              >
                <FiX className="w-4 h-4" />
                <span>Cancel Booking</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancel Booking</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to cancel this booking? You will receive a refund of 80% of the total amount.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason for cancellation
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                rows={3}
                placeholder="Optional"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingDetailPage;
