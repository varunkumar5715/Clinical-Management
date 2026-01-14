import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isLoginPage = location.pathname === '/';

  const handleSignOut = () => {
    localStorage.removeItem('authToken');
    navigate('/');
  };

  const handleHome = () => {
    navigate('/register');
  };

  const buttonStyle = {
    color: '#fff',
    fontWeight: 'bold',
    textTransform: 'none',
    borderRadius: '20px',
    px: 3,
    mx: 0.5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.2)',
    },
  };

  return (
    <AppBar
      position="static"
      sx={{
        background: 'linear-gradient(to right, #1565c0, #1e88e5)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        py: 1,
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        {/* Centered Title */}
        <Typography
          variant="h6"
          sx={{
            flexGrow: 1,
            textAlign: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: {
              xs: '0.9rem',
              sm: '1.1rem',
              md: '1.25rem',
            },
          }}
        >
          JSS INSTITUTE OF SPEECH AND HEARING, MYSORE – 570004
        </Typography>

        {/* Right Side Buttons */}
        {!isLoginPage && (
          <Box sx={{ display: 'flex' }}>
            <Button onClick={handleHome} sx={buttonStyle}>
              Home
            </Button>
            <Button onClick={handleSignOut} sx={buttonStyle}>
              Sign Out
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
