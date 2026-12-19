
import { Request, Response, NextFunction } from "express";
import authenticate from "../src/api/v1/middleware/authenticate";
import { auth } from "../config/firebaseConfig";

// Mock Firebase authentication for testing
jest.mock("../config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn()
    }
}));

describe("Authentication Middleware", () => {
    it("should reject a request without a token", async () => {
        // Arrange
        const req = {
            headers: {}
        } as Request;

        const res = {
            locals: {}
        } as Response;

        const next: NextFunction = jest.fn();

        // Act
        await authenticate(req, res, next);

        // Assert
        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                code: "TOKEN_NOT_FOUND",
                statusCode: 401
            })
        );
        expect(auth.verifyIdToken).not.toHaveBeenCalled();
    });

    it("should reject an invalid token", async () => {
        // Arrange
        const req = {
            headers: {
                authorization: "Bearer invalid-token"
            }
        } as Request;

        const res = {
            locals: {}
        } as Response;

        const next: NextFunction = jest.fn();

        // Mock Firebase rejecting the token
        (auth.verifyIdToken as jest.Mock).mockRejectedValue(
            new Error("Invalid token")
        );

        // Act
        await authenticate(req, res, next);

        // Assert
        expect(auth.verifyIdToken).toHaveBeenCalledWith("invalid-token");
        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                code: "TOKEN_INVALID",
                statusCode: 401
            })
        );
    });

    it("should authenticate a valid token", async () => {
        // Arrange
        const req = {
            headers: {
                authorization: "Bearer valid-token"
            }
        } as Request;

        const res = {
            locals: {}
        } as Response;

        const next: NextFunction = jest.fn();

        // Mock Firebase accepting the token
        (auth.verifyIdToken as jest.Mock).mockResolvedValue({
            uid: "test-admin",
            role: "admin"
        });

        // Act
        await authenticate(req, res, next);

        // Assert
        expect(auth.verifyIdToken).toHaveBeenCalledWith("valid-token");
        expect(res.locals.uid).toBe("test-admin");
        expect(res.locals.role).toBe("admin");
        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith();
    });
});
