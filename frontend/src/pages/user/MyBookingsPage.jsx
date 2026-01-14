import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiMapPin, FiDownload } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  useEffect(() => {
    loadBookings();
  }, [activeTab]);

  const loadBookings = async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get('/bookings', {
        params: { status: activeTab, page, limit: 10 },
      });
      setBookings(response.data.bookings);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      toast.error('Failed to load bookings');
    }
    setLoading(false);
  };

  const handleDownload = async (bookingId, bookingCode) => {
    try {
      const response = await api.get(`/bookings/${bookingId}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ticket-${bookingCode}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Ticket downloaded!');
    } catch (error) {
      toast.error('Failed to download ticket');
    }
  };

  const tabs = [
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  const getStatusBadge = (status) => {
    const styles = {
      confirmed: 'bg-green-100 text-green-700',
      completed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-red-100 text-red-700',
      pending: 'bg-yellow-100 text-yellow-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Bookings</h1>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <Loading />
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl">
          <p className="text-gray-500 text-lg mb-4">No {activeTab} bookings found</p>
          <Link
            to="/events"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="flex">
                <img
                  src={booking.event?.posterUrl || 'https://via.placeholder.com/120x180'}
                  alt={booking.event?.title}
                  className="w-28 h-40 object-cover hidden sm:block"
                />
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        to={`/booking/${booking.id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                      >
                        {booking.event?.title}
                      </Link>
                      {getStatusBadge(booking.status)}
                    </div>
                    <p className="text-lg font-semibold text-gray-900">
                      ${booking.finalAmount}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <FiCalendar className="w-4 h-4" />
                      <span>
                        {new Date(booking.show?.showDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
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

                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Booking Code</p>
                      <p className="font-mono font-medium">{booking.bookingCode}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <p className="text-sm text-gray-500">
                        {booking.seats?.length} seat(s): {booking.seats?.map(s => s.label).join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex space-x-3">
                    <Link
                      to={`/booking/${booking.id}`}
                      className="px-4 py-2 text-sm font-medium text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50"
                    >
                      View Details
                    </Link>
                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => handleDownload(booking.id, booking.bookingCode)}
                        className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-1"
                      >
                        <FiDownload className="w-4 h-4" />
                        <span>Download</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center space-x-2 pt-4">
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => loadBookings(i + 1)}
                  className={`w-10 h-10 rounded-lg ${
                    pagination.page === i + 1
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
