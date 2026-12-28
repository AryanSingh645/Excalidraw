import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";
import { prisma } from "@repo/db/client";

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const token = req.headers["authorization"] || req.cookies?.token || "";

        console.log("token", token);
        console.log("cookies", req.cookies);
        console.log("auth header", req.headers["authorization"]);

        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded) {
            req.userId = (decoded as JwtPayload)?.userId;
            const existingUser = await prisma.user.findUnique({
                where: {
                    id: req.userId,
                },
            });
            if (!existingUser) {
                return res.status(404).json({
                    message: "Invalid User",
                    success: false,
                });
            }
            next();
        } else {
            res.status(403).json({
                message: "Unauthorized",
                success: false,
            });
        }
    } catch (error) {
        console.log("Error in authmiddleware:\n", error);
        res.status(500).json({
            message: "Internal Sever Error",
            success: false,
        });
    }
};
