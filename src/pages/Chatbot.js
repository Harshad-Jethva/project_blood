import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaRobot, 
  FaMicrophone, 
  FaMicrophoneSlash, 
  FaPaperPlane, 
  FaHeart,
  FaTimes,
  FaVolumeUp,
  FaVolumeMute,
  FaLightbulb,
  FaBook,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUserMd,
  FaShieldAlt,
  FaChartLine,
  FaExclamationTriangle,
  FaCheckCircle,
  FaQuestionCircle,
  FaCog,
  FaBrain,
  FaMagic,
  FaStar,
  FaGift,
  FaAward,
  FaTrophy,
  FaHandshake,
  FaGlobe,
  FaLeaf,
  FaSun,
  FaMoon,
  FaPalette
} from 'react-icons/fa';
import { useAI } from '../contexts/AIContext';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Chatbot = () => {
  const { sendMessage, chatHistory, isTyping, clearChat } = useAI();
  const { user } = useAuth();
  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState('default');
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Voice recognition setup
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        handleSendMessage(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast.error('Voice recognition failed. Please try again.');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      synthesisRef.current = window.speechSynthesis;
    }

    // Auto-scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    try {
      setInputMessage('');
      await sendMessage(message);
      
      // Auto-speak response if voice is enabled
      if (voiceEnabled && chatHistory.length > 0) {
        const lastMessage = chatHistory[chatHistory.length - 1];
        if (lastMessage.sender === 'bot' && !lastMessage.isError) {
          speakMessage(lastMessage.text);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
    }
  };

  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    } else {
      toast.error('Voice recognition not supported in this browser.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const speakMessage = (text) => {
    if (synthesisRef.current) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      synthesisRef.current.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const quickSuggestions = [
    {
      text: "What blood groups are compatible?",
      icon: FaHeart,
      category: "compatibility"
    },
    {
      text: "Find nearby donation camps",
      icon: FaMapMarkerAlt,
      category: "camps"
    },
    {
      text: "How often can I donate blood?",
      icon: FaCalendarAlt,
      category: "donation"
    },
    {
      text: "What are the donation requirements?",
      icon: FaUserMd,
      category: "requirements"
    },
    {
      text: "Tell me about blood donation benefits",
      icon: FaGift,
      category: "benefits"
    },
    {
      text: "Emergency blood donation info",
      icon: FaExclamationTriangle,
      category: "emergency"
    },
    {
      text: "AI health score analysis",
      icon: FaBrain,
      category: "health"
    },
    {
      text: "Blood donation myths and facts",
      icon: FaBook,
      category: "education"
    }
  ];

  const themes = [
    { name: 'default', color: 'bg-red-600', label: 'Classic Red' },
    { name: 'ocean', color: 'bg-blue-600', label: 'Ocean Blue' },
    { name: 'forest', color: 'bg-green-600', label: 'Forest Green' },
    { name: 'sunset', color: 'bg-orange-600', label: 'Sunset Orange' },
    { name: 'royal', color: 'bg-purple-600', label: 'Royal Purple' },
    { name: 'rose', color: 'bg-pink-600', label: 'Rose Pink' },
  ];

  const getThemeColors = (theme) => {
    const themeColors = {
      default: { primary: 'bg-red-600', secondary: 'bg-red-100', text: 'text-red-600' },
      ocean: { primary: 'bg-blue-600', secondary: 'bg-blue-100', text: 'text-blue-600' },
      forest: { primary: 'bg-green-600', secondary: 'bg-green-100', text: 'text-green-600' },
      sunset: { primary: 'bg-orange-600', secondary: 'bg-orange-100', text: 'text-orange-600' },
      royal: { primary: 'bg-purple-600', secondary: 'bg-purple-100', text: 'text-purple-600' },
      rose: { primary: 'bg-pink-600', secondary: 'bg-pink-100', text: 'text-pink-600' },
    };
    return themeColors[theme] || themeColors.default;
  };

  const colors = getThemeColors(selectedTheme);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center"
            >
              <FaRobot className="text-white text-2xl" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">AI Blood Assistant</h1>
              <p className="text-gray-600">Your intelligent companion for blood donation</p>
            </div>
          </div>
        </motion.div>

        {/* Chat Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Chat Header */}
          <div className={`${colors.primary} text-white p-6`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FaRobot className="text-2xl" />
                <div>
                  <h2 className="text-xl font-semibold">BloodConnect AI</h2>
                  <p className="text-sm opacity-90">Powered by advanced AI technology</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                  title="Settings"
                >
                  <FaCog />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={clearChat}
                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                  title="Clear Chat"
                >
                  <FaTimes />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Settings Panel */}
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-b border-gray-200 bg-gray-50 p-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Theme</h3>
                    <div className="flex space-x-2">
                      {themes.map((theme) => (
                        <button
                          key={theme.name}
                          onClick={() => setSelectedTheme(theme.name)}
                          className={`w-8 h-8 rounded-full ${theme.color} ${
                            selectedTheme === theme.name ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                          }`}
                          title={theme.label}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Voice Features</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setVoiceEnabled(!voiceEnabled)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium ${
                          voiceEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {voiceEnabled ? 'Voice ON' : 'Voice OFF'}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages Container */}
          <div className="h-96 overflow-y-auto p-6 custom-scrollbar">
            {chatHistory.length === 0 ? (
              <div className="text-center py-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5 }}
                  className="w-20 h-20 bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <FaHeart className="text-red-500 text-2xl" />
                </motion.div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Welcome to BloodConnect AI!
                </h3>
                <p className="text-gray-600 mb-6">
                  I'm here to help you with all your blood donation questions. 
                  Ask me anything about blood groups, donation camps, health tips, and more.
                </p>
                
                {/* Quick Suggestions */}
                {showSuggestions && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3"
                  >
                    {quickSuggestions.map((suggestion, index) => {
                      const Icon = suggestion.icon;
                      return (
                        <motion.button
                          key={index}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSendMessage(suggestion.text)}
                          className={`p-3 rounded-lg border border-gray-200 hover:border-${colors.text.split('-')[1]}-300 transition-colors text-left group`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${colors.secondary} group-hover:${colors.primary} transition-colors`}>
                              <Icon className={`text-lg ${colors.text}`} />
                            </div>
                            <span className="text-sm text-gray-700">{suggestion.text}</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {chatHistory.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: message.sender === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                      message.sender === 'user' 
                        ? `${colors.primary} text-white` 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <div className="flex items-start space-x-2">
                        {message.sender === 'bot' && (
                          <FaRobot className="text-red-500 mt-1 flex-shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm">{message.text}</p>
                          {message.suggestions && message.suggestions.length > 0 && (
                            <div className="mt-3 space-y-2">
                              {message.suggestions.map((suggestion, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleSendMessage(suggestion)}
                                  className="block w-full text-left text-xs bg-white/20 rounded-lg px-3 py-2 hover:bg-white/30 transition-colors"
                                >
                                  {suggestion}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-gray-100 text-gray-800 px-4 py-3 rounded-2xl">
                      <div className="flex items-center space-x-2">
                        <FaRobot className="text-red-500" />
                        <div className="flex space-x-1">
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center space-x-3">
              {/* Voice Controls */}
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={isListening ? stopListening : startListening}
                  className={`p-3 rounded-full ${
                    isListening ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  } transition-colors`}
                  title={isListening ? 'Stop Listening' : 'Start Voice Input'}
                >
                  {isListening ? <FaMicrophoneSlash /> : <FaMicrophone />}
                </motion.button>
                
                {voiceEnabled && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={isSpeaking ? stopSpeaking : () => speakMessage("Hello! How can I help you with blood donation today?")}
                    className={`p-3 rounded-full ${
                      isSpeaking ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    } transition-colors`}
                    title={isSpeaking ? 'Stop Speaking' : 'Test Voice Output'}
                  >
                    {isSpeaking ? <FaVolumeMute /> : <FaVolumeUp />}
                  </motion.button>
                )}
              </div>

              {/* Text Input */}
              <div className="flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask me about blood donation..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* Send Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim()}
                className={`p-3 rounded-full ${
                  inputMessage.trim() 
                    ? `${colors.primary} text-white hover:opacity-90` 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                } transition-colors`}
                title="Send Message"
              >
                <FaPaperPlane />
              </motion.button>
            </div>
          </div>
        </div>

        {/* AI Features Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <FaBrain className="text-white" />
              </div>
              <h3 className="text-lg font-semibold">AI Intelligence</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Advanced natural language processing for accurate blood donation guidance.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <FaMicrophone className="text-white" />
              </div>
              <h3 className="text-lg font-semibold">Voice Recognition</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Speak naturally and get instant responses with voice input/output.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <FaMagic className="text-white" />
              </div>
              <h3 className="text-lg font-semibold">Smart Suggestions</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Personalized recommendations based on your location and preferences.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Chatbot;