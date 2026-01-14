import { useState, useEffect } from 'react';
import { FiSearch, FiUser, FiMail, FiPhone, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ role: '', search: '', active: '' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [userBookings, setUserBookings] = useState([]);

  useEffect(() => {
    loadUsers();
  }, [pagination.page, filters]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/users', {
        params: { page: pagination.page, ...filters },
      });
      setUsers(response.data.users);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
    setLoading(false);
  };

  const handleToggleStatus = async (user) => {
    try {
      await api.post(`/admin/users/${user.id}/toggle-status`);
      toast.success(`User ${user.isActive ? 'disabled' : 'enabled'}`);
      loadUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const viewUserDetails = async (user) => {
    setSelectedUser(user);
    try {
      const response = await api.get(`/admin/users/${user.id}`);
      setUserBookings(response.data.bookings);
    } catch (error) {
      console.error('Failed to load user details:', error);
    }
  };

  const getRoleBadge = (role) => {
    const styles = {
      user: 'bg-gray-100 text-gray-700',
      admin: 'bg-blue-100 text-blue-700',
      super_admin: 'bg-purple-100 text-purple-700',
      event_manager: 'bg-green-100 text-green-700',
      support: 'bg-yellow-100 text-yellow-700',
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[role] || styles.user}`}>
        {role.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Users</h1>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
            <option value="event_manager">Event Manager</option>
            <option value="support">Support</option>
          </select>
          <select
            value={filters.active}
            onChange={(e) => setFilters({ ...filters, active: e.target.value })}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Disabled</option>
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Users List */}
        <div className={`bg-white rounded-xl shadow-sm overflow-hidden ${selectedUser ? 'flex-1' : 'w-full'}`}>
          {loading ? (
            <Loading />
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No users found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className={`hover:bg-gray-50 cursor-pointer ${selectedUser?.id === user.id ? 'bg-primary-50' : ''}`}
                      onClick={() => viewUserDetails(user)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                            {user.profilePicture ? (
                              <img src={user.profilePicture} alt="" className="w-10 h-10 rounded-full" />
                            ) : (
                              <FiUser className="w-5 h-5 text-primary-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.fullName}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{user.phone || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {user.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {user.role !== 'super_admin' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleToggleStatus(user); }}
                            className={`p-2 rounded ${user.isActive ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                            title={user.isActive ? 'Disable User' : 'Enable User'}
                          >
                            {user.isActive ? <FiToggleRight className="w-5 h-5" /> : <FiToggleLeft className="w-5 h-5" />}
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

        {/* User Details Panel */}
        {selectedUser && (
          <div className="w-80 bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">User Details</h3>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-3">
                {selectedUser.profilePicture ? (
                  <img src={selectedUser.profilePicture} alt="" className="w-16 h-16 rounded-full" />
                ) : (
                  <FiUser className="w-8 h-8 text-primary-600" />
                )}
              </div>
              <h4 className="font-semibold text-gray-900">{selectedUser.fullName}</h4>
              {getRoleBadge(selectedUser.role)}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2 text-gray-600">
                <FiMail className="w-4 h-4" />
                <span>{selectedUser.email}</span>
              </div>
              {selectedUser.phone && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <FiPhone className="w-4 h-4" />
                  <span>{selectedUser.phone}</span>
                </div>
              )}
              <div className="pt-3 border-t">
                <p className="text-gray-500 text-xs">Preferred City</p>
                <p>{selectedUser.preferredCity || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Joined</p>
                <p>{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="mt-6 pt-4 border-t">
              <h4 className="font-medium text-gray-900 mb-3">Recent Bookings</h4>
              {userBookings.length === 0 ? (
                <p className="text-sm text-gray-500">No bookings</p>
              ) : (
                <div className="space-y-2">
                  {userBookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="p-2 bg-gray-50 rounded text-sm">
                      <p className="font-medium">{booking.event?.title}</p>
                      <p className="text-xs text-gray-500">
                        {booking.bookingCode} • ${booking.finalAmount}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
