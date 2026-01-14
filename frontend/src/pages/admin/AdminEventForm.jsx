import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import api from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const AdminEventForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [venues, setVenues] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'movie',
    genre: '',
    language: 'English',
    duration: '',
    ageRestriction: '',
    artists: [''],
    posterUrl: '',
    trailerUrl: '',
    termsAndConditions: '',
    venueId: '',
    isFeatured: false,
    status: 'draft',
  });

  const [seatCategories, setSeatCategories] = useState([
    { name: 'VIP', price: 100, color: '#FFD700', totalSeats: 20 },
    { name: 'Premium', price: 75, color: '#C0C0C0', totalSeats: 40 },
    { name: 'Regular', price: 50, color: '#CD7F32', totalSeats: 60 },
  ]);

  const [shows, setShows] = useState([
    { showDate: '', showTime: '18:00' },
  ]);

  useEffect(() => {
    loadVenues();
    if (isEdit) {
      loadEvent();
    }
  }, [id]);

  const loadVenues = async () => {
    try {
      const response = await api.get('/admin/venues');
      setVenues(response.data.venues);
    } catch (error) {
      console.error('Failed to load venues:', error);
    }
  };

  const loadEvent = async () => {
    try {
      const response = await api.get(`/events/${id}`);
      const event = response.data.event;
      setFormData({
        title: event.title,
        description: event.description || '',
        category: event.category,
        genre: event.genre || '',
        language: event.language || 'English',
        duration: event.duration || '',
        ageRestriction: event.ageRestriction || '',
        artists: event.artists?.length ? event.artists : [''],
        posterUrl: event.posterUrl || '',
        trailerUrl: event.trailerUrl || '',
        termsAndConditions: event.termsAndConditions || '',
        venueId: event.venueId,
        isFeatured: event.isFeatured,
        status: event.status,
      });
      if (event.seatCategories?.length) {
        setSeatCategories(event.seatCategories.map(c => ({
          name: c.name,
          price: parseFloat(c.price),
          color: c.color,
          totalSeats: c.totalSeats,
        })));
      }
    } catch (error) {
      console.error('Failed to load event:', error);
      toast.error('Event not found');
      navigate('/admin/events');
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleArtistChange = (index, value) => {
    const newArtists = [...formData.artists];
    newArtists[index] = value;
    setFormData((prev) => ({ ...prev, artists: newArtists }));
  };

  const addArtist = () => {
    setFormData((prev) => ({ ...prev, artists: [...prev.artists, ''] }));
  };

  const removeArtist = (index) => {
    setFormData((prev) => ({
      ...prev,
      artists: prev.artists.filter((_, i) => i !== index),
    }));
  };

  const handleCategoryChange = (index, field, value) => {
    const updated = [...seatCategories];
    updated[index] = { ...updated[index], [field]: value };
    setSeatCategories(updated);
  };

  const addCategory = () => {
    setSeatCategories([...seatCategories, { name: '', price: 0, color: '#4CAF50', totalSeats: 0 }]);
  };

  const removeCategory = (index) => {
    setSeatCategories(seatCategories.filter((_, i) => i !== index));
  };

  const handleShowChange = (index, field, value) => {
    const updated = [...shows];
    updated[index] = { ...updated[index], [field]: value };
    setShows(updated);
  };

  const addShow = () => {
    setShows([...shows, { showDate: '', showTime: '18:00' }]);
  };

  const removeShow = (index) => {
    setShows(shows.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.venueId) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!isEdit && shows.some(s => !s.showDate)) {
      toast.error('Please add at least one show with a date');
      return;
    }

    setSaving(true);
    try {
      const data = {
        ...formData,
        artists: formData.artists.filter(a => a.trim()),
        seatCategories: seatCategories.filter(c => c.name && c.totalSeats > 0),
        shows: shows.filter(s => s.showDate),
      };

      if (isEdit) {
        await api.put(`/admin/events/${id}`, data);
        toast.success('Event updated successfully');
      } else {
        await api.post('/admin/events', data);
        toast.success('Event created successfully');
      }
      navigate('/admin/events');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save event');
    }
    setSaving(false);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        {isEdit ? 'Edit Event' : 'Create New Event'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="movie">Movie</option>
                <option value="concert">Concert</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
                <option value="comedy">Comedy</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
              <input
                type="text"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                placeholder="Action, Comedy, Drama..."
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
              <input
                type="text"
                name="language"
                value={formData.language}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age Restriction</label>
              <input
                type="text"
                name="ageRestriction"
                value={formData.ageRestriction}
                onChange={handleChange}
                placeholder="PG-13, R, etc."
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Venue *</label>
              <select
                name="venueId"
                value={formData.venueId}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Select Venue</option>
                {venues.map((venue) => (
                  <option key={venue.id} value={venue.id}>{venue.name} - {venue.city?.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Media */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Media</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Poster URL</label>
              <input
                type="url"
                name="posterUrl"
                value={formData.posterUrl}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trailer URL</label>
              <input
                type="url"
                name="trailerUrl"
                value={formData.trailerUrl}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Artists */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Artists / Cast</h2>
          <div className="space-y-2">
            {formData.artists.map((artist, index) => (
              <div key={index} className="flex space-x-2">
                <input
                  type="text"
                  value={artist}
                  onChange={(e) => handleArtistChange(index, e.target.value)}
                  placeholder="Artist name"
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                {formData.artists.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArtist(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addArtist}
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
            >
              <FiPlus className="w-4 h-4" />
              <span>Add Artist</span>
            </button>
          </div>
        </div>

        {/* Seat Categories */}
        {!isEdit && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Seat Categories</h2>
            <div className="space-y-3">
              {seatCategories.map((cat, index) => (
                <div key={index} className="flex flex-wrap gap-3 items-end p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-[150px]">
                    <label className="block text-xs text-gray-500 mb-1">Name</label>
                    <input
                      type="text"
                      value={cat.name}
                      onChange={(e) => handleCategoryChange(index, 'name', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div className="w-28">
                    <label className="block text-xs text-gray-500 mb-1">Price ($)</label>
                    <input
                      type="number"
                      value={cat.price}
                      onChange={(e) => handleCategoryChange(index, 'price', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div className="w-24">
                    <label className="block text-xs text-gray-500 mb-1">Seats</label>
                    <input
                      type="number"
                      value={cat.totalSeats}
                      onChange={(e) => handleCategoryChange(index, 'totalSeats', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div className="w-16">
                    <label className="block text-xs text-gray-500 mb-1">Color</label>
                    <input
                      type="color"
                      value={cat.color}
                      onChange={(e) => handleCategoryChange(index, 'color', e.target.value)}
                      className="w-full h-10 border rounded-lg cursor-pointer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCategory(index)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addCategory}
                className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
              >
                <FiPlus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>
          </div>
        )}

        {/* Shows */}
        {!isEdit && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Shows</h2>
            <div className="space-y-3">
              {shows.map((show, index) => (
                <div key={index} className="flex flex-wrap gap-3 items-end p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-[150px]">
                    <label className="block text-xs text-gray-500 mb-1">Date</label>
                    <input
                      type="date"
                      value={show.showDate}
                      onChange={(e) => handleShowChange(index, 'showDate', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div className="w-32">
                    <label className="block text-xs text-gray-500 mb-1">Time</label>
                    <input
                      type="time"
                      value={show.showTime}
                      onChange={(e) => handleShowChange(index, 'showTime', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeShow(index)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addShow}
                className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
              >
                <FiPlus className="w-4 h-4" />
                <span>Add Show</span>
              </button>
            </div>
          </div>
        )}

        {/* Settings */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full max-w-xs px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded"
              />
              <span className="text-sm text-gray-700">Featured Event (Show in homepage carousel)</span>
            </label>
          </div>
        </div>

        {/* Terms */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Terms & Conditions</h2>
          <textarea
            name="termsAndConditions"
            value={formData.termsAndConditions}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            placeholder="Enter terms and conditions for this event..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/events')}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminEventForm;
