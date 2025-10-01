import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';
import { generateResponse } from '../services/geminiService';

const AIContext = createContext();
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const initialState = {
  // Certificate Generation
  certificateTemplate: null,
  isGeneratingCertificate: false,
  
  // Chatbot
  chatHistory: [],
  isChatbotOpen: false,
  isTyping: false,
  
  // AI Insights
  insights: {
    donationTrends: [],
    bloodGroupDemand: [],
    campPerformance: [],
    fraudAlerts: [],
    healthRecommendations: [],
  },
  
  // Anomaly Detection
  anomalies: [],
  isAnalyzing: false,
  
  // Smart Matching
  recommendedCamps: [],
  bloodCompatibility: {},
  
  // Health AI
  healthScore: 0,
  healthRecommendations: [],
  
  // Predictive Analytics
  predictions: {
    nextCampDate: null,
    bloodShortageRisk: null,
    donorRetentionRate: null,
  },
  
  // AI Models Status
  modelsLoaded: {
    certificate: false,
    chatbot: false,
    anomaly: false,
    prediction: false,
    health: false,
  },
};

const aiReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CERTIFICATE_TEMPLATE':
      return { ...state, certificateTemplate: action.payload };
    case 'SET_GENERATING_CERTIFICATE':
      return { ...state, isGeneratingCertificate: action.payload };
    case 'ADD_CHAT_MESSAGE':
      return {
        ...state,
        chatHistory: [...state.chatHistory, action.payload],
      };
    case 'SET_CHATBOT_OPEN':
      return { ...state, isChatbotOpen: action.payload };
    case 'SET_TYPING':
      return { ...state, isTyping: action.payload };
    case 'CLEAR_CHAT':
      return { ...state, chatHistory: [] };
    case 'SET_INSIGHTS':
      return { ...state, insights: { ...state.insights, ...action.payload } };
    case 'SET_ANOMALIES':
      return { ...state, anomalies: action.payload };
    case 'SET_ANALYZING':
      return { ...state, isAnalyzing: action.payload };
    case 'SET_RECOMMENDED_CAMPS':
      return { ...state, recommendedCamps: action.payload };
    case 'SET_BLOOD_COMPATIBILITY':
      return { ...state, bloodCompatibility: action.payload };
    case 'SET_HEALTH_SCORE':
      return { ...state, healthScore: action.payload };
    case 'SET_HEALTH_RECOMMENDATIONS':
      return { ...state, healthRecommendations: action.payload };
    case 'SET_PREDICTIONS':
      return { ...state, predictions: { ...state.predictions, ...action.payload } };
    case 'SET_MODEL_LOADED':
      return {
        ...state,
        modelsLoaded: { ...state.modelsLoaded, [action.payload.model]: action.payload.loaded },
      };
    default:
      return state;
  }
};

export const AIProvider = ({ children }) => {
  const [state, dispatch] = useReducer(aiReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Initialize AI models
  useEffect(() => {
    if (isAuthenticated) {
      initializeAIModels();
    }
  }, [isAuthenticated]);

  const initializeAIModels = async () => {
    try {
      // Load AI models in parallel
      await Promise.all([
        loadCertificateModel(),
        loadChatbotModel(),
        loadAnomalyModel(),
        loadPredictionModel(),
        loadHealthModel(),
      ]);
    } catch (error) {
      console.error('AI models initialization failed:', error);
    }
  };

  const loadCertificateModel = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/certificate/init`);
      if (response.ok) {
        dispatch({ type: 'SET_MODEL_LOADED', payload: { model: 'certificate', loaded: true } });
      }
    } catch (error) {
      console.error('Certificate model loading failed:', error);
    }
  };

  const loadChatbotModel = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/chatbot/init`);
      if (response.ok) {
        dispatch({ type: 'SET_MODEL_LOADED', payload: { model: 'chatbot', loaded: true } });
      }
    } catch (error) {
      console.error('Chatbot model loading failed:', error);
    }
  };

  const loadAnomalyModel = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/anomaly/init`);
      if (response.ok) {
        dispatch({ type: 'SET_MODEL_LOADED', payload: { model: 'anomaly', loaded: true } });
      }
    } catch (error) {
      console.error('Anomaly model loading failed:', error);
    }
  };

  const loadPredictionModel = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/prediction/init`);
      if (response.ok) {
        dispatch({ type: 'SET_MODEL_LOADED', payload: { model: 'prediction', loaded: true } });
      }
    } catch (error) {
      console.error('Prediction model loading failed:', error);
    }
  };

  const loadHealthModel = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/health/init`);
      if (response.ok) {
        dispatch({ type: 'SET_MODEL_LOADED', payload: { model: 'health', loaded: true } });
      }
    } catch (error) {
      console.error('Health model loading failed:', error);
    }
  };

  // Certificate Generation
  const generateCertificate = async (donationData) => {
    dispatch({ type: 'SET_GENERATING_CERTIFICATE', payload: true });
    
    try {
      const response = await fetch(`${API_BASE_URL}/ai/certificate/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify(donationData),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success('Certificate generated successfully!');
        return data.certificateUrl;
      } else {
        throw new Error('Certificate generation failed');
      }
    } catch (error) {
      console.error('Certificate generation error:', error);
      toast.error('Failed to generate certificate');
      return null;
    } finally {
      dispatch({ type: 'SET_GENERATING_CERTIFICATE', payload: false });
    }
  };

  // Chatbot Functions
const sendMessage = async (message) => {
  const userMessage = {
    id: Date.now(),
    text: message,
    sender: 'user',
    timestamp: new Date().toISOString(),
  };

  dispatch({ type: 'ADD_CHAT_MESSAGE', payload: userMessage });
  dispatch({ type: 'SET_TYPING', payload: true });

  try {
    // Generate response using Gemini
    const aiResponse = await generateResponse(message);
    
    const botMessage = {
      id: Date.now() + 1,
      text: aiResponse,
      sender: 'bot',
      timestamp: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: botMessage });
  } catch (error) {
    console.error('Chatbot error:', error);
    const errorMessage = {
      id: Date.now() + 1,
      text: 'Sorry, I encountered an error. Please try again.',
      sender: 'bot',
      timestamp: new Date().toISOString(),
      isError: true,
    };
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: errorMessage });
  } finally {
    dispatch({ type: 'SET_TYPING', payload: false });
  }
};

  const toggleChatbot = () => {
    dispatch({ type: 'SET_CHATBOT_OPEN', payload: !state.isChatbotOpen });
  };

  const clearChat = () => {
    dispatch({ type: 'CLEAR_CHAT' });
  };

  // AI Insights
  const generateInsights = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/insights/generate`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_INSIGHTS', payload: data });
        return data;
      }
    } catch (error) {
      console.error('Insights generation error:', error);
    }
  };

  // Anomaly Detection
  const detectAnomalies = async () => {
    dispatch({ type: 'SET_ANALYZING', payload: true });
    
    try {
      const response = await fetch(`${API_BASE_URL}/ai/anomaly/detect`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_ANOMALIES', payload: data.anomalies });
        return data.anomalies;
      }
    } catch (error) {
      console.error('Anomaly detection error:', error);
    } finally {
      dispatch({ type: 'SET_ANALYZING', payload: false });
    }
  };

  // Smart Camp Matching
  const getRecommendedCamps = async (userLocation, bloodGroup) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/matching/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ location: userLocation, bloodGroup }),
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_RECOMMENDED_CAMPS', payload: data.camps });
        return data.camps;
      }
    } catch (error) {
      console.error('Camp recommendation error:', error);
    }
  };

  // Health AI
  const analyzeHealthScore = async (donationHistory, healthData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/health/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ donationHistory, healthData }),
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_HEALTH_SCORE', payload: data.score });
        dispatch({ type: 'SET_HEALTH_RECOMMENDATIONS', payload: data.recommendations });
        return data;
      }
    } catch (error) {
      console.error('Health analysis error:', error);
    }
  };

  // Predictive Analytics
  const generatePredictions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ai/prediction/generate`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_PREDICTIONS', payload: data });
        return data;
      }
    } catch (error) {
      console.error('Prediction generation error:', error);
    }
  };

  // Blood Compatibility
  const getBloodCompatibility = (bloodGroup) => {
    const compatibility = {
      'A+': { canDonateTo: ['A+', 'AB+'], canReceiveFrom: ['A+', 'A-', 'O+', 'O-'] },
      'A-': { canDonateTo: ['A+', 'A-', 'AB+', 'AB-'], canReceiveFrom: ['A-', 'O-'] },
      'B+': { canDonateTo: ['B+', 'AB+'], canReceiveFrom: ['B+', 'B-', 'O+', 'O-'] },
      'B-': { canDonateTo: ['B+', 'B-', 'AB+', 'AB-'], canReceiveFrom: ['B-', 'O-'] },
      'AB+': { canDonateTo: ['AB+'], canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
      'AB-': { canDonateTo: ['AB+', 'AB-'], canReceiveFrom: ['A-', 'B-', 'AB-', 'O-'] },
      'O+': { canDonateTo: ['A+', 'B+', 'AB+', 'O+'], canReceiveFrom: ['O+', 'O-'] },
      'O-': { canDonateTo: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], canReceiveFrom: ['O-'] },
    };

    return compatibility[bloodGroup] || null;
  };

  const value = {
    ...state,
    generateCertificate,
    sendMessage,
    toggleChatbot,
    clearChat,
    generateInsights,
    detectAnomalies,
    getRecommendedCamps,
    analyzeHealthScore,
    generatePredictions,
    getBloodCompatibility,
  };

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
};