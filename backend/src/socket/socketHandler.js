import { Seat, SeatCategory } from '../models/index.js';
import { verifyAccessToken } from '../config/jwt.js';

export const setupSocketHandlers = (io) => {
  // Middleware for authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        socket.userId = decoded.userId;
      } catch (error) {
        // Allow unauthenticated connections for viewing seats
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join a show room to receive seat updates
    socket.on('join-show', (showId) => {
      socket.join(`show-${showId}`);
      console.log(`Client ${socket.id} joined show-${showId}`);
    });

    // Leave a show room
    socket.on('leave-show', (showId) => {
      socket.leave(`show-${showId}`);
      console.log(`Client ${socket.id} left show-${showId}`);
    });

    // Handle seat selection (for real-time updates)
    socket.on('seat-selected', async ({ showId, seatId }) => {
      try {
        const seat = await Seat.findByPk(seatId, {
          include: [{ model: SeatCategory, as: 'category' }],
        });

        if (seat) {
          // Broadcast to all clients in the show room
          io.to(`show-${showId}`).emit('seat-update', {
            seatId: seat.id,
            status: seat.status,
            lockedBy: seat.lockedBy,
            category: seat.category,
          });
        }
      } catch (error) {
        console.error('Seat selection error:', error);
      }
    });

    // Handle seat deselection
    socket.on('seat-deselected', async ({ showId, seatId }) => {
      try {
        const seat = await Seat.findByPk(seatId, {
          include: [{ model: SeatCategory, as: 'category' }],
        });

        if (seat) {
          io.to(`show-${showId}`).emit('seat-update', {
            seatId: seat.id,
            status: seat.status,
            lockedBy: seat.lockedBy,
            category: seat.category,
          });
        }
      } catch (error) {
        console.error('Seat deselection error:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  // Function to emit seat updates (can be called from controllers)
  return {
    emitSeatUpdate: (showId, seatData) => {
      io.to(`show-${showId}`).emit('seat-update', seatData);
    },
    emitSeatsBooked: (showId, seatIds) => {
      io.to(`show-${showId}`).emit('seats-booked', { seatIds });
    },
    emitSeatsReleased: (showId, seatIds) => {
      io.to(`show-${showId}`).emit('seats-released', { seatIds });
    },
  };
};
