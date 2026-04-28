import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'maize_grader_session';
const USER_KEY = 'maize_grader_user';

export const saveSession = async (session) => {
  try {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (e) {
    console.error('Save session error:', e);
  }
};

export const getSession = async () => {
  try {
    const value = await AsyncStorage.getItem(SESSION_KEY);
    return value ? JSON.parse(value) : null;
  } catch (e) {
    console.error('Get session error:', e);
    return null;
  }
};

export const clearSession = async () => {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error('Clear session error:', e);
  }
};

export const saveUser = async (user) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Save user error:', e);
  }
};

export const getUser = async () => {
  try {
    const value = await AsyncStorage.getItem(USER_KEY);
    return value ? JSON.parse(value) : null;
  } catch (e) {
    console.error('Get user error:', e);
    return null;
  }
};
