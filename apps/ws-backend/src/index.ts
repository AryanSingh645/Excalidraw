import { WebSocket, WebSocketServer } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";
import { JOIN_ROOM, LEAVE_ROOM, CHAT } from "@repo/common/constants";
import { prisma } from "@repo/db/client";
import * as cookie from "cookie";

interface User {
    ws: WebSocket;
    userId: string;
    rooms: string[];
}

const wss = new WebSocketServer({ port: 8080, host: '0.0.0.0' });

const users: User[] = [];

const checkUser = async (token: string): Promise<string | null> => {
    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        if (!decoded || !(decoded as JwtPayload).userId) {
            return null;
        }

        const userId = (decoded as JwtPayload).userId;

        const existingUser = await prisma.user.findUnique({
          where: {
            id: userId
          }
        })

        if(!existingUser) return null;

        return userId;
    } catch (error) {
        return null;
    }
};

wss.on("connection", async function connection(ws, request) {
    // TODO: check if roomId exists or not
    // TODO: eventually message will be x, y coordinates then do message validation too
    // TODO: if user is allowed to message in any roomId or not
    // TODO: database persistence here via a queue because the db call here will slow down the ws server

    if (!request.headers.cookie) {
        ws.close();
        console.log("No token available")
        return;
    }

    console.log("parseHeaders in ws:", request.headers);

    const cookies = cookie.parseCookie(request.headers.cookie);

    const userId = await checkUser(cookies?.token ?? "");

    if (!userId) {
        ws.close();
        console.log("Closing connection");
        return;
    }

    users.push({
        userId,
        rooms: [],
        ws,
    });

    ws.on("error", console.error);

    // Join / leave room
    ws.on("message", async function message(data) {
        try {
            const parsedData = JSON.parse(data.toString());

            console.log("parsedData", parsedData);
            console.log("userId:", userId)

            // JOIN ROOM
            if (parsedData.type === JOIN_ROOM) {
                const user = users.find((x) => x.ws === ws);

                if (user) {
                    const roomId = String(parsedData.roomId);

                    if (!user.rooms.includes(roomId)) {
                        user.rooms.push(roomId);
                    }
                }
            }

            // LEAVE ROOM
            if (parsedData.type === LEAVE_ROOM) {
                const user = users.find((x) => x.ws === ws);

                if (user) {
                    user.rooms = user.rooms.filter(
                        (room) => room !== String(parsedData.roomId),
                    );
                }
            }

            // CHAT
            if (parsedData.type === CHAT) {
                const roomId = String(parsedData.roomId);

                users.forEach((user) => {
                    if (
                        user.ws !== ws &&
                        user.rooms.includes(roomId) &&
                        user.ws.readyState === WebSocket.OPEN
                    ) {
                        user.ws.send(
                            JSON.stringify({
                                message: parsedData.message,
                                roomId,
                                type: CHAT,
                            }),
                        );
                    }
                });

                await prisma.chat.create({
                    data: {
                        message: JSON.stringify(parsedData.message),
                        roomId: Number(roomId),
                        userId,
                    },
                });
            }

            console.log(
                "Active users:",
                users.map((user) => ({
                    userId: user.userId,
                    rooms: user.rooms,
                })),
            );
        } catch (error) {
            console.log("Error processing WebSocket message:", error);
        }
    });

    // Remove disconnected socket
    ws.on("close", () => {
        const index = users.findIndex((user) => user.ws === ws);

        if (index !== -1) {
            users.splice(index, 1);
        }

        console.log("WebSocket disconnected. Active users:", users.length);
    });

    ws.send("userId:" + userId);
});
