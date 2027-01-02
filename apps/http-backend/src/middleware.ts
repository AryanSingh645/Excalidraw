import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";
import { prisma } from "@repo/db/client";

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const authorization = req.headers.authorization;
    const bearerToken = authorization?.startsWith("Bearer ")
        ? authorization.slice("Bearer ".length)
        : undefined;
    const token = bearerToken || req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Authentication required",
            success: false,
        });
    }

    let userId: string;
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (typeof decoded === "string" || typeof decoded.userId !== "string") {
            return res.status(401).json({
                message: "Invalid authentication token",
                success: false,
            });
        }
        userId = decoded.userId;
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                message: "Invalid or expired authentication token",
                success: false,
            });
        }
        res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
        return;
    }

    try {
        const existingUser = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!existingUser) {
            return res.status(401).json({
                message: "Invalid user",
                success: false,
            });
        }

        req.userId = userId;
        return next();
    } catch {
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
