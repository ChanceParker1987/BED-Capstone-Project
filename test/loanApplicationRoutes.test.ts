
import request, { Response } from "supertest";
import app from "../src/app";
import { auth } from "../config/firebaseConfig";

// Mock Firebase authentication for testing
jest.mock("../config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn()
    }
}));

describe("Loan Application Routes", () => {

    describe("GET /api/v1/loans", () => {
        it("should return all loan applications", async () => {
            // Arrange - Mock an authenticated loan officer
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-officer",
            role: "officer"
        });

        // Act
        const response: Response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", "Bearer test-officer-token");

            // Assert
            expect(response.status).toBe(200);
            expect(response.body.message).toBe("Loan applications retrieved");
            expect(response.body.count).toBe(4);
            expect(response.body.data).toHaveLength(4);
        });
    });

    describe("GET /api/v1/loans/:id", () => {
        it("should return a loan application by ID", async () => {
            // Arrange
            const loanId: number = 1;
            // Mock an authenticated loan officer
            (auth.verifyIdToken as jest.Mock).mockResolvedValue({
                uid: "test-officer",
                role: "officer"
            });

           // Act
            const response: Response = await request(app)
                .get(`/api/v1/loans/${loanId}`)
                .set("Authorization", "Bearer test-officer-token");

            // Assert
            expect(response.status).toBe(200);
            expect(response.body.data.id).toBe(1);
            expect(response.body.data.applicant).toBe("John Smith");
        });

        it("should return 404 if the loan does not exist", async () => {
            // Arrange
            const loanId: number = 999;
            // Mock an authenticated loan officer
            (auth.verifyIdToken as jest.Mock).mockResolvedValue({
                uid: "test-officer",
                role: "officer"
            });

            // Act
            const response: Response = await request(app)
                .get(`/api/v1/loans/${loanId}`)
                .set("Authorization", "Bearer test-officer-token");

            // Assert
            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.error.code).toBe("LOAN_NOT_FOUND");
        });
    });
});

describe("POST /api/v1/loans", () => {
    it("should create a new loan application", async () => {
        // Arrange
        const newLoan = {
            applicant: "Test Applicant",
            amount: 75000
        };
        // Mock an authenticated loan manager
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-manager",
            role: "manager"
        });

        // Act
        const response: Response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", "Bearer test-manager-token")
            .send(newLoan);

        // Assert
        expect(response.status).toBe(201);
        expect(response.body.message).toBe("Loan application created");
        expect(response.body.data.applicant).toBe("Test Applicant");
        expect(response.body.data.amount).toBe(75000);
        expect(response.body.data.status).toBe("pending");
        expect(response.body.data).toHaveProperty("id");
        expect(response.body.data).toHaveProperty("createdAt");
    });
});

describe("PUT /api/v1/loans/:id", () => {
    it("should update an existing loan application", async () => {
        // Arrange
        const loanId: number = 1;
        const updatedLoan = {
            amount: 60000,
            status: "under_review"
        };
        // Mock an authenticated loan manager
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-manager",
            role: "manager"
        });

        // Act
        const response: Response = await request(app)
            .put(`/api/v1/loans/${loanId}`)
            .set("Authorization", "Bearer test-manager-token")
            .send(updatedLoan);

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Loan application updated");
        expect(response.body.data.id).toBe(1);
        expect(response.body.data.amount).toBe(60000);
        expect(response.body.data.status).toBe("under_review");
    });
});

describe("DELETE /api/v1/loans/:id", () => {
    it("should delete an existing loan application", async () => {
        // Arrange
        const loanId: number = 2;
        // Mock an authenticated administrator
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-admin",
            role: "admin"
        });

        // Act
        const response: Response = await request(app)
            .delete(`/api/v1/loans/${loanId}`)
            .set("Authorization", "Bearer test-admin-token");

        // Assert
        expect(response.status).toBe(200);

        // Verify the loan application was deleted
        const getResponse: Response = await request(app)
            .get(`/api/v1/loans/${loanId}`)
            .set("Authorization", "Bearer test-admin-token");

        expect(getResponse.status).toBe(404);
        expect(getResponse.body.error.code).toBe("LOAN_NOT_FOUND");

    });
});

describe("Authentication and Authorization", () => {
    it("should return 401 when no token is provided", async () => {
        // Arrange - No authentication token provided

        // Act
        const response: Response = await request(app)
            .get("/api/v1/loans");

        // Assert
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("TOKEN_NOT_FOUND");
    });

    it("should return 401 when an invalid token is provided", async () => {
        // Arrange - Mock Firebase rejecting an invalid token
        (auth.verifyIdToken as jest.Mock).mockRejectedValue(
            new Error("Invalid token")
        );

        // Act
        const response: Response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", "Bearer invalid.token.here");

        // Assert
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("TOKEN_INVALID");
        expect(response.body.error.message).toBe("Unauthorized: Invalid token");
    });

    it("should return 403 when an officer tries to create a loan", async () => {
        // Arrange - Mock an authenticated loan officer
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-officer",
            role: "officer"
        });

        const newLoan = {
            applicant: "Test Applicant",
            amount: 75000
        };

        // Act
        const response: Response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", "Bearer test-officer-token")
            .send(newLoan);

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should return 403 when a manager tries to delete a loan", async () => {
        // Arrange - Mock an authenticated loan manager
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-manager",
            role: "manager"
        });

        const loanId: number = 2;

        // Act
        const response: Response = await request(app)
            .delete(`/api/v1/loans/${loanId}`)
            .set("Authorization", "Bearer test-manager-token");

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });
});

