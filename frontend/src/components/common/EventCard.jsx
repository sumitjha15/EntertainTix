import { Link } from 'react-router-dom';
import { FiStar, FiClock, FiMapPin } from 'react-icons/fi';

const EventCard = ({ event, view = 'grid' }) => {
  const minPrice = event.seatCategories?.length > 0
    ? Math.min(...event.seatCategories.map(c => parseFloat(c.price)))
    : null;

  const nextShow = event.shows?.find(s => new Date(`${s.showDate}T${s.showTime}`) > new Date());

  if (view === 'list') {
    return (
      <Link to={`/events/${event.id}`} className="event-card flex">
        <img
          src={event.posterUrl || 'https://via.placeholder.com/200x300?text=No+Image'}
          alt={event.title}
          className="w-32 h-48 object-cover"
        />
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">{event.title}</h3>
              <p className="text-sm text-gray-500 capitalize">{event.category} • {event.genre}</p>
            </div>
            {event.rating > 0 && (
              <div className="flex items-center space-x-1 bg-green-100 text-green-700 px-2 py-1 rounded">
                <FiStar className="w-4 h-4 fill-current" />
                <span className="text-sm font-medium">{event.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          <p className="text-sm text-gray-600 mt-2 line-clamp-2">{event.description}</p>

          <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
            {event.duration && (
              <span className="flex items-center space-x-1">
                <FiClock className="w-4 h-4" />
                <span>{event.duration} min</span>
              </span>
            )}
            <span className="flex items-center space-x-1">
              <FiMapPin className="w-4 h-4" />
              <span>{event.venue?.name}</span>
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            {nextShow && (
              <p className="text-sm text-primary-600">
                {new Date(nextShow.showDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            )}
            {minPrice && (
              <p className="font-semibold text-gray-900">From ${minPrice}</p>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/events/${event.id}`} className="event-card">
      <div className="relative">
        <img
          src={event.posterUrl || 'https://via.placeholder.com/300x450?text=No+Image'}
          alt={event.title}
          className="w-full h-64 object-cover"
        />
        {event.rating > 0 && (
          <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black bg-opacity-70 text-white px-2 py-1 rounded">
            <FiStar className="w-3 h-3 fill-current text-yellow-400" />
            <span className="text-sm font-medium">{event.rating.toFixed(1)}</span>
          </div>
        )}
        {event.isFeatured && (
          <div className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
            Featured
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 line-clamp-1">{event.title}</h3>
        <p className="text-sm text-gray-500 capitalize">{event.category}</p>

        {event.genre && (
          <p className="text-xs text-gray-400 mt-1">{event.genre}</p>
        )}

        <div className="mt-3 flex items-center justify-between">
          {nextShow ? (
            <p className="text-sm text-gray-600">
              {new Date(nextShow.showDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          ) : (
            <p className="text-sm text-gray-400">No upcoming shows</p>
          )}
          {minPrice && (
            <p className="text-sm font-semibold text-primary-600">${minPrice}</p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
