import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheck, FiDownload, FiShare2, FiCalendar, FiMapPin, FiClock } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const BookingConfirmationPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      setBooking(response.data.booking);
    } catch (error) {
      console.error('Failed to load booking:', error);
      toast.error('Booking not found');
    }
    setLoading(false);
  };

  const handleDownload = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}/download`, {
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

  const handleShare = async () => {
    const shareData = {
      title: `Booking: ${booking.event?.title}`,
      text: `I'm attending ${booking.event?.title} on ${booking.show?.showDate}!`,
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

  const addToCalendar = () => {
    const event = booking.event;
    const show = booking.show;
    const startDate = new Date(`${show.showDate}T${show.showTime}`);
    const endDate = new Date(startDate.getTime() + (event.duration || 120) * 60000);

    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z/${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z&details=${encodeURIComponent(`Booking Code: ${booking.bookingCode}\nSeats: ${booking.seats.map(s => s.label).join(', ')}`)}&location=${encodeURIComponent(event.venue?.address || '')}`;

    window.open(googleCalendarUrl, '_blank');
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h1>
        <Link to="/my-bookings" className="text-primary-600 hover:text-primary-700">
          View My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Success Message */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiCheck className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
        <p className="text-gray-500">Your tickets have been booked successfully</p>
      </div>

      {/* Booking Details Card */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
        {/* Header */}
        <div className="bg-primary-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-sm">Booking Code</p>
              <p className="text-2xl font-bold">{booking.bookingCode}</p>
            </div>
            {booking.qrCode && (
              <img
                src={booking.qrCode}
                alt="QR Code"
                className="w-24 h-24 bg-white p-1 rounded-lg"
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
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Transaction ID: {booking.transactionId}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center space-x-2 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
        >
          <FiDownload className="w-5 h-5" />
          <span>Download Ticket</span>
        </button>
        <button
          onClick={addToCalendar}
          className="flex-1 flex items-center justify-center space-x-2 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          <FiCalendar className="w-5 h-5" />
          <span>Add to Calendar</span>
        </button>
        <button
          onClick={handleShare}
          className="flex-1 flex items-center justify-center space-x-2 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          <FiShare2 className="w-5 h-5" />
          <span>Share</span>
        </button>
      </div>

      {/* Important Info */}
      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h3 className="font-medium text-yellow-800 mb-2">Important Information</h3>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Please arrive at least 30 minutes before the event starts</li>
          <li>• Show your QR code or booking code at the entry gate</li>
          <li>• Carry a valid photo ID for verification</li>
          <li>• Outside food and beverages may not be allowed</li>
        </ul>
      </div>

      {/* Links */}
      <div className="mt-6 text-center">
        <Link
          to="/my-bookings"
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          View All Bookings
        </Link>
        <span className="mx-4 text-gray-300">|</span>
        <Link
          to="/"
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          Browse More Events
        </Link>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
