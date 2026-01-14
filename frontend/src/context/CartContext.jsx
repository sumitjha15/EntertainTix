import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedShow, setSelectedShow] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [lockExpiresAt, setLockExpiresAt] = useState(null);
  const [promoCode, setPromoCode] = useState(null);
  const [discount, setDiscount] = useState(0);

  const addSeat = (seat) => {
    setSelectedSeats((prev) => [...prev, seat]);
  };

  const removeSeat = (seatId) => {
    setSelectedSeats((prev) => prev.filter((s) => s.id !== seatId));
  };

  const clearCart = () => {
    setSelectedSeats([]);
    setSelectedShow(null);
    setSelectedEvent(null);
    setLockExpiresAt(null);
    setPromoCode(null);
    setDiscount(0);
  };

  const getTotalAmount = () => {
    return selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
  };

  const applyPromoCode = (code, discountAmount) => {
    setPromoCode(code);
    setDiscount(discountAmount);
  };

  const removePromoCode = () => {
    setPromoCode(null);
    setDiscount(0);
  };

  return (
    <CartContext.Provider
      value={{
        selectedSeats,
        selectedShow,
        selectedEvent,
        lockExpiresAt,
        promoCode,
        discount,
        setSelectedSeats,
        setSelectedShow,
        setSelectedEvent,
        setLockExpiresAt,
        addSeat,
        removeSeat,
        clearCart,
        getTotalAmount,
        applyPromoCode,
        removePromoCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
