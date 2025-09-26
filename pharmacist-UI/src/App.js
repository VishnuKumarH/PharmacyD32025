// src/App.js
import React, { useState } from 'react';
import { CssBaseline } from '@mui/material';
import LoginPage from './LoginPage';
import AudioPage from './AudioPage';
 
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
 
  const handleLogin = () => {
    setIsLoggedIn(true);
  };
 
  return (
    <>
      <CssBaseline />
      {isLoggedIn ? <AudioPage /> : <LoginPage onLogin={handleLogin} />}
    </>
  );
}
 
export default App;