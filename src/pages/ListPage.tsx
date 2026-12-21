import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import CloseIcon from '@mui/icons-material/Close';
import { useParams } from 'react-router-dom';
import type { RandomizerList } from '../data/lists';
import type { RandomizerState } from '../state/cookies';
import { chooseItem, createDefaultState, getNextChoices } from '../randomizer';

type Props = {
  lists: RandomizerList[];
  state: RandomizerState;
  updateState: (state: RandomizerState) => void;
};

export default function ListPage({ lists, state, updateState }: Props) {
  const { listId } = useParams();
  const list = lists.find((item) => item.id === listId);
  const [historyOpen, setHistoryOpen] = useState(false);
  const listState = useMemo(
    () => list ? state[list.id] ?? createDefaultState(list) : null,
    [list, state],
  );

  if (!list || !listState) {
    return <Alert severity="error">That randomizer was not found.</Alert>;
  }

  const nextChoices = getNextChoices(list, listState);

  const runRandomizer = () => {
    const result = chooseItem(list, listState);
    updateState({ ...state, [list.id]: result.nextState });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>{list.label}</Typography>
      <Button variant="contained" size="large" onClick={runRandomizer}>
        Let's go gambling!
      </Button>
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>Next 3 probable choices</Typography>
              <Divider sx={{ mb: 1 }} />
              <List>
                {nextChoices.map((choice, index) => (
                  <ListItem
                    key={choice.item}
                    secondaryAction={choice.guaranteed ? (
                      <Chip label="Guaranteed" color="success" size="small" />
                    ) : undefined}
                    sx={{
                      borderRadius: 2,
                      ...(choice.guaranteed && {
                        bgcolor: 'success.dark',
                        border: 1,
                        borderColor: 'success.main',
                        my: 0.5,
                      }),
                    }}
                  >
                    <ListItemText
                      primary={`${index + 1}. ${choice.item}`}
                      secondary={`Count: ${choice.count} · ${choice.chance.toFixed(1)}% chance`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'grid', gap: 3 }}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>Last chosen</Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="h4" aria-live="polite">
                  {listState.history[0] ?? 'No choices yet'}
                </Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<HistoryIcon />}
                  onClick={() => setHistoryOpen(true)}
                >
                  Recent history &amp; weights
                </Button>
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
      <Dialog
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Recent history &amp; item weights</DialogTitle>
        <IconButton
          aria-label="Close history"
          onClick={() => setHistoryOpen(false)}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" gutterBottom>Last 25 picks</Typography>
              <Divider sx={{ mb: 1 }} />
              {listState.history.length === 0 ? (
                <Typography color="text.secondary">No choices yet</Typography>
              ) : (
                <List dense sx={{ maxHeight: 420, overflowY: 'auto' }}>
                  {listState.history.map((item, index) => (
                    <ListItem key={`${item}-${index}`}>
                      <ListItemText
                        primary={`${index + 1}. ${item}`}
                        secondary={index === 0 ? 'Most recent' : undefined}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" gutterBottom>Current weights</Typography>
              <Divider sx={{ mb: 1 }} />
              <List dense sx={{ maxHeight: 420, overflowY: 'auto' }}>
                {list.items.map((item) => (
                  <ListItem
                    key={item}
                    secondaryAction={
                      <Chip
                        size="small"
                        label={listState.counts[item] ?? 1}
                        aria-label={`Weight ${listState.counts[item] ?? 1}`}
                      />
                    }
                  >
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoryOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
