import { Box, Card, CardContent, Container, Typography } from "@mui/material";
import { APP_NAME } from "../constants/version";

export default function HomePage() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, sm: 10 } }}>
      <Card
        sx={{
          maxWidth: 640,
          mx: "auto",
          textAlign: "center",
          p: { xs: 2, sm: 4 },
        }}
      >
        <CardContent>
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              {APP_NAME}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Base application infrastructure initialized. Interactive Data
            Structures and Algorithms modules will be added in upcoming
            iterations.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}
