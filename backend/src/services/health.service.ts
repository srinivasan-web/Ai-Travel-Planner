import { config, healthCheck } from "../config";

export class HealthService {
  async getStatus() {
    const database = await healthCheck();

    return {
      status: database.status === "up" ? "ok" : "degraded",
      environment: config.app.nodeEnv,
      apiVersion: config.app.apiVersion,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database
    };
  }
}
