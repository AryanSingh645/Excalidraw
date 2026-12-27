"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { axiosInstance } from "@/utils/axiosInstance";

export default function RoomEntryPage() {
  const router = useRouter();
  const [roomSlug, setRoomSlug] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!roomSlug.trim()) {
      setError("Please enter a room name");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axiosInstance.get(`/getRoomIdBySlug/${roomSlug}`);
      console.log(data);

      if (data?.success === false) {
        throw new Error(data.message || "Failed to create/join room");
      }

      // Redirect to the room page with the slug
      router.push(`/room/${data?.room?.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setError("");

    try {
      const { data } = await axiosInstance.post("/signout");

      if (data?.success === false) {
        throw new Error(data.message || "Failed to sign out");
      }

      localStorage.removeItem("token");
      router.push("/signin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign out");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Join or Create a Room
          </h2>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="text-sm text-gray-600 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-400 dark:hover:text-white"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="roomSlug"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Room Name
            </label>
            <div className="mt-1 relative">
              <input
                id="roomSlug"
                name="roomSlug"
                type="text"
                autoComplete="off"
                required
                value={roomSlug}
                onChange={(e) => setRoomSlug(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Enter room name (e.g., my-whiteboard)"
              />
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              If the room exists, you'll join it. If not, a new room will be created.
            </p>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Connecting..." : "Enter Room"}
            </button>
          </div>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="font-medium text-primary-600 hover:text-primary-500"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}