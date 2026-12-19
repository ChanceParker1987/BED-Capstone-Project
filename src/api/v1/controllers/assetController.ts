import { Request, Response, NextFunction } from "express";
import * as assetService from "../services/assetService";
import { Asset } from "../models/assetModel";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import { successResponse } from "../models/responseModel";

/**
 * Retrieves all assets
 */
export const getAllAssets = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const assets: Asset[] = await assetService.getAllAssets();

        res.status(HTTP_STATUS.OK).json({
            message: "Assets retrieved",
            count: assets.length,
            data: assets
        });
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Retrieves an asset by ID
 */
export const getAssetById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const asset: Asset = await assetService.getAssetById(id);

        res.status(HTTP_STATUS.OK).json({
            message: "Asset retrieved",
            data: asset
        });
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Creates a new asset
 */
export const createAsset = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            assetId,
            branchId,
            equipmentType,
            description,
            purchaseDate,
            status
        } = req.body;

        const asset: Asset = await assetService.createAsset({
            assetId,
            branchId,
            equipmentType,
            description,
            purchaseDate,
            status
        });

        res.status(HTTP_STATUS.CREATED).json({
            message: "Asset created",
            data: asset
        });
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Updates an asset's status
 */
export const updateAsset = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const { status } = req.body;

        const asset: Asset = await assetService.updateAsset(id, status);

        res.status(HTTP_STATUS.OK).json({
            message: "Asset updated",
            data: asset
        });
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Deletes an asset
 */
export const deleteAsset = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;

        await assetService.deleteAsset(id);

        res.status(HTTP_STATUS.OK).json(
            successResponse({}, "Asset deleted")
        );
    } catch (error: unknown) {
        next(error);
    }
};
