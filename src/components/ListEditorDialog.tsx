import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import type { RandomizerList } from '../data/lists';
import type { UserListDraft } from '../state/userLists';

type Props = {
  open: boolean;
  list: RandomizerList | null;
  hasLocalOverride?: boolean;
  onClose: () => void;
  onSave: (list: UserListDraft) => string | null;
  onReset?: (listId: string) => string | null;
};

export default function ListEditorDialog({
  open,
  list,
  hasLocalOverride = false,
  onClose,
  onSave,
  onReset,
}: Props) {
  const [label, setLabel] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [newItem, setNewItem] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLabel(list?.label ?? '');
    setItems(list?.items ?? []);
    setNewItem('');
    setError(null);
  }, [open, list]);

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const item = newItem.trim();
    if (!item) return;

    if (items.some((existingItem) => existingItem.toLocaleLowerCase() === item.toLocaleLowerCase())) {
      setError('That option is already in this list.');
      return;
    }

    setItems([...items, item]);
    setNewItem('');
    setError(null);
  };

  const save = () => {
    const trimmedLabel = label.trim();
    if (!trimmedLabel) {
      setError('Enter a name for this list.');
      return;
    }
    if (items.length === 0) {
      setError('Add at least one option before saving.');
      return;
    }

    const saveError = onSave({
      ...(list ? { id: list.id } : {}),
      label: trimmedLabel,
      items,
    });
    if (saveError) {
      setError(saveError);
    } else {
      onClose();
    }
  };

  const resetList = () => {
    if (!list || !onReset) return;
    const resetError = onReset(list.id);
    if (resetError) {
      setError(resetError);
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{list ? `Modify ${list.label}` : 'Add a randomizer list'}</DialogTitle>
      <IconButton
        aria-label="Close list editor"
        onClick={onClose}
        sx={{ position: 'absolute', right: 8, top: 8 }}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField
          autoFocus
          fullWidth
          label="List name"
          value={label}
          onChange={(event) => {
            setLabel(event.target.value);
            setError(null);
          }}
          sx={{ mb: 2 }}
        />
        <Box
          component="form"
          onSubmit={addItem}
          sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
        >
          <TextField
            fullWidth
            label="New option"
            value={newItem}
            onChange={(event) => {
              setNewItem(event.target.value);
              setError(null);
            }}
          />
          <Button
            type="submit"
            variant="outlined"
            startIcon={<AddIcon />}
            disabled={!newItem.trim()}
            sx={{ minHeight: 56, flexShrink: 0 }}
          >
            Add
          </Button>
        </Box>
        {items.length > 0 ? (
          <List dense sx={{ mt: 1, maxHeight: 320, overflowY: 'auto' }}>
            {items.map((item, index) => (
              <ListItem
                key={`${item}-${index}`}
                secondaryAction={(
                  <IconButton
                    edge="end"
                    aria-label={`Delete ${item}`}
                    onClick={() => {
                      setItems(items.filter((_, itemIndex) => itemIndex !== index));
                      setError(null);
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              >
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
        ) : (
          <Alert severity="info" sx={{ mt: 2 }}>Add at least one option to this list.</Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        {hasLocalOverride && (
          <Button color="warning" onClick={resetList}>
            Restore original
          </Button>
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save}>Save list</Button>
      </DialogActions>
    </Dialog>
  );
}
