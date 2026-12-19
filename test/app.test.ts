import request, { Response } from "supertest";
import app from "../src/app";
// Mock Firebase authentication for testing
jest.mock("../config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn()
    },
    db: {
        collection: jest.fn(() => ({}))
    }
}));

describe("GET /api/v1/health", () => {
    it("should return server health status", async () => {
        // create GET request to health endpoint
        const response: Response = await request(app).get("/api/v1/health");

        // assert response status OK and health object to have specified properties
        expect(response.status).toBe(200);
        expect(response.body.status).toBe("OK");
        expect(response.body).toHaveProperty("uptime");
        expect(response.body).toHaveProperty("timestamp");
        expect(response.body).toHaveProperty("version");
    });
});
