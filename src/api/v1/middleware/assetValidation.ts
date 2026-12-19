import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

// Validate fields when creating an asset
const createAssetSchema = Joi.object({
    assetId: Joi.string().required(),
    branchId: Joi.string().required(),
    equipmentType: Joi.string().required(),
    description: Joi.string().required(),
    purchaseDate: Joi.string().isoDate().required(),
    status: Joi.string().valid(
        "In Service",
        "Maintenance",
        "Retired"
    ).required()
});

// Validate fields when updating an asset
const updateAssetSchema = Joi.object({
    status: Joi.string().valid(
        "In Service",
        "Maintenance",
        "Retired"
    ).required()
});

/**
 * Validates new asset data
 */
export const validateCreateAsset = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { error } = createAssetSchema.validate(req.body);

    if (error) {
        next(new ServiceError(
            error.details[0].message,
            "VALIDATION_ERROR",
            HTTP_STATUS.BAD_REQUEST
        ));
        return;
    }

    next();
};

/**
 * Validates asset update data
 */
export const validateUpdateAsset = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { error } = updateAssetSchema.validate(req.body);

    if (error) {
        next(new ServiceError(
            error.details[0].message,
            "VALIDATION_ERROR",
            HTTP_STATUS.BAD_REQUEST
        ));
        return;
    }

    next();
};
