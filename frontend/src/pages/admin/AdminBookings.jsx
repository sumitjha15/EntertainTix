import { useState, useEffect } from 'react';
import { FiSearch, FiDownload, FiX } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    loadBookings();
  }, [pagination.page, filters]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/bookings', {
        params: { page: pagination.page, ...filters },
      });
      setBookings(response.data.bookings);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to load bookings:', error);
    }
    setLoading(false);
  };

  const handleCancel = async () => {
    if (!cancelModal) return;
    try {
      await api.post(`/admin/bookings/${cancelModal.id}/cancel`, {
        reason: cancelReason,
        fullRefund: true,
      });
      toast.success('Booking cancelled and refunded');
      setCancelModal(null);
      setCancelReason('');
      loadBookings();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const exportBookings = async () => {
    try {
      const response = await api.get('/admin/bookings', {
        params: { ...filters, limit: 1000 },
      });

      const csv = [
        ['Booking Code', 'Customer', 'Email', 'Event', 'Date', 'Seats', 'Amount', 'Status'],
        ...response.data.bookings.map(b => [
          b.bookingCode,
          b.user?.fullName,
          b.user?.email,
          b.event?.title,
          b.show?.showDate,
          b.seats?.map(s => s.label).join(', '),
          b.finalAmount,
          b.status,
        ]),
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      toast.success('Bookings exported');
    } catch (error) {
      toast.error('Failed to export bookings');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      confirmed: 'bg-green-100 text-green-700',
      completed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-red-100 text-red-700',
      pending: 'bg-yellow-100 text-yellow-700',
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Bookings</h1>
        <button
          onClick={exportBookings}
          className="flex items-center space-x-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
        >
          <FiDownload className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by code or email..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <Loading />
        ) : bookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No bookings found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date/Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seats</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm">{booking.bookingCode}</span>
                      <p className="text-xs text-gray-500">
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{booking.user?.fullName}</p>
                      <p className="text-sm text-gray-500">{booking.user?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900">{booking.event?.title}</p>
                      <p className="text-xs text-gray-500 capitalize">{booking.event?.category}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p>{booking.show?.showDate}</p>
                      <p className="text-sm text-gray-500">{booking.show?.showTime?.slice(0, 5)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm">{booking.seats?.map(s => s.label).join(', ')}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="font-semibold">${booking.finalAmount}</p>
                      {booking.refundAmount && (
                        <p className="text-xs text-green-600">Refund: ${booking.refundAmount}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(booking.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => setCancelModal(booking)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          title="Cancel Booking"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t flex justify-center space-x-2">
            {[...Array(pagination.totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPagination({ ...pagination, page: i + 1 })}
                className={`w-10 h-10 rounded-lg ${
                  pagination.page === i + 1
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancel Booking</h3>
            <p className="text-gray-600 mb-2">
              Cancel booking <strong>{cancelModal.bookingCode}</strong>?
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Customer: {cancelModal.user?.fullName} ({cancelModal.user?.email})
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cancellation Reason
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                rows={3}
                placeholder="Enter reason for cancellation"
              />
            </div>
            <p className="text-sm text-green-600 mb-4">
              Full refund of ${cancelModal.finalAmount} will be issued.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setCancelModal(null)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Cancel & Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
