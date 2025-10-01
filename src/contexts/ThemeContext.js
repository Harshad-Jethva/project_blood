import React, { createContext, useContext, useReducer, useEffect } from 'react';

const ThemeContext = createContext();

const initialState = {
  theme: 'light', // light, dark
  primaryColor: '#DC2626', // red-600
  secondaryColor: '#FEE2E2', // red-100
  accentColor: '#EF4444', // red-500
  fontSize: 'medium', // small, medium, large
  animations: true,
  highContrast: false,
  reducedMotion: false,
};

const themeReducer = (state, action) => {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_PRIMARY_COLOR':
      return { ...state, primaryColor: action.payload };
    case 'SET_SECONDARY_COLOR':
      return { ...state, secondaryColor: action.payload };
    case 'SET_ACCENT_COLOR':
      return { ...state, accentColor: action.payload };
    case 'SET_FONT_SIZE':
      return { ...state, fontSize: action.payload };
    case 'TOGGLE_ANIMATIONS':
      return { ...state, animations: !state.animations };
    case 'TOGGLE_HIGH_CONTRAST':
      return { ...state, highContrast: !state.highContrast };
    case 'TOGGLE_REDUCED_MOTION':
      return { ...state, reducedMotion: !state.reducedMotion };
    case 'RESET_THEME':
      return initialState;
    default:
      return state;
  }
};

export const ThemeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(themeReducer, initialState);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('bloodconnect_theme');
    const savedColors = localStorage.getItem('bloodconnect_colors');
    const savedPreferences = localStorage.getItem('bloodconnect_preferences');

    if (savedTheme) {
      dispatch({ type: 'SET_THEME', payload: savedTheme });
    }

    if (savedColors) {
      const colors = JSON.parse(savedColors);
      dispatch({ type: 'SET_PRIMARY_COLOR', payload: colors.primary });
      dispatch({ type: 'SET_SECONDARY_COLOR', payload: colors.secondary });
      dispatch({ type: 'SET_ACCENT_COLOR', payload: colors.accent });
    }

    if (savedPreferences) {
      const preferences = JSON.parse(savedPreferences);
      dispatch({ type: 'SET_FONT_SIZE', payload: preferences.fontSize });
      if (preferences.animations === false) {
        dispatch({ type: 'TOGGLE_ANIMATIONS' });
      }
      if (preferences.highContrast) {
        dispatch({ type: 'TOGGLE_HIGH_CONTRAST' });
      }
      if (preferences.reducedMotion) {
        dispatch({ type: 'TOGGLE_REDUCED_MOTION' });
      }
    }
  }, []);

  // Save theme changes to localStorage
  useEffect(() => {
    localStorage.setItem('bloodconnect_theme', state.theme);
    localStorage.setItem('bloodconnect_colors', JSON.stringify({
      primary: state.primaryColor,
      secondary: state.secondaryColor,
      accent: state.accentColor,
    }));
    localStorage.setItem('bloodconnect_preferences', JSON.stringify({
      fontSize: state.fontSize,
      animations: state.animations,
      highContrast: state.highContrast,
      reducedMotion: state.reducedMotion,
    }));

    // Apply theme to document
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.style.setProperty('--primary-color', state.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', state.secondaryColor);
    document.documentElement.style.setProperty('--accent-color', state.accentColor);
    document.documentElement.style.setProperty('--font-size', getFontSize(state.fontSize));
    
    if (state.highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }

    if (state.reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [state]);

  const getFontSize = (size) => {
    switch (size) {
      case 'small':
        return '14px';
      case 'large':
        return '18px';
      default:
        return '16px';
    }
  };

  const toggleTheme = () => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    dispatch({ type: 'SET_THEME', payload: newTheme });
  };

  const setPrimaryColor = (color) => {
    dispatch({ type: 'SET_PRIMARY_COLOR', payload: color });
  };

  const setSecondaryColor = (color) => {
    dispatch({ type: 'SET_SECONDARY_COLOR', payload: color });
  };

  const setAccentColor = (color) => {
    dispatch({ type: 'SET_ACCENT_COLOR', payload: color });
  };

  const setFontSize = (size) => {
    dispatch({ type: 'SET_FONT_SIZE', payload: size });
  };

  const toggleAnimations = () => {
    dispatch({ type: 'TOGGLE_ANIMATIONS' });
  };

  const toggleHighContrast = () => {
    dispatch({ type: 'TOGGLE_HIGH_CONTRAST' });
  };

  const toggleReducedMotion = () => {
    dispatch({ type: 'TOGGLE_REDUCED_MOTION' });
  };

  const resetTheme = () => {
    dispatch({ type: 'RESET_THEME' });
  };

  const getThemeColors = () => {
    const colors = {
      light: {
        background: '#FFFFFF',
        surface: '#F8FAFC',
        text: '#1F2937',
        textSecondary: '#6B7280',
        border: '#E5E7EB',
        shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      },
      dark: {
        background: '#111827',
        surface: '#1F2937',
        text: '#F9FAFB',
        textSecondary: '#D1D5DB',
        border: '#374151',
        shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.3)',
      },
    };

    return colors[state.theme];
  };

  const value = {
    ...state,
    toggleTheme,
    setPrimaryColor,
    setSecondaryColor,
    setAccentColor,
    setFontSize,
    toggleAnimations,
    toggleHighContrast,
    toggleReducedMotion,
    resetTheme,
    getThemeColors,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}; 