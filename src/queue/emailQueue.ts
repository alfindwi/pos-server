import { Queue } from "bullmq";
import { redisConnection } from "../libs/redis";

export const emailQueue = new Queue("email-queue", {
  // jangan pake as any ubah cara lain
  connection: redisConnection as any,
});

