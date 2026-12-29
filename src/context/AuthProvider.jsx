import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import AuthContext from "./AuthContext";

import {
  AUTH_CHANGED_EVENT,
  getAuthSession,
  saveAuthSession,
  clearAuthSession,
} from "../utils/authStorage";


function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const [session, setSession] = useState(
    () => getAuthSession()
  );


  // Synchronize React state with browser storage
  useEffect(() => {
    function synchronizeSession() {
      // Remove cached data belonging to authenticated users
      queryClient.removeQueries({
        queryKey: ["private"],
      });

      setSession(getAuthSession());
    }

    window.addEventListener(
      AUTH_CHANGED_EVENT,
      synchronizeSession
    );

    return () => {
      window.removeEventListener(
        AUTH_CHANGED_EVENT,
        synchronizeSession
      );
    };
  }, [queryClient]);


  // Automatically end the session when the JWT expires
  useEffect(() => {
    if (!session) {
      return;
    }

    const remainingTime =
      Date.parse(session.expiresAt) - Date.now();

    if (remainingTime <= 0) {
      clearAuthSession();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      clearAuthSession();
    }, remainingTime);


    // Recheck expiration when the user returns to the tab
    function checkExpiration() {
      if (Date.parse(session.expiresAt) <= Date.now()) {
        clearAuthSession();
      }
    }

    window.addEventListener(
      "focus",
      checkExpiration
    );

    document.addEventListener(
      "visibilitychange",
      checkExpiration
    );


    return () => {
      window.clearTimeout(timeoutId);

      window.removeEventListener(
        "focus",
        checkExpiration
      );

      document.removeEventListener(
        "visibilitychange",
        checkExpiration
      );
    };
  }, [session]);


  // Save authentication after successful login
  function login(authData) {
    saveAuthSession(authData);
  }


  // End the current authentication session
  function logout() {
    clearAuthSession();
  }


  // Derive authentication information
  const isAuthenticated = Boolean(session);

  const isAdmin = session?.role === "Admin";

  const isCustomer = session?.role === "Customer";


  // Exclude the JWT from the user profile object
  const user = session
    ? {
        userId: session.userId,
        firstName: session.firstName,
        lastName: session.lastName,
        fullName: session.fullName,
        email: session.email,
        phoneNumber: session.phoneNumber,
        role: session.role,
      }
    : null;


  const value = {
    user,
    isAuthenticated,
    isAdmin,
    isCustomer,
    login,
    logout,
  };


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;