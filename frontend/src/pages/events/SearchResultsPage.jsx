import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { useLocation } from '../../context/LocationContext';
import EventCard from '../../components/common/EventCard';
import Loading from '../../components/common/Loading';

const SearchResultsPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const { selectedCity } = useLocation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (query) {
      searchEvents();
    }
  }, [query, selectedCity]);

  const searchEvents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/events/search', {
        params: { q: query, city: selectedCity?.name },
      });
      setEvents(response.data.events);
    } catch (error) {
      console.error('Search failed:', error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Search results for "{query}"
      </h1>
      <p className="text-gray-500 mb-6">
        {events.length} {events.length === 1 ? 'result' : 'results'} found
      </p>

      {loading ? (
        <Loading />
      ) : events.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg mb-4">No events found for "{query}"</p>
          <p className="text-gray-400">Try adjusting your search or browse our categories</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;
