import { Box, Card, CardActionArea, CardContent, Grid, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { RandomizerList } from '../data/lists';
import RandomizerListIcon from '../components/RandomizerListIcon';

export default function HomePage({ lists }: { lists: RandomizerList[] }) {
  return (
    <>
      <Typography variant="h4" gutterBottom>Choose a randomizer</Typography>
      <Grid container spacing={3}>
        {lists.map((list) => (
          <Grid key={list.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card variant="outlined">
              <CardActionArea component={RouterLink} to={`/list/${list.id}`}>
                <CardContent sx={{ minHeight: 128, display: 'flex', alignItems: 'center' }}>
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
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
  );
}
