import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = (token) => {
  if (socket) return socket;

  socket = io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export const joinShow = (showId) => {
  if (socket) {
    socket.emit('join-show', showId);
  }
};

export const leaveShow = (showId) => {
  if (socket) {
    socket.emit('leave-show', showId);
  }
};

export const onSeatUpdate = (callback) => {
  if (socket) {
    socket.on('seat-update', callback);
  }
};

export const onSeatsBooked = (callback) => {
  if (socket) {
    socket.on('seats-booked', callback);
  }
};

export const onSeatsReleased = (callback) => {
  if (socket) {
    socket.on('seats-released', callback);
  }
};

export const offSeatUpdate = () => {
  if (socket) {
    socket.off('seat-update');
  }
};
