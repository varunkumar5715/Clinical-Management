import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  Box,
  useMediaQuery,
  Slide,
  styled,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

// Slide transition from bottom
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// Draggable paper component
function PaperComponent(props) {
  return (
    <Box
      component="div"
      sx={{ cursor: 'move' }}
      {...props}
      draggable
n    />
  );
}

// Styled header with gradient and blur backdrop
const Header = styled(Box)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(2),
  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  color: theme.palette.common.white,
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
}));

const EnhancedPopup = ({ open, onClose, children, title = 'Details', size = 'lg' }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      fullScreen={fullScreen}
      maxWidth={size}
      TransitionComponent={Transition}
      PaperComponent={PaperComponent}
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: 24,
          backdropFilter: 'blur(8px)',
          m: fullScreen ? 0 : 2,
          overflow: 'hidden',
        },
      }}
      BackdropProps={{
        sx: {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(2px)',
        },
      }}
    >
      <Header>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ color: theme.palette.common.white }}
        >
          <CloseIcon />
        </IconButton>
      </Header>

      <DialogContent sx={{ p: 3, maxHeight: '70vh', overflowY: 'auto' }}>
        <Box>{children}</Box>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedPopup;
