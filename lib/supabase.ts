import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// No servidor (pré-renderização da versão web) não existe "window"
const noServidor = typeof window === "undefined";

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: noServidor ? undefined : AsyncStorage,
      autoRefreshToken: !noServidor,
      persistSession: !noServidor,
      detectSessionInUrl: false,
    },
  }
);