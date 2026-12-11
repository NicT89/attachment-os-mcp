/** Fixed messages for the save page. The URL carries only a key, never display text. */
export const saveErrorMessages = {
  missing_code: 'This save link is missing its code. Ask the assistant for a new one.',
  missing_fields: 'Enter your email and a password.',
  account_exists: 'An account with that email already exists. Choose “I already have an account”.',
  wrong_password: 'That email and password don’t match.',
  password_short: 'Use a password of at least 8 characters.',
  signin_failed: 'We couldn’t sign you in. Please try again.',
  link_invalid: 'This save link has expired or was already used. Ask the assistant for a new one.',
  nothing_to_save: 'There’s no profile to save yet. Finish your profile in the chat first.',
  profile_exists: 'A saved profile already exists. Select the replacement checkbox only if you want to replace it, then sign in again.',
  unknown: 'Something went wrong. Please try again.',
} as const;

export type SaveError = keyof typeof saveErrorMessages;
