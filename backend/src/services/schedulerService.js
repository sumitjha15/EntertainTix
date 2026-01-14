import cron from 'node-cron';
import { Op } from 'sequelize';
import { Seat, Booking, EventShow, Event, User } from '../models/index.js';
import { sendEventReminder } from './emailService.js';

// Release expired seat locks every minute
export const startSeatLockCleanup = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const expiredSeats = await Seat.findAll({
        where: {
          status: 'locked',
          lockExpiresAt: { [Op.lt]: new Date() },
        },
      });

      if (expiredSeats.length > 0) {
        await Seat.update(
          {
            status: 'available',
            lockedBy: null,
            lockedAt: null,
            lockExpiresAt: null,
          },
          {
            where: {
              status: 'locked',
              lockExpiresAt: { [Op.lt]: new Date() },
            },
          }
        );
        console.log(`Released ${expiredSeats.length} expired seat locks`);
      }
    } catch (error) {
      console.error('Seat lock cleanup error:', error);
    }
  });
};

// Send event reminders (runs every hour)
export const startEventReminders = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      const twentyFourHoursLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

      // Find upcoming shows
      const upcomingShows = await EventShow.findAll({
        where: {
          status: 'active',
          showDate: {
            [Op.between]: [now.toISOString().split('T')[0], twentyFourHoursLater.toISOString().split('T')[0]],
          },
        },
        include: [{ model: Event, as: 'event' }],
      });

      for (const show of upcomingShows) {
        const showDateTime = new Date(`${show.showDate}T${show.showTime}`);
        const hoursUntilShow = (showDateTime - now) / (1000 * 60 * 60);

        // Send 24-hour reminder or 2-hour reminder
        if ((hoursUntilShow <= 24 && hoursUntilShow > 23) || (hoursUntilShow <= 2 && hoursUntilShow > 1)) {
          const bookings = await Booking.findAll({
            where: { showId: show.id, status: 'confirmed' },
            include: [{ model: User, as: 'user' }],
          });

          for (const booking of bookings) {
            if (booking.user.emailNotifications) {
              await sendEventReminder(booking, show.event, booking.user);
            }
          }
        }
      }
    } catch (error) {
      console.error('Event reminder error:', error);
    }
  });
};

// Mark completed shows
export const startShowCompletionCheck = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // Mark shows as completed if they've passed
      await EventShow.update(
        { status: 'completed' },
        {
          where: {
            status: 'active',
            showDate: { [Op.lt]: yesterday.toISOString().split('T')[0] },
          },
        }
      );

      // Mark related bookings as completed
      const completedShows = await EventShow.findAll({
        where: { status: 'completed' },
        attributes: ['id'],
      });

      if (completedShows.length > 0) {
        await Booking.update(
          { status: 'completed' },
          {
            where: {
              showId: completedShows.map(s => s.id),
              status: 'confirmed',
            },
          }
        );
      }
    } catch (error) {
      console.error('Show completion check error:', error);
    }
  });
};

export const startAllSchedulers = () => {
  startSeatLockCleanup();
  startEventReminders();
  startShowCompletionCheck();
  console.log('All schedulers started');
};
