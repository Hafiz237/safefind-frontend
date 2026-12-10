import { createContext, useContext } from "react";

export const LaporanContext = createContext(null);

export function useLaporan() {
  return useContext(LaporanContext);
}