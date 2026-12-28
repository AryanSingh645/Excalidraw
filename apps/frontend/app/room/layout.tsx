
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { axiosInstance } from "@/utils/axiosInstance";

export default function RoomLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const checkAuthentication = async () => {
            try {
                await axiosInstance.get("/me");

                if (isMounted) {
                    setIsAuthenticated(true);
                }
            } catch (error) {
                if (isMounted) {
                    router.replace("/signin");
                }
            } finally {
                if (isMounted) {
                    setIsChecking(false);
                }
            }
        };

        checkAuthentication();

        return () => {
            isMounted = false;
        };
    }, [router]);

    if (isChecking || !isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Checking authentication...</p>
            </div>
        );
    }

    return <>{children}</>;
}
