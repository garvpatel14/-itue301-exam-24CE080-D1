import { createContext, useContext, useState } from 'react';
const AuthContext = createContext();
export function AuthProvider({ children }) { const [session,setSession]=useState(()=>JSON.parse(localStorage.getItem('medislot-session')) || {user:null,token:null,role:null});
  const login=(user,token)=>{const value={user,token,role:user.role};setSession(value);localStorage.setItem('medislot-session',JSON.stringify(value));}; const logout=()=>{setSession({user:null,token:null,role:null});localStorage.removeItem('medislot-session');};
  return <AuthContext.Provider value={{...session,login,logout}}>{children}</AuthContext.Provider>; }
export const useAuth=()=>useContext(AuthContext);
