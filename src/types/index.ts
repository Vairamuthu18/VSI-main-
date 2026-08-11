export interface UserProfile {
  id?: string;
  email: string;
  name?: string;
  company?: string;
  plan?: string;
  role?: string;
}

export interface ToastMessage {
  id?: string;
  message?: string;
  text?: string;
  type?: 'success' | 'error' | 'info';
}
