import { config } from "dotenv";
config({ path: new URL("../../.env", import.meta.url).pathname });

import express from "express";
import cors from "cors";
import authRoutes from "./src/routes/auth.Routes";
import userRoutes from "./src/routes/user.Routes";
import projectRoutes from "./src/routes/project.Routes";
import paymentRoutes from "./src/routes/payment.Routes";
import swaggerRoutes from "./src/routes/swagger.Route";
import collectionRoutes from "./src/routes/collection.Routes";

import { connectDB } from "./src/db/connection";
// create the application rather than a router so we can listen
const app = express();
const databaseConnection = connectDB();

const apiBase = "/api/v1";

app.use(express.json());
app.use(cors({ origin: true, credentials: true }));

// serve swagger UI at /api/v1/docs
app.use(`${apiBase}/docs`, swaggerRoutes);
// Mount routes
app.use(`${apiBase}/auth`, authRoutes);
app.use(`${apiBase}/users`, userRoutes);
app.use(`${apiBase}/projects`, projectRoutes);
app.use(`${apiBase}/payments`, paymentRoutes);
app.use(`${apiBase}/collections`, collectionRoutes);

// Start the server only if this file is run directly (not imported)
if (require.main === module) {
  const port = process.env.AUTH_PORT || 3001;
  databaseConnection.then(() => {
    app.listen(port, () => {
      console.log(` running on port ${port}`);
    });
  });
}

export default app;
