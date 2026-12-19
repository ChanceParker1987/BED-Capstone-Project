
import request, { Response } from "supertest";
import app from "../src/app";
import { auth } from "../config/firebaseConfig";
import * as assetService from "../src/api/v1/services/assetService";

// Mock Firebase authentication
jest.mock("../config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn()
    },
    db: {
        collection: jest.fn(() => ({}))
    }
}));

// Mock the asset service to avoid changing Firestore
jest.mock("../src/api/v1/services/assetService", () => ({
    getAllAssets: jest.fn(),
    getAssetById: jest.fn(),
    createAsset: jest.fn(),
    updateAsset: jest.fn(),
    deleteAsset: jest.fn()
}));

describe("GET /api/v1/assets", () => {
    it("should return all assets", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-admin",
            role: "admin"
        });

        (assetService.getAllAssets as jest.Mock).mockResolvedValue([
            {
                assetId: "AST001",
                branchId: "BR001",
                equipmentType: "Laptop",
                description: "Dell Latitude laptop",
                purchaseDate: "2026-01-15",
                status: "In Service",
                updatedAt: "2026-12-18T12:00:00.000Z"
            }
        ]);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/assets")
            .set("Authorization", "Bearer test-admin-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.count).toBe(1);
        expect(response.body.data[0].assetId).toBe("AST001");
    });
});

describe("POST /api/v1/assets", () => {
    it("should create a new asset", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-admin",
            role: "admin"
        });

        const newAsset = {
            assetId: "AST002",
            branchId: "BR001",
            equipmentType: "Laptop",
            description: "Test laptop",
            purchaseDate: "2026-01-15",
            status: "In Service"
        };

        (assetService.createAsset as jest.Mock).mockResolvedValue({
            ...newAsset,
            updatedAt: "2026-12-18T12:00:00.000Z"
        });

        // Act
        const response: Response = await request(app)
            .post("/api/v1/assets")
            .set("Authorization", "Bearer test-admin-token")
            .send(newAsset);

        // Assert
        expect(response.status).toBe(201);
        expect(response.body.message).toBe("Asset created");
        expect(response.body.data.assetId).toBe("AST002");
        expect(assetService.createAsset).toHaveBeenCalled();
    });
});

describe("PUT /api/v1/assets/:id", () => {
    it("should update an existing asset", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-admin",
            role: "admin"
        });

        const updatedAsset = {
            assetId: "AST002",
            branchId: "BR001",
            equipmentType: "Laptop",
            description: "Test laptop",
            purchaseDate: "2026-01-15",
            status: "Maintenance",
            updatedAt: "2026-12-18T12:00:00.000Z"
        };

        (assetService.updateAsset as jest.Mock).mockResolvedValue(
            updatedAsset
        );

        // Act
        const response: Response = await request(app)
            .put("/api/v1/assets/AST002")
            .set("Authorization", "Bearer test-admin-token")
            .send({ status: "Maintenance" });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Asset updated");
        expect(response.body.data.assetId).toBe("AST002");
        expect(response.body.data.status).toBe("Maintenance");
    });
});

describe("DELETE /api/v1/assets/:id", () => {
    it("should delete an existing asset", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-admin",
            role: "admin"
        });

        (assetService.deleteAsset as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const response: Response = await request(app)
            .delete("/api/v1/assets/AST002")
            .set("Authorization", "Bearer test-admin-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.message).toBe("Asset deleted");
        expect(assetService.deleteAsset).toHaveBeenCalledWith("AST002");
    });
});
