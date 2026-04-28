const messages: Record<string, Record<string, string>> = {
  en: {
    USER_ALREADY_EXISTS: 'User with this email already exists',
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_NOT_FOUND: 'User not found',
    REGISTRATION_SUCCESS: 'Registration successful',
    LOGIN_SUCCESS: 'Login successful',
  },
  uk: {
    USER_ALREADY_EXISTS: 'Користувач з таким email вже існує',
    INVALID_CREDENTIALS: 'Невірний email або пароль',
    USER_NOT_FOUND: 'Користувача не знайдено',
    REGISTRATION_SUCCESS: 'Реєстрація успішна',
    LOGIN_SUCCESS: 'Вхід успішний',
  },
};

export function getMessage(key: string, lang = 'en'): string {
  const language = lang?.startsWith('uk') ? 'uk' : 'en';
  return messages[language]?.[key] ?? messages.en[key] ?? key;
}
