const KEY = 'ideaura_onboard_shown';

export function isOnboardingShown(): boolean {
  try {
    return localStorage.getItem(KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOnboardingShown() {
  try {
    localStorage.setItem(KEY, 'true');
  } catch {}
}

export function resetOnboarding() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
