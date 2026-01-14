import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState(null);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCityModal, setShowCityModal] = useState(false);

  useEffect(() => {
    loadCities();
    loadSavedCity();
  }, []);

  const loadCities = async () => {
    try {
      const response = await api.get('/cities');
      setCities(response.data.cities);
    } catch (error) {
      console.error('Failed to load cities:', error);
    }
  };

  const loadSavedCity = () => {
    const savedCity = localStorage.getItem('selectedCity');
    if (savedCity) {
      setSelectedCity(JSON.parse(savedCity));
      setLoading(false);
    } else {
      detectLocation();
    }
  };

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await api.get('/cities/nearest', {
              params: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              },
            });
            if (response.data.city) {
              selectCity(response.data.city);
            } else {
              setShowCityModal(true);
            }
          } catch (error) {
            setShowCityModal(true);
          }
          setLoading(false);
        },
        () => {
          setShowCityModal(true);
          setLoading(false);
        }
      );
    } else {
      setShowCityModal(true);
      setLoading(false);
    }
  };

  const selectCity = (city) => {
    setSelectedCity(city);
    localStorage.setItem('selectedCity', JSON.stringify(city));
    setShowCityModal(false);
  };

  return (
    <LocationContext.Provider
      value={{
        selectedCity,
        cities,
        loading,
        showCityModal,
        setShowCityModal,
        selectCity,
        detectLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};
