import { axiosInstance } from "@/utils/axiosInstance";

// API client for http-backend
export async function signup(data: { email: string; password: string; name: string }) {
  try {
    const { data: responseData } = await axiosInstance.post("/signup", data);
    return responseData;
  } catch (error: any) {
    const message = error?.response?.data?.message || "Signup failed";
    throw new Error(message);
  }
}

export async function signin(data: { email: string; password: string }) {
  try {
    const { data: responseData } = await axiosInstance.post("/signin", data);
    return responseData;
  } catch (error: any) {
    const message = error?.response?.data?.message || "Sign in failed";
    throw new Error(message);
  }
}

export async function createRoom(token: string, name: string) {
  try {
    const { data: responseData } = await axiosInstance.post("/room", { name }, {
      headers: {
        Authorization: token,
      },
    });
    return responseData;
  } catch (error: any) {
    const message = error?.response?.data?.message || "Failed to create room";
    throw new Error(message);
  }
}