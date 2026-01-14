import { sequelize, User, City, Venue, Event, EventShow, SeatCategory, Seat, PromoCode } from '../models/index.js';

const seedDatabase = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced');

    // Create admin user
    const admin = await User.create({
      email: 'admin@tickets.com',
      password: 'admin123',
      fullName: 'System Admin',
      phone: '+1234567890',
      role: 'super_admin',
    });
    console.log('Admin user created');

    // Create test user
    const testUser = await User.create({
      email: 'user@example.com',
      password: 'password123',
      fullName: 'John Doe',
      phone: '+1987654321',
      role: 'user',
    });
    console.log('Test user created');

    // Create cities
    const cities = await City.bulkCreate([
      { name: 'New York', state: 'NY', country: 'USA', latitude: 40.7128, longitude: -74.0060 },
      { name: 'Los Angeles', state: 'CA', country: 'USA', latitude: 34.0522, longitude: -118.2437 },
      { name: 'Chicago', state: 'IL', country: 'USA', latitude: 41.8781, longitude: -87.6298 },
      { name: 'Houston', state: 'TX', country: 'USA', latitude: 29.7604, longitude: -95.3698 },
      { name: 'Miami', state: 'FL', country: 'USA', latitude: 25.7617, longitude: -80.1918 },
      { name: 'San Francisco', state: 'CA', country: 'USA', latitude: 37.7749, longitude: -122.4194 },
      { name: 'Seattle', state: 'WA', country: 'USA', latitude: 47.6062, longitude: -122.3321 },
      { name: 'Boston', state: 'MA', country: 'USA', latitude: 42.3601, longitude: -71.0589 },
    ]);
    console.log('Cities created');

    // Create venues
    const venues = await Venue.bulkCreate([
      {
        name: 'Madison Square Garden',
        address: '4 Pennsylvania Plaza, New York, NY 10001',
        cityId: cities[0].id,
        capacity: 500,
        latitude: 40.7505,
        longitude: -73.9934,
        amenities: ['Parking', 'Food Court', 'VIP Lounge', 'Wheelchair Access'],
      },
      {
        name: 'Hollywood Bowl',
        address: '2301 N Highland Ave, Los Angeles, CA 90068',
        cityId: cities[1].id,
        capacity: 400,
        latitude: 34.1122,
        longitude: -118.3390,
        amenities: ['Parking', 'Picnic Area', 'VIP Boxes'],
      },
      {
        name: 'United Center',
        address: '1901 W Madison St, Chicago, IL 60612',
        cityId: cities[2].id,
        capacity: 600,
        latitude: 41.8807,
        longitude: -87.6742,
        amenities: ['Parking', 'Restaurants', 'Team Store'],
      },
      {
        name: 'AMC Empire 25',
        address: '234 W 42nd St, New York, NY 10036',
        cityId: cities[0].id,
        capacity: 200,
        latitude: 40.7566,
        longitude: -73.9891,
        amenities: ['IMAX', 'Dolby', 'Dine-in'],
      },
      {
        name: 'The Comedy Store',
        address: '8433 Sunset Blvd, Los Angeles, CA 90069',
        cityId: cities[1].id,
        capacity: 150,
        latitude: 34.0909,
        longitude: -118.3702,
        amenities: ['Bar', 'VIP Seating'],
      },
      {
        name: 'Broadway Theatre',
        address: '1681 Broadway, New York, NY 10019',
        cityId: cities[0].id,
        capacity: 350,
        latitude: 40.7634,
        longitude: -73.9830,
        amenities: ['Coat Check', 'Bar', 'Orchestra Pit'],
      },
    ]);
    console.log('Venues created');

    // Sample events data
    const eventsData = [
      {
        title: 'Avengers: Secret Wars',
        description: 'The ultimate Marvel showdown. Heroes unite against the greatest threat the multiverse has ever faced.',
        category: 'movie',
        genre: 'Action, Sci-Fi',
        language: 'English',
        duration: 180,
        ageRestriction: 'PG-13',
        artists: ['Robert Downey Jr.', 'Chris Evans', 'Scarlett Johansson'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Avengers',
        trailerUrl: 'https://www.youtube.com/watch?v=example',
        venueId: venues[3].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'Taylor Swift - Eras Tour',
        description: 'Experience the magic of Taylor Swift\'s record-breaking Eras Tour. A journey through all musical eras.',
        category: 'concert',
        genre: 'Pop, Country',
        language: 'English',
        duration: 210,
        artists: ['Taylor Swift'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Taylor+Swift',
        venueId: venues[0].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'NBA Finals - Game 7',
        description: 'The ultimate basketball showdown. Championship game between the top two teams.',
        category: 'sports',
        genre: 'Basketball',
        duration: 180,
        posterUrl: 'https://via.placeholder.com/300x450?text=NBA+Finals',
        venueId: venues[2].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'Hamilton',
        description: 'The story of America then, told by America now. The revolutionary musical about Alexander Hamilton.',
        category: 'theatre',
        genre: 'Musical, Drama',
        language: 'English',
        duration: 165,
        artists: ['Lin-Manuel Miranda'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Hamilton',
        venueId: venues[5].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'Kevin Hart: Reality Check',
        description: 'Kevin Hart brings his signature comedy style in this hilarious stand-up special.',
        category: 'comedy',
        genre: 'Stand-up Comedy',
        language: 'English',
        duration: 90,
        artists: ['Kevin Hart'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Kevin+Hart',
        venueId: venues[4].id,
        status: 'published',
        isFeatured: false,
      },
      {
        title: 'Dune: Part Three',
        description: 'The epic conclusion to the Dune saga. Paul Atreides faces his final destiny.',
        category: 'movie',
        genre: 'Sci-Fi, Adventure',
        language: 'English',
        duration: 175,
        ageRestriction: 'PG-13',
        artists: ['Timothée Chalamet', 'Zendaya', 'Florence Pugh'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Dune+3',
        venueId: venues[3].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'Coldplay - Music of the Spheres',
        description: 'An interstellar journey through Coldplay\'s greatest hits and new cosmic adventures.',
        category: 'concert',
        genre: 'Rock, Pop',
        language: 'English',
        duration: 150,
        artists: ['Coldplay', 'Chris Martin'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Coldplay',
        venueId: venues[1].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'World Cup Final',
        description: 'The biggest football event. Two nations compete for the ultimate glory.',
        category: 'sports',
        genre: 'Football',
        duration: 120,
        posterUrl: 'https://via.placeholder.com/300x450?text=World+Cup',
        venueId: venues[0].id,
        status: 'published',
        isFeatured: true,
      },
      {
        title: 'The Lion King',
        description: 'Disney\'s award-winning musical brings the African savanna to life on stage.',
        category: 'theatre',
        genre: 'Musical, Family',
        language: 'English',
        duration: 150,
        posterUrl: 'https://via.placeholder.com/300x450?text=Lion+King',
        venueId: venues[5].id,
        status: 'published',
        isFeatured: false,
      },
      {
        title: 'Dave Chappelle Live',
        description: 'Comedy legend Dave Chappelle returns with his unfiltered, thought-provoking comedy.',
        category: 'comedy',
        genre: 'Stand-up Comedy',
        language: 'English',
        duration: 100,
        ageRestriction: 'R',
        artists: ['Dave Chappelle'],
        posterUrl: 'https://via.placeholder.com/300x450?text=Dave+Chappelle',
        venueId: venues[4].id,
        status: 'published',
        isFeatured: false,
      },
    ];

    // Create events with shows and seats
    for (const eventData of eventsData) {
      const event = await Event.create({
        ...eventData,
        createdBy: admin.id,
      });

      // Create seat categories
      const categories = await SeatCategory.bulkCreate([
        { eventId: event.id, name: 'VIP', price: 150.00, color: '#FFD700', totalSeats: 20 },
        { eventId: event.id, name: 'Premium', price: 100.00, color: '#C0C0C0', totalSeats: 40 },
        { eventId: event.id, name: 'Regular', price: 50.00, color: '#CD7F32', totalSeats: 60 },
      ]);

      // Create shows for next 7 days
      const today = new Date();
      for (let i = 0; i < 7; i++) {
        const showDate = new Date(today);
        showDate.setDate(today.getDate() + i);
        const dateStr = showDate.toISOString().split('T')[0];

        // Create 2-3 shows per day
        const showTimes = ['14:00:00', '18:00:00', '21:00:00'];
        for (const showTime of showTimes.slice(0, i % 2 === 0 ? 3 : 2)) {
          const totalSeats = categories.reduce((sum, c) => sum + c.totalSeats, 0);

          const show = await EventShow.create({
            eventId: event.id,
            showDate: dateStr,
            showTime: showTime,
            totalSeats,
            availableSeats: totalSeats,
          });

          // Create seats for each category
          for (const category of categories) {
            const rows = ['A', 'B', 'C', 'D', 'E'];
            const seatsPerRow = Math.ceil(category.totalSeats / rows.length);
            let seatCount = 0;

            for (const row of rows) {
              for (let num = 1; num <= seatsPerRow && seatCount < category.totalSeats; num++) {
                await Seat.create({
                  showId: show.id,
                  categoryId: category.id,
                  row,
                  number: num,
                  label: `${row}${num}`,
                });
                seatCount++;
              }
            }
          }
        }
      }
    }
    console.log('Events, shows, and seats created');

    // Create promo codes
    await PromoCode.bulkCreate([
      {
        code: 'WELCOME20',
        name: 'Welcome Discount',
        description: 'Get 20% off on your first booking!',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscount: 50,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        usageLimit: 1000,
        perUserLimit: 1,
        termsAndConditions: 'Valid for first-time users only. Cannot be combined with other offers.',
      },
      {
        code: 'FLAT25',
        name: 'Flat $25 Off',
        description: 'Get flat $25 off on bookings above $100',
        discountType: 'flat',
        discountValue: 25,
        minPurchase: 100,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        usageLimit: 500,
        perUserLimit: 2,
        termsAndConditions: 'Minimum purchase of $100 required.',
      },
      {
        code: 'MOVIE15',
        name: 'Movie Mania',
        description: '15% off on all movie tickets',
        discountType: 'percentage',
        discountValue: 15,
        maxDiscount: 30,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        applicableCategories: ['movie'],
        termsAndConditions: 'Valid only for movie tickets.',
      },
      {
        code: 'WEEKEND10',
        name: 'Weekend Special',
        description: '10% off on weekend bookings',
        discountType: 'percentage',
        discountValue: 10,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        termsAndConditions: 'Valid for events on Saturday and Sunday.',
      },
    ]);
    console.log('Promo codes created');

    console.log('\n=== Database seeded successfully! ===\n');
    console.log('Admin login: admin@tickets.com / admin123');
    console.log('User login: user@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
