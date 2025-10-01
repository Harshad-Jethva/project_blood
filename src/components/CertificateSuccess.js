import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { 
  FaCertificate, 
  FaDownload, 
  FaShare, 
  FaTimes,
  FaCheckCircle,
  FaHeart,
  FaTwitter,
  FaFacebook,
  FaWhatsapp,
  FaEnvelope
} from 'react-icons/fa';
import { downloadCertificatePDF, shareCertificate } from '../utils/certificateGenerator';
import toast from 'react-hot-toast';

const CertificateSuccess = ({ certificateData, onClose }) => {
  const [showConfetti, setShowConfetti] = useState(true);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    // Stop confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleDownload = async () => {
    const result = await downloadCertificatePDF(certificateData);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  const handleShare = (method) => {
    const result = shareCertificate(certificateData, method);
    toast.success(result.message);
    setShowShareMenu(false);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        {showConfetti && (
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            recycle={false}
            numberOfPieces={500}
          />
        )}

        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white p-6 rounded-t-2xl relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <FaTimes />
            </button>
            
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="inline-block mb-4"
              >
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                  <FaCheckCircle className="text-green-500 text-4xl" />
                </div>
              </motion.div>
              
              <h2 className="text-3xl font-bold mb-2">Thank You for Donating!</h2>
              <p className="text-red-100">Your certificate has been generated automatically</p>
            </div>
          </div>

          {/* Certificate Preview */}
          <div className="p-6">
            <div className="bg-gradient-to-br from-red-50 to-pink-50 border-4 border-red-600 rounded-xl p-8 mb-6">
              <div className="text-center">
                <div className="inline-block w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-4">
                  <FaHeart className="text-white text-2xl" />
                </div>
                
                <h3 className="text-2xl font-bold text-red-600 mb-2">Certificate of Appreciation</h3>
                <p className="text-gray-600 mb-4">Blood Donation</p>
                
                <div className="my-6">
                  <p className="text-gray-700 mb-2">This is to certify that</p>
                  <h4 className="text-3xl font-bold text-red-600 my-4">{certificateData.donorName}</h4>
                  <p className="text-gray-700">
                    has generously donated <strong className="text-red-600 text-xl">{certificateData.bloodGroup}</strong> blood
                  </p>
                  <p className="text-gray-700 mt-2">
                    on <strong>{certificateData.donationDate}</strong>
                  </p>
                  <p className="text-gray-600 mt-4 text-sm">
                    at {certificateData.campName}<br />
                    {certificateData.location}
                  </p>
                </div>

                <div className="mt-6 p-4 bg-white rounded-lg border border-red-200">
                  <p className="text-sm text-gray-600 italic">
                    "Your selfless act of kindness will help save lives and bring hope to those in need. Thank you for being a hero!"
                  </p>
                </div>

                <div className="mt-6 flex justify-between items-center text-sm text-gray-600">
                  <div>
                    <p className="font-semibold">Certificate No:</p>
                    <p className="text-xs">{certificateData.certificateNumber}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Issue Date:</p>
                    <p className="text-xs">{certificateData.generatedDate}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDownload}
                className="w-full flex items-center justify-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
              >
                <FaDownload className="mr-2" />
                Download Certificate (PDF)
              </motion.button>

              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  className="w-full flex items-center justify-center px-6 py-3 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-semibold"
                >
                  <FaShare className="mr-2" />
                  Share Certificate
                </motion.button>

                <AnimatePresence>
                  {showShareMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-lg shadow-xl border border-gray-200 p-2"
                    >
                      <button
                        onClick={() => handleShare('whatsapp')}
                        className="w-full flex items-center px-4 py-2 hover:bg-green-50 rounded-lg transition-colors text-left"
                      >
                        <FaWhatsapp className="text-green-500 mr-3" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        onClick={() => handleShare('facebook')}
                        className="w-full flex items-center px-4 py-2 hover:bg-blue-50 rounded-lg transition-colors text-left"
                      >
                        <FaFacebook className="text-blue-600 mr-3" />
                        <span>Facebook</span>
                      </button>
                      <button
                        onClick={() => handleShare('twitter')}
                        className="w-full flex items-center px-4 py-2 hover:bg-blue-50 rounded-lg transition-colors text-left"
                      >
                        <FaTwitter className="text-blue-400 mr-3" />
                        <span>Twitter</span>
                      </button>
                      <button
                        onClick={() => handleShare('email')}
                        className="w-full flex items-center px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                      >
                        <FaEnvelope className="text-gray-600 mr-3" />
                        <span>Email</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={onClose}
                className="w-full px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>

            {/* Info Message */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800 text-center">
                💡 <strong>Tip:</strong> You can access all your certificates anytime from your dashboard under "My Certificates" section.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CertificateSuccess;
