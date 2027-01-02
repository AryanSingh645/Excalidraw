"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { axiosInstance } from "@/utils/axiosInstance";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    const checkAuthentication = async () => {
      try {
        await axiosInstance.get("/me");
        if (isMounted) router.replace("/room/enter");
      } catch {
        if (isMounted) router.replace("/signin");
      }
    };

    void checkAuthentication();
    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent mx-auto"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400">Redirecting...</p>
      </div>
    </div>
  );
}