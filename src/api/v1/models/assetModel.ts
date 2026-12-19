/**
 * Represents an asset in the YMB Branch Asset Management System.
 */
export interface Asset {
    assetId: string;
    branchId: string;
    equipmentType: string;
    description: string;
    purchaseDate: string;
    status: "In Service" | "Maintenance" | "Retired";
    updatedAt: string;
}
