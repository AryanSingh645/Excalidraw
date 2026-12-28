"use client";

import { clearCanvas, initDraw } from "@/draw";
import { useSocket } from "@/hooks/useSocket";
import { axiosInstance } from "@/utils/axiosInstance";
import { Shape } from "@/utils/types";
import { JOIN_ROOM, LEAVE_ROOM, CHAT } from "@repo/common/constants";
import { useParams } from "next/navigation";
import React, { useEffect, useRef } from "react";

const RoomPage = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const existingShapes = useRef<Shape[]>([]);
    const pendingLiveShapes = useRef<Shape[]>([]);
    const historyLoaded = useRef(false);

    const params = useParams<{ roomId: string }>();
    const roomId = Number(params.roomId);

    const { socket } = useSocket();

    useEffect(() => {
        let cancelled = false;
        let fetchedShapes: Shape[] | null = null;

        historyLoaded.current = false;
        pendingLiveShapes.current = [];
        existingShapes.current.length = 0;

        const fetchExistingShapesByRoomId = async () => {
            try {
                const response = await axiosInstance.get(`/chats/${roomId}`);
                console.log("response from /chats endpoint", response.data)
                if (!response.data.success) {
                    throw new Error(response.data.message || "Sign in failed");
                }

                fetchedShapes = response.data.messages.map((m: { message: string }) =>
                    JSON.parse(m.message) as Shape,
                );
            } catch (error) {
                console.log("Error in loading existing shapes:", error);
            } finally {
                if (cancelled) return;

                // Preserve the array object used by initDraw's event handlers.
                existingShapes.current.splice(
                    0,
                    existingShapes.current.length,
                    ...(fetchedShapes ?? []),
                    ...pendingLiveShapes.current,
                );
                pendingLiveShapes.current = [];
                historyLoaded.current = true;

                const canvas = canvasRef.current;
                const ctx = canvas?.getContext("2d");
                if (canvas && ctx) {
                    clearCanvas(ctx, canvas, existingShapes.current);
                }
            }
        };

        void fetchExistingShapesByRoomId();

        return () => {
            cancelled = true;
        };
    }, [roomId]);

    // Join and leave room
    useEffect(() => {
        if (
            !socket ||
            socket.readyState !== WebSocket.OPEN ||
            !Number.isFinite(roomId)
        ) {
            return;
        }

        console.log("RoomId:", roomId);

        socket.send(
            JSON.stringify({
                type: JOIN_ROOM,
                roomId,
            }),
        );

        return () => {
            console.log("cleanup");
            if (socket.readyState === WebSocket.OPEN) {
                socket.send(
                    JSON.stringify({
                        type: LEAVE_ROOM,
                        roomId,
                    }),
                );
            }
        };
    }, [socket, roomId]);

    // Listen for incoming room messages
    useEffect(() => {
        if (!socket || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        console.log(existingShapes.current.length)

        clearCanvas(ctx, canvas, existingShapes.current);

        const handleMessage = (event: MessageEvent) => {
            try {
                const parsedEvent = JSON.parse(event.data);

                if (
                    parsedEvent.type !== CHAT ||
                    Number(parsedEvent.roomId) !== roomId
                ) {
                    return;
                }

                if (!parsedEvent.message) return;

                const shape = parsedEvent.message as Shape;
                if (historyLoaded.current) {
                    existingShapes.current.push(shape);
                } else {
                    pendingLiveShapes.current.push(shape);
                }

                if (historyLoaded.current) {
                    clearCanvas(ctx, canvas, existingShapes.current);
                }
            } catch (error) {
                console.error("Error processing WebSocket message:", error);
            }
        };

        socket.addEventListener("message", handleMessage);

        return () => {
            socket.removeEventListener("message", handleMessage);
        };
    }, [socket, roomId]);

    // Initialize canvas drawing
    useEffect(() => {
        const canvas = canvasRef.current;
        console.log("pass 1")
        
        if (!canvas) return;
        console.log("pass 2")
        
        const ctx = canvas.getContext("2d");
        
        if (!ctx) return;
        console.log("init draw call useEffect")
        
        const cleanup = initDraw(
            canvas,
            ctx,
            socket,
            existingShapes.current,
            roomId,
        );

        return cleanup;
    }, [socket, roomId]);

    return (
        <div>
            <canvas
                ref={canvasRef}
                width={1920}
                height={1080}
                className="bg-black"
            />
        </div>
    );
};

export default RoomPage;
