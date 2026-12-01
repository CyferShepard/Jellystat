import CryptoJS from "crypto-js";
import { get, post } from "@/lib/api";

export const hashPassword = (pw: string) => CryptoJS.SHA3(pw).toString();

export const authApi = {
  isConfigured: () => get<{ state: number; version: string }>("/auth/isConfigured"),
  login: (username?: string, password?: string) =>
    post<{ token: string }>("/auth/login", {
      username,
      password: password !== undefined ? hashPassword(password) : undefined,
    }),
  createUser: (username: string, password: string) =>
    post<{ token: string }>("/auth/createuser", { username, password: hashPassword(password) }),
  configSetup: (JF_HOST: string, JF_API_KEY: string) => post("/auth/configSetup/", { JF_HOST, JF_API_KEY }),
};
