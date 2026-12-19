import { Request, Response, NextFunction } from "express";
import isAuthorized from "../src/api/v1/middleware/authorize";

describe("Authorization Middleware", () => {
    it("should allow a user with the required role", () => {
        // Arrange
        const req = { params: {} } as Request;
        const res = {
            locals: { uid: "test-admin", role: "admin" }
        } as unknown as Response;
        const next: NextFunction = jest.fn();

        // Act
        isAuthorized({ hasRole: ["admin"] })(req, res, next);

        // Assert
        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith();
    });

    it("should reject a user without the required role", () => {
        // Arrange
        const req = { params: {} } as Request;
        const res = {
            locals: { uid: "test-officer", role: "officer" }
        } as unknown as Response;
        const next: NextFunction = jest.fn();

        // Act
        isAuthorized({ hasRole: ["admin"] })(req, res, next);

        // Assert
        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                code: "INSUFFICIENT_ROLE",
                statusCode: 403
            })
        );
    });
});
