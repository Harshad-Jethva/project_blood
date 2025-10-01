import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const ChatContext = createContext();
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const initialState = {
  socket: null,
  isConnected: false,
  messages: [],
  unreadCount: 0,
  activeChat: null,
  onlineUsers: [],
  typingUsers: [],
  notifications: [],
  chatRooms: [],
  isTyping: false,
  lastMessage: null,
};

const chatReducer = (state, action) => {
  switch (action.type) {
    case 'SET_SOCKET':
      return { ...state, socket: action.payload };
    case 'SET_CONNECTION_STATUS':
      return { ...state, isConnected: action.payload };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        lastMessage: action.payload,
        unreadCount: state.unreadCount + 1,
      };
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    case 'SET_UNREAD_COUNT':
      return { ...state, unreadCount: action.payload };
    case 'SET_ACTIVE_CHAT':
      return { ...state, activeChat: action.payload };
    case 'SET_ONLINE_USERS':
      return { ...state, onlineUsers: action.payload };
    case 'SET_TYPING_USERS':
      return { ...state, typingUsers: action.payload };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };
    case 'SET_CHAT_ROOMS':
      return { ...state, chatRooms: action.payload };
    case 'SET_TYPING':
      return { ...state, isTyping: action.payload };
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [], unreadCount: 0 };
    default:
      return state;
  }
};

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    if (isAuthenticated && user) {
      initializeSocket();
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [isAuthenticated, user]);

  const initializeSocket = () => {
    try {
      const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token: user?.token,
        },
        transports: ['websocket', 'polling'],
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        dispatch({ type: 'SET_CONNECTION_STATUS', payload: true });
        dispatch({ type: 'SET_SOCKET', payload: socket });
        toast.success('Connected to chat server');
      });

      socket.on('disconnect', () => {
        dispatch({ type: 'SET_CONNECTION_STATUS', payload: false });
        toast.error('Disconnected from chat server');
      });

      socket.on('message', (message) => {
        dispatch({ type: 'ADD_MESSAGE', payload: message });
        
        // Show notification if chat is not active
        if (state.activeChat !== message.chatId) {
          toast(message.content, {
            icon: '💬',
            duration: 4000,
          });
        }
      });

      socket.on('typing', (data) => {
        dispatch({ type: 'SET_TYPING_USERS', payload: data.typingUsers });
      });

      socket.on('user_online', (users) => {
        dispatch({ type: 'SET_ONLINE_USERS', payload: users });
      });

      socket.on('notification', (notification) => {
        dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
        toast(notification.message, {
          icon: notification.type === 'success' ? '✅' : '⚠️',
          duration: 5000,
        });
      });

      socket.on('chat_rooms', (rooms) => {
        dispatch({ type: 'SET_CHAT_ROOMS', payload: rooms });
      });

      socket.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error('Chat connection error');
      });

    } catch (error) {
      console.error('Socket initialization failed:', error);
    }
  };

  const sendMessage = (content, chatId = 'general', type = 'text') => {
    if (!state.socket || !state.isConnected) {
      toast.error('Not connected to chat server');
      return;
    }

    const message = {
      id: Date.now(),
      content,
      type,
      chatId,
      sender: user?.id,
      senderName: user?.name,
      timestamp: new Date().toISOString(),
    };

    state.socket.emit('send_message', message);
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  };

  const joinChat = (chatId) => {
    if (state.socket) {
      state.socket.emit('join_chat', chatId);
      dispatch({ type: 'SET_ACTIVE_CHAT', payload: chatId });
    }
  };

  const leaveChat = (chatId) => {
    if (state.socket) {
      state.socket.emit('leave_chat', chatId);
      if (state.activeChat === chatId) {
        dispatch({ type: 'SET_ACTIVE_CHAT', payload: null });
      }
    }
  };

  const startTyping = (chatId) => {
    if (state.socket && !state.isTyping) {
      state.socket.emit('typing_start', { chatId });
      dispatch({ type: 'SET_TYPING', payload: true });
    }
  };

  const stopTyping = (chatId) => {
    if (state.socket && state.isTyping) {
      state.socket.emit('typing_stop', { chatId });
      dispatch({ type: 'SET_TYPING', payload: false });
    }
  };

  const markAsRead = (chatId) => {
    dispatch({ type: 'SET_UNREAD_COUNT', payload: 0 });
    if (state.socket) {
      state.socket.emit('mark_read', chatId);
    }
  };

  const getChatHistory = async (chatId, limit = 50) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/history/${chatId}?limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_MESSAGES', payload: data.messages });
        return data.messages;
      }
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    }
  };

  const createChatRoom = async (roomData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify(roomData),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success('Chat room created successfully');
        return data.room;
      }
    } catch (error) {
      console.error('Failed to create chat room:', error);
      toast.error('Failed to create chat room');
    }
  };

  const deleteNotification = (notificationId) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: notificationId });
  };

  const clearMessages = () => {
    dispatch({ type: 'CLEAR_MESSAGES' });
  };

  const value = {
    ...state,
    sendMessage,
    joinChat,
    leaveChat,
    startTyping,
    stopTyping,
    markAsRead,
    getChatHistory,
    createChatRoom,
    deleteNotification,
    clearMessages,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};