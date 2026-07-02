import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createServer } from "http";
import { errorMiddleware } from "./src/middleware/errorMiddleware";
import router from "./src/router";
import "./src/workers/emailWorker";

dotenv.config();

const app = express();
const server = createServer(app);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(router);
app.use(errorMiddleware);

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
