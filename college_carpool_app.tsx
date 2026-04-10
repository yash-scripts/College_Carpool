import React, { useState, useEffect, useRef } from 'react';
import { Car, Calendar, MapPin, Users, Star, Shield, Search, Plus, User, LogOut, Clock, Mail, Map, Navigation } from 'lucide-react';

// Simulated Firebase Auth & Firestore with Demo Data
const mockFirebase = {
  auth: {
    currentUser: null,
    signInWithEmailAndPassword: (email, password) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // Demo credentials
          if ((email === 'demo@college.edu' && password === 'demo123') ||
              (email === 'john@college.edu' && password === 'john123') ||
              (email === 'sarah@college.edu' && password === 'sarah123')) {
            const uid = email.split('@')[0] + '_uid';
            mockFirebase.auth.currentUser = { email, uid };
            resolve(mockFirebase.auth.currentUser);
          } else {
            reject(new Error('Invalid credentials'));
          }
        }, 500);
      });
    },
    createUserWithEmailAndPassword: (email, password) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          mockFirebase.auth.currentUser = { email, uid: 'user_' + Date.now() };
          resolve(mockFirebase.auth.currentUser);
        }, 500);
      });
    },
    signOut: () => {
      mockFirebase.auth.currentUser = null;
      return Promise.resolve();
    }
  },
  db: {
    users: {
      'demo_uid': {
        email: 'demo@college.edu',
        name: 'Demo User',
        phone: '555-0100',
        verified: true,
        rating: 4.8,
        totalRides: 12
      },
      'john_uid': {
        email: 'john@college.edu',
        name: 'John Smith',
        phone: '555-0101',
        verified: true,
        rating: 4.9,
        totalRides: 25
      },
      'sarah_uid': {
        email: 'sarah@college.edu',
        name: 'Sarah Johnson',
        phone: '555-0102',
        verified: true,
        rating: 4.7,
        totalRides: 18
      }
    },
    rides: [
      {
        id: 'ride_001',
        driverId: 'john_uid',
        driverName: 'John Smith',
        driverRating: 4.9,
        driverVerified: true,
        from: 'Main Campus',
        to: 'Downtown Shopping Mall',
        date: '2025-10-05',
        time: '14:00',
        seats: 3,
        bookedSeats: 1,
        price: 5,
        createdAt: '2025-10-02T10:00:00Z'
      },
      {
        id: 'ride_002',
        driverId: 'sarah_uid',
        driverName: 'Sarah Johnson',
        driverRating: 4.7,
        driverVerified: true,
        from: 'North Campus Dorms',
        to: 'Airport',
        date: '2025-10-06',
        time: '06:30',
        seats: 4,
        bookedSeats: 0,
        price: 15,
        createdAt: '2025-10-02T11:00:00Z'
      },
      {
        id: 'ride_003',
        driverId: 'john_uid',
        driverName: 'John Smith',
        driverRating: 4.9,
        driverVerified: true,
        from: 'Campus Library',
        to: 'City Center',
        date: '2025-10-03',
        time: '18:00',
        seats: 2,
        bookedSeats: 0,
        price: 8,
        createdAt: '2025-10-02T09:00:00Z'
      }
    ],
    bookings: []
  }
};

const App = () => {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const [userProfile, setUserProfile] = useState(null);
  const [rides, setRides] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRide, setSelectedRide] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);

  // Auth handlers
  const handleLogin = async (email, password) => {
    setLoading(true);
    try {
      const userCred = await mockFirebase.auth.signInWithEmailAndPassword(email, password);
      setUser(userCred);
      
      // Load user profile
      const profile = mockFirebase.db.users[userCred.uid] || {
        email: userCred.email,
        name: email.split('@')[0],
        phone: '',
        verified: false,
        rating: 0,
        totalRides: 0
      };
      setUserProfile(profile);
      setPage('search');
    } catch (error) {
      alert('Login failed. Try: demo@college.edu / demo123');
    }
    setLoading(false);
  };

  const handleSignup = async (email, password, name, phone) => {
    if (!email.endsWith('.edu')) {
      alert('Please use a valid college email (.edu)');
      return;
    }
    
    setLoading(true);
    try {
      const userCred = await mockFirebase.auth.createUserWithEmailAndPassword(email, password);
      const newProfile = {
        email: userCred.email,
        name,
        phone,
        verified: false,
        rating: 0,
        totalRides: 0
      };
      mockFirebase.db.users[userCred.uid] = newProfile;
      setUser(userCred);
      setUserProfile(newProfile);
      setPage('search');
    } catch (error) {
      alert('Signup failed');
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await mockFirebase.auth.signOut();
    setUser(null);
    setUserProfile(null);
    setPage('login');
  };

  // Ride handlers
  const postRide = (rideData) => {
    const newRide = {
      id: 'ride_' + Date.now(),
      driverId: user.uid,
      driverName: userProfile.name,
      driverRating: userProfile.rating,
      driverVerified: userProfile.verified,
      ...rideData,
      bookedSeats: 0,
      createdAt: new Date().toISOString()
    };
    mockFirebase.db.rides.push(newRide);
    setRides([...mockFirebase.db.rides]);
    alert('Ride posted successfully!');
    setPage('search');
  };

  const viewRoute = (ride) => {
    setSelectedRide(ride);
    setShowMapModal(true);
  };

  const bookRide = (rideId) => {
    const ride = mockFirebase.db.rides.find(r => r.id === rideId);
    if (ride && ride.bookedSeats < ride.seats) {
      const booking = {
        id: 'booking_' + Date.now(),
        rideId,
        passengerId: user.uid,
        passengerName: userProfile.name,
        status: 'confirmed',
        createdAt: new Date().toISOString()
      };
      mockFirebase.db.bookings.push(booking);
      ride.bookedSeats++;
      setBookings([...mockFirebase.db.bookings]);
      alert('Ride booked successfully!');
    }
  };

  const rateRide = (rideId, rating) => {
    const ride = mockFirebase.db.rides.find(r => r.id === rideId);
    if (ride) {
      const driver = mockFirebase.db.users[ride.driverId];
      if (driver) {
        driver.rating = ((driver.rating * driver.totalRides) + rating) / (driver.totalRides + 1);
        driver.totalRides++;
        alert('Rating submitted!');
      }
    }
  };

  useEffect(() => {
    setRides([...mockFirebase.db.rides]);
    setBookings(mockFirebase.db.bookings.filter(b => b.passengerId === user?.uid));
  }, [user]);

  if (!user) {
    return <LoginPage onLogin={handleLogin} onSignup={handleSignup} loading={loading} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Car className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-800">CampusRide</h1>
          </div>
          <nav className="flex items-center gap-4">
            <button onClick={() => setPage('search')} className={`px-4 py-2 rounded-lg ${page === 'search' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}>
              <Search className="w-5 h-5 inline mr-1" /> Search Rides
            </button>
            <button onClick={() => setPage('post')} className={`px-4 py-2 rounded-lg ${page === 'post' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}>
              <Plus className="w-5 h-5 inline mr-1" /> Post Ride
            </button>
            <button onClick={() => setPage('bookings')} className={`px-4 py-2 rounded-lg ${page === 'bookings' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}>
              My Bookings
            </button>
            <button onClick={() => setPage('profile')} className={`px-4 py-2 rounded-lg ${page === 'profile' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}>
              <User className="w-5 h-5 inline mr-1" /> Profile
            </button>
            <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
              <LogOut className="w-5 h-5 inline" />
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {page === 'search' && <SearchRidesPage rides={rides} onBook={bookRide} onViewRoute={viewRoute} currentUserId={user.uid} />}
        {page === 'post' && <PostRidePage onPost={postRide} />}
        {page === 'bookings' && <BookingsPage bookings={bookings} rides={rides} onRate={rateRide} onViewRoute={viewRoute} />}
        {page === 'profile' && <ProfilePage profile={userProfile} />}
      </main>

      {/* Map Modal */}
      {showMapModal && selectedRide && (
        <MapModal ride={selectedRide} onClose={() => setShowMapModal(false)} />
      )}
    </div>
  );
};

const LoginPage = ({ onLogin, onSignup, loading }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = () => {
    if (isSignup) {
      onSignup(email, password, name, phone);
    } else {
      onLogin(email, password);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Car className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">CampusRide</h1>
          <p className="text-gray-600 mt-2">Safe & Smart Carpooling for Students</p>
          
          {/* Demo Credentials */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-left text-sm">
            <p className="font-semibold text-blue-900 mb-1">Demo Login:</p>
            <p className="text-blue-700">📧 demo@college.edu</p>
            <p className="text-blue-700">🔑 demo123</p>
          </div>
        </div>

        <div className="space-y-4">
          {isSignup && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </>
          )}
          <input
            type="email"
            placeholder="College Email (.edu)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold transition disabled:opacity-50"
          >
            {loading ? 'Loading...' : (isSignup ? 'Sign Up' : 'Login')}
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
};

const SearchRidesPage = ({ rides, onBook, onViewRoute, currentUserId }) => {
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [searchDate, setSearchDate] = useState('');

  const filteredRides = rides.filter(ride => {
    const matchFrom = !searchFrom || ride.from.toLowerCase().includes(searchFrom.toLowerCase());
    const matchTo = !searchTo || ride.to.toLowerCase().includes(searchTo.toLowerCase());
    const matchDate = !searchDate || ride.date === searchDate;
    return matchFrom && matchTo && matchDate && ride.driverId !== currentUserId && ride.bookedSeats < ride.seats;
  });

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Search Available Rides</h2>
      
      {/* Search Filters */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="From (e.g., Campus)"
            value={searchFrom}
            onChange={(e) => setSearchFrom(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            placeholder="To (e.g., Downtown)"
            value={searchTo}
            onChange={(e) => setSearchTo(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Rides List */}
      <div className="grid gap-4">
        {filteredRides.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No rides available matching your criteria</p>
          </div>
        ) : (
          filteredRides.map(ride => (
            <div key={ride.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="text-xl font-semibold text-gray-800">{ride.driverName}</h3>
                    {ride.driverVerified && <Shield className="w-5 h-5 text-green-500" />}
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-medium">{ride.driverRating.toFixed(1)}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="text-sm text-gray-500">From</p>
                        <p className="font-medium">{ride.from}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="text-sm text-gray-500">To</p>
                        <p className="font-medium">{ride.to}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="text-sm text-gray-500">Date</p>
                        <p className="font-medium">{ride.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="text-sm text-gray-500">Time</p>
                        <p className="font-medium">{ride.time}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Users className="w-5 h-5 text-indigo-600" />
                      <span>{ride.seats - ride.bookedSeats} of {ride.seats} seats available</span>
                    </div>
                    {ride.price && (
                      <div className="text-2xl font-bold text-green-600">
                        ${ride.price}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => onViewRoute(ride)}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition flex items-center justify-center gap-2"
                  >
                    <Map className="w-5 h-5" />
                    View Route
                  </button>
                  <button
                    onClick={() => onBook(ride.id)}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold transition"
                  >
                    Book Ride
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const PostRidePage = ({ onPost }) => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [seats, setSeats] = useState('');
  const [price, setPrice] = useState('');
  const [fromCoords, setFromCoords] = useState(null);
  const [toCoords, setToCoords] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const geocodeAddress = async (address) => {
    // Using a simple geocoding simulation for demo
    // In production, use Google Geocoding API
    const mockLocations = {
      'main campus': { lat: 40.7128, lng: -74.0060 },
      'campus': { lat: 40.7128, lng: -74.0060 },
      'downtown': { lat: 40.7580, lng: -73.9855 },
      'mall': { lat: 40.7489, lng: -73.9680 },
      'airport': { lat: 40.6413, lng: -73.7781 },
      'city center': { lat: 40.7614, lng: -73.9776 },
      'north campus': { lat: 40.7228, lng: -74.0160 },
      'library': { lat: 40.7148, lng: -74.0080 }
    };

    const key = address.toLowerCase().split(' ').find(word => 
      Object.keys(mockLocations).some(loc => loc.includes(word))
    );
    
    for (const [loc, coords] of Object.entries(mockLocations)) {
      if (address.toLowerCase().includes(loc)) {
        return coords;
      }
    }
    
    return { lat: 40.7128 + Math.random() * 0.1, lng: -74.0060 + Math.random() * 0.1 };
  };

  const handlePreviewRoute = async () => {
    if (from && to) {
      const fromLoc = await geocodeAddress(from);
      const toLoc = await geocodeAddress(to);
      setFromCoords(fromLoc);
      setToCoords(toLoc);
      setShowPreview(true);
    } else {
      alert('Please enter both starting point and destination');
    }
  };

  const handleSubmit = () => {
    onPost({ from, to, date, time, seats: parseInt(seats), price: parseFloat(price) || 0, fromCoords, toCoords });
    setFrom('');
    setTo('');
    setDate('');
    setTime('');
    setSeats('');
    setPrice('');
    setFromCoords(null);
    setToCoords(null);
    setShowPreview(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Post a Ride</h2>
      
      <div className="bg-white rounded-xl shadow-md p-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Starting Point</label>
            <input
              type="text"
              placeholder="e.g., Main Campus"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Destination</label>
            <input
              type="text"
              placeholder="e.g., Downtown Mall"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Available Seats</label>
            <input
              type="number"
              min="1"
              max="8"
              placeholder="Number of seats"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price per Seat ($)</label>
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="e.g., 5.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="button"
            onClick={handlePreviewRoute}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-semibold text-lg transition flex items-center justify-center gap-2"
          >
            <Map className="w-5 h-5" />
            Preview Route on Map
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold text-lg transition"
          >
            Post Ride
          </button>
        </div>

        {/* Route Preview */}
        {showPreview && fromCoords && toCoords && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Route Preview</h3>
            <RouteMap from={fromCoords} to={toCoords} fromName={from} toName={to} />
          </div>
        )}
      </div>
    </div>
  );
};

const BookingsPage = ({ bookings, rides, onRate, onViewRoute }) => {
  const [ratingRideId, setRatingRideId] = useState(null);
  const [rating, setRating] = useState(5);

  const handleRate = (rideId) => {
    onRate(rideId, rating);
    setRatingRideId(null);
    setRating(5);
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Bookings</h2>
      
      <div className="grid gap-4">
        {bookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No bookings yet</p>
          </div>
        ) : (
          bookings.map(booking => {
            const ride = rides.find(r => r.id === booking.rideId);
            if (!ride) return null;
            
            return (
              <div key={booking.id} className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-xl font-semibold text-gray-800">Driver: {ride.driverName}</h3>
                      {ride.driverVerified && <Shield className="w-5 h-5 text-green-500" />}
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                        {booking.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-gray-700">
                        <MapPin className="w-5 h-5 text-indigo-600" />
                        <span>{ride.from} → {ride.to}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                        <span>{ride.date} at {ride.time}</span>
                      </div>
                    </div>
                    
                    {ratingRideId === ride.id ? (
                      <div className="flex items-center gap-4 mt-4">
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={rating}
                          onChange={(e) => setRating(parseInt(e.target.value))}
                          className="flex-1"
                        />
                        <span className="text-lg font-semibold">{rating} ⭐</span>
                        <button
                          onClick={() => handleRate(ride.id)}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                          Submit
                        </button>
                        <button
                          onClick={() => setRatingRideId(null)}
                          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => onViewRoute(ride)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                        >
                          <Map className="w-4 h-4" /> View Route
                        </button>
                        <button
                          onClick={() => setRatingRideId(ride.id)}
                          className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2"
                        >
                          <Star className="w-4 h-4" /> Rate Driver
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const ProfilePage = ({ profile }) => {
  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Profile</h2>
      
      <div className="bg-white rounded-xl shadow-md p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">{profile.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              {profile.verified ? (
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <Shield className="w-5 h-5" /> Verified
                </span>
              ) : (
                <span className="text-gray-500">Not verified</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <Mail className="w-5 h-5 text-indigo-600" />
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium text-gray-800">{profile.email}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <Star className="w-5 h-5 text-yellow-500 fill-current" />
            <div>
              <p className="text-sm text-gray-500">Rating</p>
              <p className="font-medium text-gray-800">{profile.rating.toFixed(1)} / 5.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <Users className="w-5 h-5 text-indigo-600" />
            <div>
              <p className="text-sm text-gray-500">Total Rides</p>
              <p className="font-medium text-gray-800">{profile.totalRides}</p>
            </div>
          </div>
        </div>
        
        {!profile.verified && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800">
              <strong>Get Verified!</strong> Complete your profile verification to increase trust and get more ride requests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Map Modal Component
const MapModal = ({ ride, onClose }) => {
  const fromCoords = ride.fromCoords || { lat: 40.7128, lng: -74.0060 };
  const toCoords = ride.toCoords || { lat: 40.7580, lng: -73.9855 };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Route Details</h2>
            <p className="text-gray-600 mt-1">{ride.from} → {ride.to}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>
        
        <div className="p-6">
          <RouteMap from={fromCoords} to={toCoords} fromName={ride.from} toName={ride.to} />
          
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Departure</p>
              <p className="font-semibold text-gray-800">{ride.date} at {ride.time}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Available Seats</p>
              <p className="font-semibold text-gray-800">{ride.seats - ride.bookedSeats} of {ride.seats}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Driver</p>
              <p className="font-semibold text-gray-800">{ride.driverName}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Price</p>
              <p className="font-semibold text-gray-800 text-green-600">${ride.price || 0}</p>
            </div>
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&origin=${fromCoords.lat},${fromCoords.lng}&destination=${toCoords.lat},${toCoords.lng}&travelmode=driving`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold transition flex items-center justify-center gap-2"
          >
            <Navigation className="w-5 h-5" />
            Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
};

// Route Map Component with Google Maps integration
const RouteMap = ({ from, to, fromName, toName }) => {
  const mapRef = useRef(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    // Load Google Maps script
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        initMap();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY_HERE&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = initMap;
      script.onerror = () => {
        setMapError(true);
        showStaticMap();
      };
      document.head.appendChild(script);
    };

    const initMap = () => {
      if (!mapRef.current || !window.google) return;

      try {
        const map = new window.google.maps.Map(mapRef.current, {
          zoom: 12,
          center: from,
        });

        // Add markers
        new window.google.maps.Marker({
          position: from,
          map: map,
          title: fromName,
          label: 'A',
        });

        new window.google.maps.Marker({
          position: to,
          map: map,
          title: toName,
          label: 'B',
        });

        // Draw route
        const directionsService = new window.google.maps.DirectionsService();
        const directionsRenderer = new window.google.maps.DirectionsRenderer({
          map: map,
          suppressMarkers: false,
        });

        directionsService.route(
          {
            origin: from,
            destination: to,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === 'OK') {
              directionsRenderer.setDirections(result);
            }
          }
        );
      } catch (error) {
        setMapError(true);
        showStaticMap();
      }
    };

    const showStaticMap = () => {
      // Fallback to static representation
      if (mapRef.current) {
        mapRef.current.innerHTML = `
          <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-100">
            <div class="text-center p-8">
              <div class="text-6xl mb-4">🗺️</div>
              <p class="text-lg font-semibold text-gray-800 mb-2">Route Preview</p>
              <p class="text-gray-600 mb-4">${fromName} → ${toName}</p>
              <div class="bg-white p-4 rounded-lg shadow-md max-w-xs mx-auto">
                <p class="text-sm text-gray-500 mb-1">For full interactive map:</p>
                <p class="text-xs text-gray-400">Add your Google Maps API key</p>
              </div>
            </div>
          </div>
        `;
      }
    };

    loadGoogleMaps();
  }, [from, to, fromName, toName]);

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden border-2 border-gray-200">
      <div ref={mapRef} className="w-full h-full"></div>
    </div>
  );
};

export default App;