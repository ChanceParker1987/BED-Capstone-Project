import { Router } from "express";
import * as loanApplicationController from "../controllers/loanApplicationController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";

const router = Router();

// "/api/v1/loans" prefixes all below routes

// All loan application routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/loans
 * Retrieves all loan applications
 */
router.get(
    "/",
    isAuthorized({ hasRole: ["officer", "manager", "admin"] }),
    loanApplicationController.getAllLoanApplications
);

/**
 * GET /api/v1/loans/:id
 * Retrieves a loan application by ID
 */
router.get(
    "/:id",
    isAuthorized({ hasRole: ["officer", "manager", "admin"] }),
    loanApplicationController.getLoanApplicationById
);

/**
 * POST /api/v1/loans
 * Creates a new loan application
 */
router.post(
    "/",
    isAuthorized({ hasRole: ["manager", "admin"] }),
    loanApplicationController.createLoanApplication
);

/**
 * PUT /api/v1/loans/:id
 * Updates an existing loan application
 */
router.put(
    "/:id",
    isAuthorized({ hasRole: ["manager", "admin"] }),
    loanApplicationController.updateLoanApplication
);

/**
 * DELETE /api/v1/loans/:id
 * Deletes an existing loan application
 */
router.delete(
    "/:id",
    isAuthorized({ hasRole: ["admin"] }),
    loanApplicationController.deleteLoanApplication
);

export default router;
