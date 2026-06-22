import { Router } from "express";
import { aiTripController } from "../controllers/aiTrip.controller";
import { tripController } from "../controllers/trip.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validateRequest } from "../middleware/validate.middleware";
import {
  generatePackingListSchema,
  generateTripPlanSchema,
  regenerateDaySchema
} from "../validators/aiTrip.validator";
import {
  createTripSchema,
  deleteTripSchema,
  getTripByIdSchema,
  listTripsSchema,
  updateTripSchema
} from "../validators/trip.validator";

const router = Router();

router.use(authenticate);

router.post("/generate", validateRequest(generateTripPlanSchema), aiTripController.generate);
router.post(
  "/generate/day",
  validateRequest(regenerateDaySchema),
  aiTripController.regenerateDay
);
router.post(
  "/generate/packing-list",
  validateRequest(generatePackingListSchema),
  aiTripController.generatePackingList
);
router.post("/", validateRequest(createTripSchema), tripController.create);
router.get("/", validateRequest(listTripsSchema), tripController.list);
router.get("/:id", validateRequest(getTripByIdSchema), tripController.getById);
router.put("/:id", validateRequest(updateTripSchema), tripController.update);
router.delete("/:id", validateRequest(deleteTripSchema), tripController.delete);

export default router;
