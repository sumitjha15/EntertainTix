import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CityModal from '../common/CityModal';
import { useLocation } from '../../context/LocationContext';

const Layout = () => {
  const { showCityModal } = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {showCityModal && <CityModal />}
    </div>
  );
};

export default Layout;
