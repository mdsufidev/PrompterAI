import { FirebaseError } from "firebase/app";

const authErrorMessages: Record<string, string> = {
  "auth/api-key-not-valid": "Firebase API key is not valid. Copy the Web app config again from Firebase Console.",
  "auth/configuration-not-found": "Firebase Authentication is not enabled for this project, or the API key belongs to a different Firebase project.",
  "auth/email-already-in-use": "This email is already registered. Please log in instead.",
  "auth/invalid-api-key": "Firebase API key is invalid. Check NEXT_PUBLIC_FIREBASE_API_KEY and restart the dev server.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/invalid-credential": "Invalid email or password.",
  "auth/network-request-failed": "Firebase could not be reached. Check your internet connection and Firebase project status.",
  "auth/operation-not-allowed": "This sign-in method is disabled. Enable Email/Password or Google in Firebase Authentication.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/unauthorized-domain": "This domain is not authorized in Firebase Authentication settings. Add localhost or your deployed domain.",
  "auth/user-not-found": "No account found with this email address.",
  "auth/weak-password": "Password should be at least 6 characters.",
  "auth/wrong-password": "Incorrect password."
};

export function getAuthErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    return authErrorMessages[error.code] ?? error.message;
  }

  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}
