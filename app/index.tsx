// app/index.tsx
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { subscribeAuthState } from "../services/auth";

export default function Gate() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsub = subscribeAuthState((user) => {
      setChecking(false);
      if (user) {
        router.replace("/(vehicles)/new"); // 👈 INICIAL QUANDO LOGADO
      } else {
        router.replace("/(auth)/login");   // 👈 INICIAL QUANDO DESLOGADO
      }
    });
    return unsub;
  }, [router]);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#16509F" />
      </View>
    );
  }
  return null;
}
