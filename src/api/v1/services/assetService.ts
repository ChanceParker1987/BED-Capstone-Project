import { Asset } from "../models/assetModel";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

// Temporary in-memory asset storage
const assets: Asset[] = [];

/**
 * Retrieves all assets
 */
export const getAllAssets = async (): Promise<Asset[]> => {
    return assets;
};

/**
 * Retrieves an asset by ID
 */
export const getAssetById = (assetId: string): Asset => {
    const asset = assets.find((asset) => asset.assetId === assetId);

    if (!asset) {
        throw new ServiceError(
            "Asset not found",
            "ASSET_NOT_FOUND",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return asset;
};

/**
 * Creates a new asset
 */
export const createAsset = async (
    assetData: Omit<Asset, "updatedAt">
): Promise<Asset> => {
    const existingAsset = assets.find(
        (asset) => asset.assetId === assetData.assetId
    );

    if (existingAsset) {
        throw new ServiceError(
            "Asset already exists",
            "ASSET_ALREADY_EXISTS",
            HTTP_STATUS.CONFLICT
        );
    }

    const newAsset: Asset = {
        ...assetData,
        updatedAt: new Date().toISOString()
    };

    assets.push(newAsset);
    return newAsset;
};

/**
 * Updates an asset's status
 */
export const updateAsset = async (
    assetId: string,
    status: Asset["status"]
): Promise<Asset> => {
    const asset = getAssetById(assetId);

    asset.status = status;
    asset.updatedAt = new Date().toISOString();

    return asset;
};

/**
 * Deletes an asset
 */
export const deleteAsset = async (assetId: string): Promise<void> => {
    const asset = getAssetById(assetId);
    const index = assets.indexOf(asset);

    assets.splice(index, 1);
};
