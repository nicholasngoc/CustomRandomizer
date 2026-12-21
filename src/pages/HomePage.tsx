import { Card, CardActionArea, CardContent, Grid, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { RandomizerList } from '../data/lists';

export default function HomePage({ lists }: { lists: RandomizerList[] }) {
  return (
    <>
      <Typography variant="h4" gutterBottom>Choose a randomizer</Typography>
      <Grid container spacing={3}>
        {lists.map((list) => (
          <Grid key={list.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card variant="outlined">
              <CardActionArea component={RouterLink} to={`/list/${list.id}`}>
                <CardContent sx={{ minHeight: 128 }}>
                  <Typography variant="h5">{list.label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {list.items.length} choices
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
  );
}
