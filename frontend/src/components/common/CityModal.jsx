import { useState } from 'react';
import { FiX, FiMapPin, FiSearch } from 'react-icons/fi';
import { useLocation } from '../../context/LocationContext';

const CityModal = () => {
  const { cities, selectCity, setShowCityModal, detectLocation } = useLocation();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCities = cities.filter((city) =>
    city.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const popularCities = cities.slice(0, 6);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[80vh] overflow-hidden animate-slideUp">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-semibold">Select Your City</h2>
          <button
            onClick={() => setShowCityModal(false)}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          {/* Detect Location */}
          <button
            onClick={detectLocation}
            className="w-full flex items-center space-x-3 p-3 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors mb-4"
          >
            <FiMapPin className="w-5 h-5" />
            <span className="font-medium">Detect My Location</span>
          </button>

          {/* Search */}
          <div className="relative mb-4">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for your city"
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Popular Cities */}
          {!searchTerm && (
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 mb-2">Popular Cities</p>
              <div className="grid grid-cols-3 gap-2">
                {popularCities.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => selectCity(city)}
                    className="p-3 text-center border rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
                  >
                    <p className="font-medium text-gray-900">{city.name}</p>
                    <p className="text-xs text-gray-500">{city.state}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* All Cities */}
          <div className="max-h-60 overflow-y-auto">
            <p className="text-sm font-medium text-gray-500 mb-2">
              {searchTerm ? 'Search Results' : 'All Cities'}
            </p>
            <div className="space-y-1">
              {filteredCities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => selectCity(city)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-gray-900">{city.name}</p>
                    <p className="text-xs text-gray-500">{city.state}, {city.country}</p>
                  </div>
                </button>
              ))}
              {filteredCities.length === 0 && (
                <p className="text-center text-gray-500 py-4">No cities found</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CityModal;
