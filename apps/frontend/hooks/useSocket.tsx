
"use client";

import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import { SOCKET_URL } from "@repo/common/constants";

interface SocketContextType {
    socket: WebSocket | null;
    connect: () => void;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    connect: () => {},
});

export const SocketProvider = ({
    children,
}: {
    children: ReactNode;
}) => {
    const [socket, setSocket] = useState<WebSocket | null>(null);

    const socketRef = useRef<WebSocket | null>(null);

    const connect = useCallback(() => {
        const existingSocket = socketRef.current;

        // Prevent duplicate connections
        if (
            existingSocket &&
            (
                existingSocket.readyState === WebSocket.OPEN ||
                existingSocket.readyState === WebSocket.CONNECTING
            )
        ) {
            return;
        }

        console.log("Creating WebSocket connection...");

        const ws = new WebSocket(SOCKET_URL);

        socketRef.current = ws;

        ws.onopen = () => {
            console.log("WebSocket connected.");

            setSocket(ws);
        };

        ws.onmessage = (event) => {
            console.log("WebSocket message:", event.data);
        };

        ws.onerror = (error) => {
            console.error("WebSocket error:", error);
        };

        ws.onclose = () => {
            console.log("WebSocket disconnected.");

            // Don't let an old socket overwrite a newer connection
            if (socketRef.current === ws) {
                socketRef.current = null;
                setSocket(null);
            }
        };
    }, []);

    // Initial connection for users who already have a session
    useEffect(() => {
        connect();

        return () => {
            const ws = socketRef.current;

            socketRef.current = null;

            if (
                ws &&
                (
                    ws.readyState === WebSocket.OPEN ||
                    ws.readyState === WebSocket.CONNECTING
                )
            ) {
                ws.close();
            }
        };
    }, [connect]);

    return (
        <SocketContext.Provider value={{ socket, connect }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    return useContext(SocketContext);
};
