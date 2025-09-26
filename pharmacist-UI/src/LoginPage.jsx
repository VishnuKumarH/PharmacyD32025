// src/LoginPage.js
import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  Avatar
} from '@mui/material';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'user' && password === 'password') {
      onLogin();
    } else {
      alert('Invalid credentials');
    }
  };

  return (
    <Container
      component="main"
      maxWidth="sm"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f4fdf4' // light green background for pharmacy feel
      }}
    >
      <Paper
        elevation={6}
        sx={{
          p: { xs: 3, sm: 5 },
          borderRadius: 3,
          width: '100%',
          maxWidth: 420,
          background: 'linear-gradient(135deg, #ffffff 0%, #e8f5e9 100%)'
        }}
      >
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          <Avatar
            sx={{
              m: 1,
              bgcolor: '#43a047', // green pharmacy color
              width: 56,
              height: 56
            }}
          >
            <LocalPharmacyIcon fontSize="large" />
          </Avatar>
          <Typography
            component="h1"
            variant="h5"
            fontWeight="bold"
            color="primary"
            sx={{ color: '#2e7d32' }}
          >
            Login
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', mt: 1, mb: 2 }}
            align="center"
          >
            Please enter your credentials to continue
          </Typography>
          <Box
            component="form"
            onSubmit={handleLogin}
            sx={{ mt: 1, width: '100%' }}
          >
            <TextField
              margin="normal"
              required
              fullWidth
              label="Username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={{ bgcolor: 'white', borderRadius: 1 }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              type="password"
              label="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ bgcolor: 'white', borderRadius: 1 }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                mb: 2,
                py: 1.2,
                borderRadius: 2,
                fontWeight: 'bold',
                backgroundColor: '#43a047',
                '&:hover': { backgroundColor: '#2e7d32' }
              }}
            >
              Sign In
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default LoginPage;
