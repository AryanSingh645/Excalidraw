"use client"
import {createContext, ReactNode, useContext, useEffect, useState} from "react"
import {SOCKET_URL} from "@repo/common/constants"

interface SocketContextType {
    socket: WebSocket | null,
    setSocket: React.Dispatch<React.SetStateAction<WebSocket | null>>
}


const SocketContext = createContext<SocketContextType>({
    socket : null,
    setSocket : () => {}
})

export const SocketProvider = ({children} : {children : ReactNode}) => {
    const [socket, setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        // The WebSocket connection will automatically send cookies with the request
        // The backend `ws-backend` is responsible for parsing the cookie and verifying the JWT
        const ws = new WebSocket(SOCKET_URL);

        ws.onopen = () => {
            console.log("WebSocket connected.")
            setSocket(ws)
        }

        ws.onmessage = (event) => {
            console.log(event)
        }

        ws.onclose = () => {
            console.log("WebSocket disconnected.")
            setSocket(null)
        }

        return () => {
            console.log("WebSocket cleanup...")
            ws.close()
        }
    }, [])

    useEffect(() => {
        console.log("Socket state changed:", socket)
    }, [socket])

    return (
        <SocketContext.Provider value={{socket, setSocket}}>
            {children}
        </SocketContext.Provider>
    )

}

export const useSocket = () => {
    return useContext(SocketContext)
}