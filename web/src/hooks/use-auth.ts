import { useEffect, useState } from "react";
import { getToken, onTokenChange } from "@/lib/auth";

export function useToken() {
  const [token, setTok] = useState(getToken);
  useEffect(() => onTokenChange(setTok), []);
  return token;
}
