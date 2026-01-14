import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Carousel = ({ events }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (events.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % events.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [events.length]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + events.length) % events.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % events.length);
  };

  if (!events || events.length === 0) {
    return (
      <div className="h-96 bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl flex items-center justify-center">
        <p className="text-white text-xl">Featured Events Coming Soon</p>
      </div>
    );
  }

  const currentEvent = events[currentIndex];

  return (
    <div className="relative h-96 md:h-[500px] rounded-xl overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500"
        style={{
          backgroundImage: `url(${currentEvent.posterUrl || 'https://via.placeholder.com/1200x500?text=Featured+Event'})`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-lg animate-fadeIn">
            <span className="inline-block px-3 py-1 bg-primary-600 text-white text-sm rounded-full mb-4 capitalize">
              {currentEvent.category}
            </span>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
              {currentEvent.title}
            </h1>
            <p className="text-gray-200 mb-6 line-clamp-2">
              {currentEvent.description}
            </p>
            <div className="flex items-center space-x-4">
              <Link
                to={`/events/${currentEvent.id}`}
                className="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                Book Now
              </Link>
              {currentEvent.seatCategories?.[0] && (
                <span className="text-white">
                  From ${Math.min(...currentEvent.seatCategories.map(c => parseFloat(c.price)))}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {events.length > 1 && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
          >
            <FiChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
          >
            <FiChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Dots */}
      {events.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {events.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? 'bg-white w-6' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;
