import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiStar, FiClock, FiMapPin, FiCalendar, FiShare2,
  FiHeart, FiChevronRight, FiPlay, FiUser
} from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { setSelectedEvent, setSelectedShow } = useCart();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedShowId, setSelectedShowId] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/events/${id}`);
      setEvent(response.data.event);

      // Select first available date
      if (response.data.event.shows?.length > 0) {
        const firstShow = response.data.event.shows[0];
        setSelectedDate(firstShow.showDate);
      }
    } catch (error) {
      console.error('Failed to load event:', error);
      toast.error('Event not found');
      navigate('/events');
    }
    setLoading(false);
  };

  const getShowsForDate = (date) => {
    return event?.shows?.filter(s => s.showDate === date) || [];
  };

  const getUniqueDates = () => {
    if (!event?.shows) return [];
    const dates = [...new Set(event.shows.map(s => s.showDate))];
    return dates.sort();
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      toast.error('Please login to book tickets');
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    if (!selectedShowId) {
      toast.error('Please select a show time');
      return;
    }

    const show = event.shows.find(s => s.id === selectedShowId);
    setSelectedEvent(event);
    setSelectedShow(show);
    navigate(`/select-seats/${selectedShowId}`);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: event.description,
          url,
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  if (!event) {
    return null;
  }

  const minPrice = event.seatCategories?.length > 0
    ? Math.min(...event.seatCategories.map(c => parseFloat(c.price)))
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative h-80 md:h-96 bg-gray-900">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url(${event.posterUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-end space-y-4 md:space-y-0 md:space-x-6">
            <img
              src={event.posterUrl || 'https://via.placeholder.com/200x300'}
              alt={event.title}
              className="w-32 md:w-48 rounded-lg shadow-xl hidden md:block"
            />
            <div className="flex-1 text-white">
              <div className="flex items-center space-x-2 mb-2">
                <span className="px-2 py-1 bg-primary-600 rounded text-sm capitalize">
                  {event.category}
                </span>
                {event.ageRestriction && (
                  <span className="px-2 py-1 bg-gray-700 rounded text-sm">
                    {event.ageRestriction}
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{event.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-gray-300">
                {event.rating > 0 && (
                  <div className="flex items-center space-x-1">
                    <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                    <span>{event.rating.toFixed(1)}</span>
                    <span className="text-sm">({event.totalRatings} reviews)</span>
                  </div>
                )}
                {event.duration && (
                  <div className="flex items-center space-x-1">
                    <FiClock className="w-4 h-4" />
                    <span>{event.duration} min</span>
                  </div>
                )}
                {event.genre && (
                  <span>{event.genre}</span>
                )}
                {event.language && (
                  <span>{event.language}</span>
                )}
              </div>
            </div>
            <div className="flex space-x-2">
              {event.trailerUrl && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 text-white"
                >
                  <FiPlay className="w-4 h-4" />
                  <span>Trailer</span>
                </button>
              )}
              <button
                onClick={handleShare}
                className="p-2 bg-white/20 rounded-lg hover:bg-white/30 text-white"
              >
                <FiShare2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <section className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4">About</h2>
              <p className="text-gray-600 whitespace-pre-line">{event.description}</p>
            </section>

            {/* Cast/Artists */}
            {event.artists?.length > 0 && (
              <section className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-4">
                  {event.category === 'movie' ? 'Cast' : 'Artists'}
                </h2>
                <div className="flex flex-wrap gap-3">
                  {event.artists.map((artist, index) => (
                    <div key={index} className="flex items-center space-x-2 bg-gray-50 rounded-full px-4 py-2">
                      <FiUser className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">{artist}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Venue */}
            <section className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4">Venue</h2>
              <div className="flex items-start space-x-3">
                <FiMapPin className="w-5 h-5 text-primary-600 mt-1" />
                <div>
                  <p className="font-medium text-gray-900">{event.venue?.name}</p>
                  <p className="text-gray-600">{event.venue?.address}</p>
                  <p className="text-gray-500">{event.venue?.city?.name}, {event.venue?.city?.state}</p>
                </div>
              </div>
              {event.venue?.latitude && (
                <div className="mt-4 h-48 bg-gray-200 rounded-lg overflow-hidden">
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    src={`https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=${event.venue.latitude},${event.venue.longitude}`}
                    allowFullScreen
                  />
                </div>
              )}
            </section>

            {/* Reviews */}
            <section className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Reviews</h2>
                {event.rating > 0 && (
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1 bg-green-100 text-green-700 px-3 py-1 rounded-lg">
                      <FiStar className="w-4 h-4 fill-current" />
                      <span className="font-semibold">{event.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-gray-500">{event.totalRatings} reviews</span>
                  </div>
                )}
              </div>

              {event.reviews?.length > 0 ? (
                <div className="space-y-4">
                  {event.reviews.map((review) => (
                    <div key={review.id} className="border-b pb-4 last:border-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-medium">
                            {review.user?.fullName?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{review.user?.fullName}</p>
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <FiStar
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-gray-600 ml-13">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No reviews yet</p>
              )}
            </section>

            {/* Terms */}
            {event.termsAndConditions && (
              <section className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Terms & Conditions</h2>
                <p className="text-gray-600 text-sm whitespace-pre-line">{event.termsAndConditions}</p>
              </section>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
              <h3 className="text-lg font-semibold mb-4">Book Tickets</h3>

              {/* Date Selection */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Select Date</p>
                <div className="flex space-x-2 overflow-x-auto pb-2">
                  {getUniqueDates().map((date) => {
                    const dateObj = new Date(date);
                    const isSelected = selectedDate === date;
                    return (
                      <button
                        key={date}
                        onClick={() => {
                          setSelectedDate(date);
                          setSelectedShowId(null);
                        }}
                        className={`flex-shrink-0 px-4 py-2 rounded-lg border text-center ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-primary-300'
                        }`}
                      >
                        <p className="text-xs text-gray-500">
                          {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                        </p>
                        <p className="font-semibold">
                          {dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Selection */}
              {selectedDate && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">Select Time</p>
                  <div className="grid grid-cols-3 gap-2">
                    {getShowsForDate(selectedDate).map((show) => {
                      const isSelected = selectedShowId === show.id;
                      const isSoldOut = show.availableSeats === 0;
                      return (
                        <button
                          key={show.id}
                          onClick={() => !isSoldOut && setSelectedShowId(show.id)}
                          disabled={isSoldOut}
                          className={`px-3 py-2 rounded-lg border text-sm ${
                            isSelected
                              ? 'border-primary-600 bg-primary-50 text-primary-700'
                              : isSoldOut
                              ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                        >
                          {show.showTime.slice(0, 5)}
                          {isSoldOut && <span className="block text-xs">Sold Out</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price Info */}
              {minPrice && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Starting from</p>
                  <p className="text-2xl font-bold text-gray-900">${minPrice}</p>
                </div>
              )}

              {/* Seat Categories */}
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">Seat Categories</p>
                <div className="space-y-2">
                  {event.seatCategories?.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-sm text-gray-700">{cat.name}</span>
                      </div>
                      <span className="font-medium">${cat.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Book Button */}
              <button
                onClick={handleBookNow}
                disabled={!selectedShowId}
                className="w-full py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {selectedShowId ? 'Book Now' : 'Select a show time'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && event.trailerUrl && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
          onClick={() => setShowTrailer(false)}
        >
          <div className="w-full max-w-4xl aspect-video">
            <iframe
              width="100%"
              height="100%"
              src={event.trailerUrl.replace('watch?v=', 'embed/')}
              frameBorder="0"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetailPage;
