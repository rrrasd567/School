import logoFile from '@/assets/logo.png';

export const APP_CONFIG = {
  schoolName: "Vivekanand Vidyapeeth", // Change this one last time if needed
  logo: logoFile,
  version: "1.0.0",
  apiBaseUrl: process.env.REACT_APP_BACKEND_URL || "http://localhost:8000"
};