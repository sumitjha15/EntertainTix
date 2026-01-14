import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock, FiInfo } from 'react-icons/fi';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { connectSocket, joinShow, leaveShow, onSeatUpdate, offSeatUpdate } from '../../services/socket';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const SeatSelectionPage = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const {
    selectedSeats, setSelectedSeats, selectedEvent, selectedShow,
    setSelectedEvent, setSelectedShow, setLockExpiresAt, clearCart
  } = useCart();

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locking, setLocking] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);

  useEffect(() => {
    loadSeats();

    // Connect socket
    const token = localStorage.getItem('accessToken');
    const socket = connectSocket(token);
    joinShow(showId);

    // Listen for seat updates
    onSeatUpdate((data) => {
      setSeats((prev) => prev.map((seat) =>
        seat.id === data.seatId ? { ...seat, status: data.status, lockedBy: data.lockedBy } : seat
      ));
    });

    return () => {
      leaveShow(showId);
      offSeatUpdate();
    };
  }, [showId]);

  // Countdown timer for lock expiry
  useEffect(() => {
    if (!timeRemaining) return;

    const interval = setInterval(() => {
      const now = new Date();
      const expiry = new Date(timeRemaining);
      const diff = Math.max(0, Math.floor((expiry - now) / 1000));

      if (diff === 0) {
        toast.error('Seat lock expired. Please select again.');
        clearCart();
        loadSeats();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining]);

  const loadSeats = async () => {
    try {
      const response = await api.get(`/events/show/${showId}/seats`);
      setShow(response.data.show);
      setSeats(response.data.seats);
      setCategories(response.data.categories);

      if (response.data.show.event) {
        setSelectedEvent(response.data.show.event);
        setSelectedShow(response.data.show);
      }
    } catch (error) {
      console.error('Failed to load seats:', error);
      toast.error('Failed to load seats');
      navigate('/');
    }
    setLoading(false);
  };

  const handleSeatClick = (seat) => {
    if (seat.status === 'booked') return;
    if (seat.status === 'locked' && seat.lockedBy !== localStorage.getItem('userId')) return;

    const isSelected = selectedSeats.some((s) => s.id === seat.id);

    if (isSelected) {
      setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= 10) {
        toast.error('Maximum 10 seats allowed per booking');
        return;
      }
      setSelectedSeats((prev) => [...prev, {
        id: seat.id,
        label: seat.label,
        price: seat.category.price,
        category: seat.category.name,
      }]);
    }
  };

  const handleProceed = async () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }

    setLocking(true);
    try {
      const response = await api.post('/bookings/lock-seats', {
        showId,
        seatIds: selectedSeats.map((s) => s.id),
      });

      setLockExpiresAt(response.data.lockExpiresAt);
      setTimeRemaining(response.data.lockExpiresAt);
      toast.success('Seats locked! Complete payment within 5 minutes.');
      navigate('/checkout');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to lock seats';
      toast.error(message);
      if (error.response?.data?.unavailableSeats) {
        // Remove unavailable seats from selection
        const unavailable = error.response.data.unavailableSeats;
        setSelectedSeats((prev) => prev.filter((s) => !unavailable.includes(s.label)));
      }
      loadSeats();
    }
    setLocking(false);
  };

  const getSeatsByRow = () => {
    const rows = {};
    seats.forEach((seat) => {
      if (!rows[seat.row]) {
        rows[seat.row] = [];
      }
      rows[seat.row].push(seat);
    });
    // Sort seats within each row by number
    Object.keys(rows).forEach((row) => {
      rows[row].sort((a, b) => a.number - b.number);
    });
    return rows;
  };

  const getSeatStyle = (seat) => {
    const isSelected = selectedSeats.some((s) => s.id === seat.id);
    const category = categories.find((c) => c.id === seat.categoryId);

    if (seat.status === 'booked') {
      return { backgroundColor: '#9CA3AF', cursor: 'not-allowed' };
    }
    if (seat.status === 'locked' && seat.lockedBy !== localStorage.getItem('userId')) {
      return { backgroundColor: '#FCD34D', cursor: 'not-allowed' };
    }
    if (isSelected) {
      return { backgroundColor: '#10B981', borderColor: '#059669' };
    }
    return { backgroundColor: category?.color || '#4ADE80', cursor: 'pointer' };
  };

  const totalAmount = selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);

  if (loading) {
    return <Loading fullScreen />;
  }

  const seatsByRow = getSeatsByRow();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{show?.event?.title}</h1>
        <p className="text-gray-500">
          {new Date(show?.showDate).toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
          })} at {show?.showTime?.slice(0, 5)}
        </p>
        <p className="text-gray-500">{show?.event?.venue?.name}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Seat Map */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            {/* Screen */}
            <div className="text-center mb-8">
              <div className="w-3/4 h-2 bg-gray-300 rounded-full mx-auto mb-2"></div>
              <p className="text-sm text-gray-500">Screen / Stage</p>
            </div>

            {/* Seats */}
            <div className="overflow-x-auto">
              <div className="min-w-max">
                {Object.entries(seatsByRow).sort().map(([row, rowSeats]) => (
                  <div key={row} className="flex items-center justify-center mb-2">
                    <span className="w-8 text-sm font-medium text-gray-500">{row}</span>
                    <div className="flex space-x-1">
                      {rowSeats.map((seat) => (
                        <button
                          key={seat.id}
                          onClick={() => handleSeatClick(seat)}
                          disabled={seat.status === 'booked' || (seat.status === 'locked' && seat.lockedBy !== localStorage.getItem('userId'))}
                          style={getSeatStyle(seat)}
                          className={`seat ${selectedSeats.some((s) => s.id === seat.id) ? 'selected' : ''}`}
                          title={`${seat.label} - $${seat.category?.price}`}
                        >
                          {seat.number}
                        </button>
                      ))}
                    </div>
                    <span className="w-8 text-sm font-medium text-gray-500 text-right">{row}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded" style={{ backgroundColor: cat.color }}></div>
                  <span className="text-sm text-gray-600">{cat.name} (${cat.price})</span>
                </div>
              ))}
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded bg-green-500"></div>
                <span className="text-sm text-gray-600">Selected</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded bg-gray-400"></div>
                <span className="text-sm text-gray-600">Booked</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded bg-yellow-400"></div>
                <span className="text-sm text-gray-600">Locked</span>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-semibold mb-4">Booking Summary</h2>

            {selectedSeats.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No seats selected</p>
                <p className="text-sm mt-1">Click on available seats to select</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  {selectedSeats.map((seat) => (
                    <div key={seat.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{seat.label}</p>
                        <p className="text-sm text-gray-500">{seat.category}</p>
                      </div>
                      <p className="font-medium">${seat.price}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 mb-6">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    + taxes & fees at checkout
                  </p>
                </div>

                <div className="flex items-start space-x-2 mb-4 p-3 bg-yellow-50 rounded-lg text-yellow-800">
                  <FiInfo className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">
                    Seats will be locked for 5 minutes after proceeding to payment.
                  </p>
                </div>

                <button
                  onClick={handleProceed}
                  disabled={locking || selectedSeats.length === 0}
                  className="w-full py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {locking ? 'Locking seats...' : `Proceed to Pay $${totalAmount.toFixed(2)}`}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelectionPage;
