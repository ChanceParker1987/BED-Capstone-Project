import { Asset } from "../models/assetModel";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import { db } from "../../../../config/firebaseConfig";

// Firestore assets collection
const assetsCollection = db.collection("assets");

/**
 * Retrieves all assets
 */
export const getAllAssets = async (): Promise<Asset[]> => {
    const snapshot = await assetsCollection.get();

    return snapshot.docs.map((doc) => doc.data() as Asset);
};

/**
 * Retrieves an asset by ID
 */
export const getAssetById = async (assetId: string): Promise<Asset> => {
    const doc = await assetsCollection.doc(assetId).get();

    if (!doc.exists) {
        throw new ServiceError(
            "Asset not found",
            "ASSET_NOT_FOUND",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return doc.data() as Asset;
};

/**
 * Creates a new asset
 */
export const createAsset = async (
    assetData: Omit<Asset, "updatedAt">
): Promise<Asset> => {
    const docRef = assetsCollection.doc(assetData.assetId);
    const existingAsset = await docRef.get();

    if (existingAsset.exists) {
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

    await docRef.set(newAsset);
    return newAsset;
};

/**
 * Updates an asset's status
 */
export const updateAsset = async (
    assetId: string,
    status: Asset["status"]
): Promise<Asset> => {
    const asset = await getAssetById(assetId);
    const updatedAt = new Date().toISOString();

    await assetsCollection.doc(assetId).update({
        status,
        updatedAt
    });

    return {
        ...asset,
        status,
        updatedAt
    };
};

/**
 * Deletes an asset
 */
export const deleteAsset = async (assetId: string): Promise<void> => {
    // Check that the asset exists before deleting
    await getAssetById(assetId);

    await assetsCollection.doc(assetId).delete();
};
