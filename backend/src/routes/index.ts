import { Router } from "express";
import { config } from "../config";
import v1Routes from "./v1";

const router = Router();

router.use(`/api/${config.app.apiVersion}`, v1Routes);

export default router;
