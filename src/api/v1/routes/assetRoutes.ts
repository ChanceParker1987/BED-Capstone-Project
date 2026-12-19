import { Router } from "express";
import * as assetController from "../controllers/assetController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import {
    validateCreateAsset,
    validateUpdateAsset
} from "../middleware/assetValidation";

const router = Router();

// "/api/v1/assets" prefixes all routes below

// All asset routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/assets
 * Retrieves all assets
 */
router.get(
    "/",
    isAuthorized({ hasRole: ["officer", "manager", "admin"] }),
    assetController.getAllAssets
);

/**
 * GET /api/v1/assets/:id
 * Retrieves an asset by ID
 */
router.get(
    "/:id",
    isAuthorized({ hasRole: ["officer", "manager", "admin"] }),
    assetController.getAssetById
);

/**
 * POST /api/v1/assets
 * Creates a new asset
 */
router.post(
    "/",
    isAuthorized({ hasRole: ["manager", "admin"] }),
    validateCreateAsset,
    assetController.createAsset
);

/**
 * PUT /api/v1/assets/:id
 * Updates an asset
 */
router.put(
    "/:id",
    isAuthorized({ hasRole: ["manager", "admin"] }),
    validateUpdateAsset,
    assetController.updateAsset
);

/**
 * DELETE /api/v1/assets/:id
 * Deletes an asset
 */
router.delete(
    "/:id",
    isAuthorized({ hasRole: ["admin"] }),
    assetController.deleteAsset
);

export default router;
