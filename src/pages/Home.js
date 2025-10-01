import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { 
  FaHeart, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaRobot, 
  FaChartLine,
  FaShieldAlt,
  FaLightbulb,
  FaArrowRight,
  FaStar,
  FaTint,
  FaUsers,
  FaCalendarCheck
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useAI } from '../contexts/AIContext';
import { useData } from '../contexts/DataContext';
import CountUp from 'react-countup';
import Confetti from 'react-confetti';
import UpcomingCamps from '../components/UpcomingCamps';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  const { donationStats, loading } = useData();
  const [showConfetti, setShowConfetti] = useState(false);
  const [currentFeature, setCurrentFeature] = useState(0);

  useEffect(() => {
    if (donationStats && donationStats.totalDonors > 0) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [donationStats]);

  // Default stats in case data is still loading
  const stats = {
    totalDonors: donationStats?.totalDonors || 0,
    totalCamps: donationStats?.totalCamps || 0,
    totalTrusts: donationStats?.totalTrusts || 0,
    livesSaved: donationStats?.livesSaved || 0,
  };

  useEffect(() => {
    // Auto-rotate features
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: FaRobot,
      title: 'AI-Powered Certificate Generation',
      description: 'Automatically generate personalized donation certificates with AI technology',
      color: 'bg-blue-500',
    },
    {
      icon: FaLightbulb,
      title: 'Smart Blood Group Matching',
      description: 'AI algorithms match donors with recipients based on compatibility',
      color: 'bg-green-500',
    },
    {
      icon: FaChartLine,
      title: 'Predictive Analytics',
      description: 'Forecast blood demand and optimize donation camp scheduling',
      color: 'bg-purple-500',
    },
    {
      icon: FaShieldAlt,
      title: 'Fraud Detection AI',
      description: 'Advanced algorithms detect and prevent donation fraud',
      color: 'bg-red-500',
    },
  ];

  const testimonials = [
    {
      name: 'Dr. Sarah Johnson',
      role: 'Medical Director',
      content: 'BloodConnect has revolutionized our blood donation process. The AI insights help us plan better.',
      rating: 5,
    },
    {
      name: 'Ravi Patel',
      role: 'Regular Donor',
      content: 'The automated certificate generation and health tracking features are amazing!',
      rating: 5,
    },
    {
      name: 'Maria Garcia',
      role: 'Camp Organizer',
      content: 'The predictive analytics help us organize camps more efficiently. Highly recommended!',
      rating: 5,
    },
  ];

  const aiFeatures = [
    {
      title: 'Health Score Analysis',
      description: 'AI analyzes your donation history and provides personalized health recommendations',
      icon: FaChartLine,
    },
    {
      title: 'Smart Camp Recommendations',
      description: 'Get personalized camp suggestions based on your location and blood group',
      icon: FaMapMarkerAlt,
    },
    {
      title: 'Real-time Chat Support',
      description: '24/7 AI chatbot to answer your blood donation questions',
      icon: FaRobot,
    },
    {
      title: 'Anomaly Detection',
      description: 'Advanced fraud detection to ensure donation integrity',
      icon: FaShieldAlt,
    },
  ];

  return (
    <div className="min-h-screen">
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
          onConfettiComplete={() => setShowConfetti(false)}
        />
      )}

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <motion.div
          style={{ y, opacity }}
          className="absolute inset-0 bg-gradient-to-br from-red-50 via-white to-pink-50"
        />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-red-600 rounded-full mb-6"
            >
              <FaHeart className="text-white text-3xl" />
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
              AI-Powered{' '}
              <span className="text-red-600">BloodConnect</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Smart Donation, Trusted Management. Revolutionizing blood donation with 
              advanced AI technology for better healthcare outcomes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center px-8 py-4 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                  <FaArrowRight className="ml-2" />
                </Link>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/camps"
                  className="inline-flex items-center px-8 py-4 border-2 border-red-600 text-red-600 font-semibold rounded-lg hover:bg-red-50 transition-colors"
                >
                  <FaCalendarAlt className="mr-2" />
                  Find Camps
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16"
          >
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-red-600 mb-2">
                <CountUp end={stats.totalDonors} duration={2.5} />+
              </div>
              <div className="text-gray-600">Total Donors</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-red-600 mb-2">
                <CountUp end={stats.totalCamps} duration={2.5} />
              </div>
              <div className="text-gray-600">Camps Organized</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl font-bold text-red-600 mb-2 h-12 flex items-center justify-center">
                {loading ? (
                  <div className="w-16 h-8 bg-gray-200 rounded animate-pulse"></div>
                ) : (
                  <CountUp end={stats.totalTrusts} duration={2.5} separator="," />
                )}
              </div>
              <div className="text-gray-600">Trust Partners</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-red-600 mb-2">
                <CountUp end={stats.livesSaved} duration={2.5} />+
              </div>
              <div className="text-gray-600">Lives Saved</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Our Impact Section */}
      <section className="py-16 bg-gradient-to-r from-red-50 to-pink-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-red-700">Our Impact in Numbers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCard 
              icon={<FaUsers className="text-4xl text-red-500" />} 
              count={stats.totalDonors} 
              label="Active Donors" 
              loading={loading}
            />
            <StatCard 
              icon={<FaCalendarCheck className="text-4xl text-red-500" />} 
              count={stats.totalCamps} 
              label="Camps Organized" 
              loading={loading}
            />
            <StatCard 
              icon={<FaShieldAlt className="text-4xl text-red-500" />} 
              count={stats.totalTrusts} 
              label="Trusted Partners" 
              loading={loading}
            />
            <StatCard 
              icon={<FaTint className="text-4xl text-red-500" />} 
              count={stats.livesSaved} 
              label="Lives Touched" 
              loading={loading}
            />
          </div>
        </div>
      </section>

      {/* Upcoming Camps Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <UpcomingCamps />
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Advanced AI Features
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the future of blood donation with our cutting-edge AI technology
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {aiFeatures.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-gradient-to-br from-red-50 to-pink-50 p-6 rounded-xl border border-red-100"
              >
                <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="text-white text-xl" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Rotating Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Smart Features
            </h2>
          </motion.div>

          <div className="relative h-96">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentFeature}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="text-center max-w-2xl">
                  <div className={`w-20 h-20 ${features[currentFeature].color} rounded-full flex items-center justify-center mx-auto mb-6`}>
                    {React.createElement(features[currentFeature].icon, { className: "text-white text-3xl" })}
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-4">
                    {features[currentFeature].title}
                  </h3>
                  <p className="text-xl text-gray-600">
                    {features[currentFeature].description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              What People Say
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="bg-gradient-to-br from-red-50 to-pink-50 p-6 rounded-xl border border-red-100"
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">
                  "{testimonial.content}"
                </p>
                <div>
                  <div className="font-semibold text-gray-900">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-600">
                    {testimonial.role}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-red-600 to-pink-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Make a Difference?
            </h2>
            <p className="text-xl text-red-100 mb-8 max-w-2xl mx-auto">
              Join thousands of donors and organizations using AI-powered BloodConnect 
              to save lives and improve healthcare outcomes.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center px-8 py-4 bg-white text-red-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Join Now'}
                  <FaArrowRight className="ml-2" />
                </Link>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/camps"
                  className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-red-600 transition-colors"
                >
                  <FaCalendarAlt className="mr-2" />
                  Find Camps
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

// Small stat card used in the impact section
const StatCard = ({ icon, count, label, loading = false }) => (
  <div className="bg-white rounded-lg shadow p-6 text-center">
    <div className="flex justify-center mb-3">{icon}</div>
    <div className="text-4xl font-bold text-red-600 mb-2 h-12 flex items-center justify-center">
      {loading ? (
        <div className="w-16 h-8 bg-gray-200 rounded animate-pulse"></div>
      ) : (
        <CountUp end={count} duration={2.5} separator="," />
      )}
    </div>
    <div className="text-gray-600">{label}</div>
  </div>
);

export default Home;