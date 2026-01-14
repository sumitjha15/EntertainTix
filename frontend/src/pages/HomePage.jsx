import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiFilm, FiMusic, FiAward, FiStar, FiSmile, FiCalendar } from 'react-icons/fi';
import api from '../services/api';
import { useLocation } from '../context/LocationContext';
import Carousel from '../components/common/Carousel';
import EventCard from '../components/common/EventCard';
import Loading from '../components/common/Loading';

const categories = [
  { id: 'movie', name: 'Movies', icon: FiFilm, color: 'bg-red-500' },
  { id: 'concert', name: 'Concerts', icon: FiMusic, color: 'bg-purple-500' },
  { id: 'sports', name: 'Sports', icon: FiAward, color: 'bg-green-500' },
  { id: 'theatre', name: 'Theatre', icon: FiStar, color: 'bg-yellow-500' },
  { id: 'comedy', name: 'Comedy', icon: FiSmile, color: 'bg-pink-500' },
  { id: 'other', name: 'Other', icon: FiCalendar, color: 'bg-blue-500' },
];

const HomePage = () => {
  const { selectedCity } = useLocation();
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [trendingEvents, setTrendingEvents] = useState([]);
  const [categoryEvents, setCategoryEvents] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedCity]);

  const loadData = async () => {
    setLoading(true);
    try {
      const cityParam = selectedCity?.name ? { city: selectedCity.name } : {};

      const [featuredRes, trendingRes] = await Promise.all([
        api.get('/events/featured', { params: { ...cityParam, limit: 5 } }),
        api.get('/events/trending', { params: { ...cityParam, limit: 8 } }),
      ]);

      setFeaturedEvents(featuredRes.data.events);
      setTrendingEvents(trendingRes.data.events);

      // Load events for each category
      const categoryData = {};
      for (const cat of categories.slice(0, 4)) {
        const res = await api.get(`/events/category/${cat.id}`, { params: { ...cityParam, limit: 6 } });
        categoryData[cat.id] = res.data.events;
      }
      setCategoryEvents(categoryData);
    } catch (error) {
      console.error('Failed to load home data:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Carousel events={featuredEvents} />
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="category-card bg-white rounded-xl p-4 text-center shadow-sm hover:shadow-md"
              >
                <div className={`w-12 h-12 ${cat.color} rounded-full flex items-center justify-center mx-auto mb-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <p className="font-medium text-gray-900">{cat.name}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Trending Events */}
      {trendingEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Trending in {selectedCity?.name || 'Your City'}</h2>
            <Link to="/events" className="text-primary-600 hover:text-primary-700 flex items-center space-x-1">
              <span>See All</span>
              <FiChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {trendingEvents.slice(0, 4).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}

      {/* Category Sections */}
      {Object.entries(categoryEvents).map(([catId, events]) => {
        if (events.length === 0) return null;
        const category = categories.find((c) => c.id === catId);
        return (
          <section key={catId} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{category?.name}</h2>
              <Link
                to={`/category/${catId}`}
                className="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
              >
                <span>See All</span>
                <FiChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide">
              {events.map((event) => (
                <div key={event.id} className="flex-shrink-0 w-56">
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl p-8 text-white">
          <div className="max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Get 20% Off Your First Booking!</h2>
            <p className="text-primary-100 mb-4">
              Use code WELCOME20 at checkout and save on your first entertainment experience.
            </p>
            <Link
              to="/events"
              className="inline-block bg-white text-primary-600 font-medium px-6 py-2 rounded-lg hover:bg-primary-50 transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
