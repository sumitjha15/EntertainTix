import { useState, useEffect } from 'react';
import { FiDollarSign, FiShoppingCart, FiTrendingUp, FiCalendar } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    dateFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    dateTo: new Date().toISOString().split('T')[0],
  });
  const [salesData, setSalesData] = useState(null);
  const [popularEvents, setPopularEvents] = useState([]);

  useEffect(() => {
    loadReports();
  }, [dateRange]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const [salesRes, popularRes] = await Promise.all([
        api.get('/admin/reports/sales', { params: dateRange }),
        api.get('/admin/reports/popular-events'),
      ]);
      setSalesData(salesRes.data);
      setPopularEvents(popularRes.data.events);
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Reports & Analytics</h1>

      {/* Date Range Filter */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex items-center space-x-4">
          <FiCalendar className="w-5 h-5 text-gray-400" />
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={dateRange.dateFrom}
              onChange={(e) => setDateRange({ ...dateRange, dateFrom: e.target.value })}
              className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateRange.dateTo}
              onChange={(e) => setDateRange({ ...dateRange, dateTo: e.target.value })}
              className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                ${salesData?.total?.revenue?.toLocaleString() || 0}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FiDollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {salesData?.total?.bookings || 0}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Average Order Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                ${salesData?.total?.bookings ?
                  (salesData.total.revenue / salesData.total.bookings).toFixed(2) : 0}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FiTrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by Date */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Sales</h3>
          {salesData?.byDate?.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {salesData.byDate.map((day, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(day.date).toLocaleDateString('en-US', {
                        weekday: 'short', month: 'short', day: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-gray-500">{day.count} bookings</p>
                  </div>
                  <p className="font-semibold text-green-600">${day.revenue.toFixed(2)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No sales data for this period</p>
          )}
        </div>

        {/* Sales by Event */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales by Event</h3>
          {salesData?.byEvent?.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {salesData.byEvent.map((event, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{event.title}</p>
                    <p className="text-sm text-gray-500 capitalize">{event.category} • {event.count} bookings</p>
                  </div>
                  <p className="font-semibold text-green-600">${event.revenue.toFixed(2)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No sales data for this period</p>
          )}
        </div>

        {/* Popular Events */}
        <div className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Popular Events (All Time)</h3>
          {popularEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {popularEvents.map((event, index) => (
                <div key={event.id} className="relative">
                  <div className="absolute top-2 left-2 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <img
                    src={event.posterUrl || 'https://via.placeholder.com/150x200'}
                    alt={event.title}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                  <div className="mt-2">
                    <p className="font-medium text-gray-900 line-clamp-1">{event.title}</p>
                    <p className="text-sm text-gray-500 capitalize">{event.category}</p>
                    <p className="text-sm text-primary-600 font-medium">{event.totalBookings} bookings</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No data available</p>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">{salesData?.byEvent?.length || 0}</p>
            <p className="text-sm text-gray-500">Events with Sales</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">{salesData?.byDate?.length || 0}</p>
            <p className="text-sm text-gray-500">Active Sale Days</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">
              {salesData?.byDate?.[0]?.count || 0}
            </p>
            <p className="text-sm text-gray-500">Best Day Bookings</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">
              ${salesData?.byDate?.[0]?.revenue?.toFixed(0) || 0}
            </p>
            <p className="text-sm text-gray-500">Best Day Revenue</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
