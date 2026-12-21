import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AppBar,
  Box,
  Collapse,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ThemeProvider,
  Tooltip,
  Toolbar,
  Typography,
  createTheme,
  CssBaseline,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Coffee,
  Groups,
  HomeRounded,
  LocalDrink,
  MilitaryTech,
  Radar,
  Shield,
  SportsEsports,
} from '@mui/icons-material';
import { Navigate, Route, Routes, Link as RouterLink, useLocation } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { lists } from './data/lists';
import {
  readRandomizerState,
  readSiteState,
  writeRandomizerState,
  writeSiteState,
  type RandomizerState,
} from './state/cookies';
import HomePage from './pages/HomePage';
import ListPage from './pages/ListPage';

const expandedDrawerWidth = 240;
const collapsedDrawerWidth = 72;

const listIcons = {
  arcraiders: Radar,
  deadlock: SportsEsports,
  dow4: Shield,
  gsupps: LocalDrink,
  overwatch2: Groups,
  tea: Coffee,
  warhammer_battlesector: MilitaryTech,
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#90caf9' },
  },
  shape: { borderRadius: 12 },
});

function App() {
  const [state, setState] = useState<RandomizerState>(() => readRandomizerState());
  const [collapsed, setCollapsed] = useState(() => readSiteState().navRailCollapsed);
  const location = useLocation();
  const drawerWidth = collapsed ? collapsedDrawerWidth : expandedDrawerWidth;

  const toggleNavigation = () => {
    const nextCollapsed = !collapsed;
    setCollapsed(nextCollapsed);
    writeSiteState({ navRailCollapsed: nextCollapsed });
  };

  const updateState = (nextState: RandomizerState) => {
    setState(nextState);
    writeRandomizerState(nextState);
  };

  const title = useMemo(() => {
    const selected = lists.find((list) => `/list/${list.id}` === location.pathname);
    return selected?.label ?? 'Custom Randomizer';
  }, [location.pathname]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          ml: `${drawerWidth}px`,
          width: `calc(100% - ${drawerWidth}px)`,
          transition: (currentTheme) => currentTheme.transitions.create(['width', 'margin'], {
            easing: currentTheme.transitions.easing.sharp,
            duration: currentTheme.transitions.duration.standard,
          }),
        }}
      >
        <Toolbar>
          <Typography variant="h6" noWrap>{title}</Typography>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          whiteSpace: 'nowrap',
          transition: (currentTheme) => currentTheme.transitions.create('width', {
            easing: currentTheme.transitions.easing.sharp,
            duration: currentTheme.transitions.duration.standard,
          }),
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            overflowX: 'hidden',
            transition: (currentTheme) => currentTheme.transitions.create('width', {
              easing: currentTheme.transitions.easing.sharp,
              duration: currentTheme.transitions.duration.standard,
            }),
          },
        }}
      >
        <Toolbar sx={{ justifyContent: collapsed ? 'center' : 'flex-end', px: 1 }}>
          <Tooltip title={collapsed ? 'Expand navigation' : 'Collapse navigation'} placement="right">
            <IconButton
              aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
              onClick={toggleNavigation}
              size="small"
            >
              {collapsed ? <ChevronRight /> : <ChevronLeft />}
            </IconButton>
          </Tooltip>
        </Toolbar>
        <List>
          <Tooltip title={collapsed ? 'Home' : ''} placement="right">
            <ListItemButton
              component={RouterLink}
              to="/"
              selected={location.pathname === '/'}
              sx={{ minHeight: 48, justifyContent: collapsed ? 'center' : 'initial', px: 2.5 }}
            >
              <ListItemIcon sx={{ minWidth: collapsed ? 0 : 36, mr: collapsed ? 0 : 2 }}>
                <HomeRounded />
              </ListItemIcon>
              <Collapse in={!collapsed} orientation="horizontal" timeout="auto">
                <ListItemText primary="Home" />
              </Collapse>
            </ListItemButton>
          </Tooltip>
          {lists.map((list) => (
            <Tooltip key={list.id} title={collapsed ? list.label : ''} placement="right">
              <ListItemButton
                component={RouterLink}
                to={`/list/${list.id}`}
                selected={location.pathname === `/list/${list.id}`}
                sx={{ minHeight: 48, justifyContent: collapsed ? 'center' : 'initial', px: 2.5 }}
              >
                <ListItemIcon sx={{ minWidth: collapsed ? 0 : 36, mr: collapsed ? 0 : 2 }}>
                  {(() => {
                    const ListIcon = listIcons[list.id as keyof typeof listIcons] ?? SportsEsports;
                    return <ListIcon />;
                  })()}
                </ListItemIcon>
                <Collapse in={!collapsed} orientation="horizontal" timeout="auto">
                  <ListItemText primary={list.label} />
                </Collapse>
              </ListItemButton>
            </Tooltip>
          ))}
        </List>
      </Drawer>
      <Box
        component="main"
        sx={{
          ml: `${drawerWidth}px`,
          mt: '64px',
          p: 3,
          minHeight: 'calc(100vh - 64px)',
          transition: (currentTheme) => currentTheme.transitions.create('margin', {
            easing: currentTheme.transitions.easing.sharp,
            duration: currentTheme.transitions.duration.standard,
          }),
        }}
      >
        <Routes>
          <Route path="/" element={<HomePage lists={lists} />} />
          <Route
            path="/list/:listId"
            element={<ListPage lists={lists} state={state} updateState={updateState} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
