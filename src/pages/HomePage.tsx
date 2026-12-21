import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  IconButton,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { Link as RouterLink } from 'react-router-dom';
import type { RandomizerList } from '../data/lists';
import RandomizerListIcon from '../components/RandomizerListIcon';
import ListEditorDialog from '../components/ListEditorDialog';
import DeleteListDialog from '../components/DeleteListDialog';
import type { UserListDraft } from '../state/userLists';

type Props = {
  lists: RandomizerList[];
  bundledListIds: string[];
  hiddenListCount: number;
  onSaveList: (list: UserListDraft) => string | null;
  onDeleteList: (listId: string) => string | null;
  onRestoreHiddenLists: () => string | null;
};

export default function HomePage({
  lists,
  bundledListIds,
  hiddenListCount,
  onSaveList,
  onDeleteList,
  onRestoreHiddenLists,
}: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RandomizerList | null>(null);
  const [managementError, setManagementError] = useState<string | null>(null);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h4">Choose a randomizer</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreateOpen(true)}
        >
          Add list
        </Button>
      </Box>
      {hiddenListCount > 0 && (
        <Box sx={{ mb: 2 }}>
          <Button
            size="small"
            onClick={() => {
              const error = onRestoreHiddenLists();
              setManagementError(error);
            }}
          >
            Restore removed bundled lists
          </Button>
        </Box>
      )}
      {managementError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setManagementError(null)}>
          {managementError}
        </Alert>
      )}
      <Grid container spacing={3}>
        {lists.map((list) => (
          <Grid key={list.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card variant="outlined" sx={{ position: 'relative' }}>
              <CardActionArea component={RouterLink} to={`/list/${list.id}`}>
                <CardContent
                  sx={{
                    minHeight: 128,
                    display: 'flex',
                    alignItems: 'center',
                    pr: 7,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      flexShrink: 0,
                      mr: 2,
                      borderRadius: 2,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'rgba(139, 188, 255, 0.12)',
                      color: 'primary.light',
                    }}
                  >
                    <RandomizerListIcon listId={list.id} />
                  </Box>
                  <Typography variant="h5">{list.label}</Typography>
                </CardContent>
              </CardActionArea>
              <IconButton
                aria-label={`Remove ${list.label}`}
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                  setDeleteTarget(list);
                }}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  zIndex: 1,
                  color: 'text.secondary',
                  bgcolor: 'background.paper',
                  '&:hover': { color: 'error.light', bgcolor: 'rgba(255, 90, 90, 0.12)' },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Card>
          </Grid>
        ))}
      </Grid>
      <ListEditorDialog
        open={createOpen}
        list={null}
        onClose={() => setCreateOpen(false)}
        onSave={onSaveList}
      />
      <DeleteListDialog
        open={deleteTarget !== null}
        list={deleteTarget}
        isBundledList={deleteTarget !== null && bundledListIds.includes(deleteTarget.id)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={onDeleteList}
      />
    </>
  );
}
