import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import type { RandomizerList } from '../data/lists';

type Props = {
  open: boolean;
  list: RandomizerList | null;
  isBundledList: boolean;
  onClose: () => void;
  onConfirm: (listId: string) => string | null;
};

export default function DeleteListDialog({
  open,
  list,
  isBundledList,
  onClose,
  onConfirm,
}: Props) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) setError(null);
  }, [open, list]);

  const removeList = () => {
    if (!list) return;
    const removeError = onConfirm(list.id);
    if (removeError) {
      setError(removeError);
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Remove {list?.label}?</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {isBundledList
          ? 'This hides the bundled list and removes its saved randomizer history from this browser. You can restore removed bundled lists from Home.'
          : 'This removes the custom list and its saved randomizer history from this browser.'}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button color="error" variant="contained" onClick={removeList}>
          Remove list
        </Button>
      </DialogActions>
    </Dialog>
  );
}
