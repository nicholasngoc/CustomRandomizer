import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Alert,
  AppBar,
  Box,
  Breadcrumbs,
  Drawer,
  IconButton,
  Link as MuiLink,
  List,
  ListItemButton,
  ListItemText,
  ThemeProvider,
  Tooltip,
  Toolbar,
  Typography,
  createTheme,
  CssBaseline,
} from '@mui/material';
import {
  Casino,
  Close,
  Menu,
} from '@mui/icons-material';
import {
  Navigate,
  Route,
  Routes,
  Link as RouterLink,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { lists } from './data/lists';
import {
  deleteRandomizerState,
  readRandomizerState,
  writeRandomizerState,
  type RandomizerState,
} from './state/cookies';
import {
  createUserListId,
  loadUserLists,
  mergeUserLists,
  saveUserLists,
  type UserListDraft,
} from './state/userLists';
import { createDefaultState, reconcileListState } from './randomizer';
import HomePage from './pages/HomePage';
import ListPage from './pages/ListPage';

const headerHeight = 64;
const breadcrumbHeight = 40;
const navigationTop = headerHeight + breadcrumbHeight;

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#8bbcff',
      light: '#b7d5ff',
      dark: '#477ebd',
      contrastText: '#0b1524',
    },
    secondary: { main: '#8ad4eb' },
    background: {
      default: '#0d1726',
      paper: '#15263c',
    },
    text: {
      primary: '#e6effc',
      secondary: '#a9bdd4',
    },
    divider: 'rgba(144, 190, 245, 0.16)',
    success: {
      main: '#65c58b',
      light: '#8ee0ad',
      dark: '#204735',
    },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});

function App() {
  const [state, setState] = useState<RandomizerState>(() => readRandomizerState());
  const [userListStore, setUserListStore] = useState(loadUserLists);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const allLists = useMemo(
    () => mergeUserLists(lists, userListStore.lists, userListStore.hiddenListIds),
    [userListStore.hiddenListIds, userListStore.lists],
  );

  const updateState = (nextState: RandomizerState) => {
    setState(nextState);
    writeRandomizerState(nextState);
  };

  const selectedList = useMemo(() => {
    return allLists.find((list) => `/list/${list.id}` === location.pathname);
  }, [allLists, location.pathname]);
  const title = selectedList?.label ?? 'Home';
  const closeNavigation = () => setNavigationOpen(false);

  const saveUserList = (draft: UserListDraft): string | null => {
    const id = draft.id ?? createUserListId();
    if (!draft.id && allLists.some((list) => list.id === id)) {
      return 'Could not create a unique ID for this list. Please try again.';
    }

    const savedList = {
      id,
      label: draft.label.trim(),
      items: draft.items.map((item) => item.trim()).filter(Boolean),
    };
    const currentList = allLists.find((list) => list.id === id);
    const nextUserLists = [
      ...userListStore.lists.filter((list) => list.id !== id),
      savedList,
    ];

    try {
      saveUserLists(nextUserLists, userListStore.hiddenListIds);
    } catch (error) {
      console.error('Unable to save randomizer list.', error);
      return 'This list could not be saved in this browser. Check that browser storage is available and try again.';
    }

    setUserListStore({
      lists: nextUserLists,
      hiddenListIds: userListStore.hiddenListIds,
      error: null,
    });
    if (currentList) {
      const currentListState = state[id] ?? createDefaultState(currentList);
      const nextState = {
        ...state,
        [id]: reconcileListState(savedList, currentListState),
      };
      setState(nextState);
      writeRandomizerState(nextState);
    }
    if (!draft.id) navigate(`/list/${id}`);
    return null;
  };

  const deleteUserList = (listId: string): string | null => {
    const listToDelete = allLists.find((list) => list.id === listId);
    if (!listToDelete) return 'This list is no longer available.';

    const isBundledList = lists.some((list) => list.id === listId);
    const nextHiddenListIds = isBundledList
      ? [...new Set([...userListStore.hiddenListIds, listId])]
      : userListStore.hiddenListIds;

    const nextUserLists = userListStore.lists.filter((list) => list.id !== listId);
    try {
      saveUserLists(nextUserLists, nextHiddenListIds);
    } catch (error) {
      console.error('Unable to delete randomizer list.', error);
      return 'This list could not be removed from this browser. Check that browser storage is available and try again.';
    }

    setUserListStore({
      lists: nextUserLists,
      hiddenListIds: nextHiddenListIds,
      error: null,
    });
    const nextState = { ...state };
    delete nextState[listId];
    setState(nextState);
    deleteRandomizerState(listId);
    navigate('/');
    return null;
  };

  const resetUserList = (listId: string): string | null => {
    const originalList = lists.find((list) => list.id === listId);
    if (!originalList || !userListStore.lists.some((list) => list.id === listId)) {
      return 'The original bundled list could not be restored.';
    }

    const nextUserLists = userListStore.lists.filter((list) => list.id !== listId);
    try {
      saveUserLists(nextUserLists, userListStore.hiddenListIds);
    } catch (error) {
      console.error('Unable to restore original randomizer list.', error);
      return 'The original list could not be restored in this browser. Check that browser storage is available and try again.';
    }

    setUserListStore({
      lists: nextUserLists,
      hiddenListIds: userListStore.hiddenListIds,
      error: null,
    });
    const currentList = allLists.find((list) => list.id === listId) ?? originalList;
    const currentListState = state[listId] ?? createDefaultState(currentList);
    const nextState = {
      ...state,
      [listId]: reconcileListState(originalList, currentListState),
    };
    setState(nextState);
    writeRandomizerState(nextState);
    return null;
  };

  const restoreHiddenLists = (): string | null => {
    try {
      saveUserLists(userListStore.lists, []);
    } catch (error) {
      console.error('Unable to restore removed bundled lists.', error);
      return 'Removed bundled lists could not be restored in this browser.';
    }

    setUserListStore({
      lists: userListStore.lists,
      hiddenListIds: [],
      error: null,
    });
    return null;
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: '100%',
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
          boxShadow: '0 8px 24px rgba(3, 10, 20, 0.18)',
          zIndex: (currentTheme) => currentTheme.zIndex.drawer + 1,
        }}
      >
        <Toolbar
          sx={{
            gap: 2,
            px: { xs: 2, sm: 3 },
            minHeight: `${headerHeight}px !important`,
          }}
        >
          <Tooltip title={navigationOpen ? 'Close navigation' : 'Open navigation'}>
            <IconButton
              aria-label={navigationOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setNavigationOpen((open) => !open)}
              sx={{
                width: 38,
                height: 38,
                p: 0,
                color: 'primary.light',
                bgcolor: 'rgba(139, 188, 255, 0.1)',
                border: '1px solid rgba(139, 188, 255, 0.2)',
                borderRadius: 2,
                '&:hover': { bgcolor: 'rgba(139, 188, 255, 0.18)' },
              }}
            >
              <Menu />
            </IconButton>
          </Tooltip>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 38,
                height: 38,
                flexShrink: 0,
                color: 'primary.light',
                bgcolor: 'rgba(139, 188, 255, 0.14)',
                borderRadius: 2,
              }}
            >
              <Casino />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                noWrap
                sx={{ fontWeight: 700, lineHeight: 1.2 }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  Custom Randomizer
                </Box>
                <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                  Randomizer
                </Box>
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: 'none', sm: 'block' } }}
              >
                Pick what&apos;s next
              </Typography>
            </Box>
          </Box>
        </Toolbar>
        <Box
          sx={{
            height: breadcrumbHeight,
            px: 3,
            display: 'flex',
            alignItems: 'center',
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Breadcrumbs
            aria-label="breadcrumb"
            maxItems={2}
            sx={{
              minWidth: 0,
              '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' },
            }}
          >
            {selectedList && (
              <MuiLink
                component={RouterLink}
                to="/"
                underline="hover"
                color="text.secondary"
                onClick={closeNavigation}
              >
                Home
              </MuiLink>
            )}
            <Typography
              color="primary.light"
              variant="body2"
              noWrap
              sx={{ maxWidth: { xs: 180, sm: 320 } }}
            >
              {title}
            </Typography>
          </Breadcrumbs>
        </Box>
      </AppBar>
      <Drawer
        variant="temporary"
        anchor="left"
        open={navigationOpen}
        onClose={closeNavigation}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: 'min(300px, calc(100vw - 48px))', sm: 300 },
            boxSizing: 'border-box',
            top: `${navigationTop}px`,
            height: `calc(100% - ${navigationTop}px)`,
            bgcolor: 'background.paper',
            borderRightColor: 'divider',
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Choose a randomizer
          </Typography>
          <IconButton aria-label="Close navigation" onClick={closeNavigation} size="small">
            <Close />
          </IconButton>
        </Box>
        <List sx={{ p: 1 }}>
          <ListItemButton
            component={RouterLink}
            to="/"
            selected={location.pathname === '/'}
            onClick={closeNavigation}
            sx={{
              minHeight: 48,
              borderRadius: 2,
              mb: 0.5,
              '&.Mui-selected': {
                bgcolor: 'rgba(139, 188, 255, 0.14)',
                color: 'primary.light',
              },
              '&.Mui-selected:hover': {
                bgcolor: 'rgba(139, 188, 255, 0.2)',
              },
            }}
          >
            <ListItemText primary="Home" />
          </ListItemButton>
          {allLists.map((list) => (
            <ListItemButton
              key={list.id}
              component={RouterLink}
              to={`/list/${list.id}`}
              selected={location.pathname === `/list/${list.id}`}
              onClick={closeNavigation}
              sx={{
                minHeight: 48,
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: 'rgba(139, 188, 255, 0.14)',
                  color: 'primary.light',
                },
                '&.Mui-selected:hover': {
                  bgcolor: 'rgba(139, 188, 255, 0.2)',
                },
              }}
            >
              <ListItemText
                primary={list.label}
                sx={{
                  minWidth: 0,
                  '& .MuiListItemText-primary': {
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  },
                }}
              />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
      <Box
        component="main"
        sx={{
          mt: `${navigationTop}px`,
          p: 3,
          minHeight: `calc(100vh - ${navigationTop}px)`,
        }}
      >
        {userListStore.error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {userListStore.error}
          </Alert>
        )}
        <Routes>
          <Route
            path="/"
            element={(
              <HomePage
                lists={allLists}
                bundledListIds={lists.map((list) => list.id)}
                hiddenListCount={userListStore.hiddenListIds.length}
                onSaveList={saveUserList}
                onDeleteList={deleteUserList}
                onRestoreHiddenLists={restoreHiddenLists}
              />
            )}
          />
          <Route
            path="/list/:listId"
            element={(
              <ListPage
                lists={allLists}
                state={state}
                updateState={updateState}
                onSaveList={saveUserList}
                hasLocalOverride={selectedList !== undefined && lists.some(
                  (list) => list.id === selectedList.id,
                ) && userListStore.lists.some((list) => list.id === selectedList.id)}
                onDeleteList={deleteUserList}
                onResetList={resetUserList}
                isBundledList={selectedList !== undefined && lists.some(
                  (list) => list.id === selectedList.id,
                )}
              />
            )}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </ThemeProvider>
  );
}

const root = createRoot(document.getElementById('root')!);

root.render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

if (import.meta.hot) {
  import.meta.hot.dispose(() => root.unmount());
}
