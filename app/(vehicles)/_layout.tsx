// app/(vehicles)/_layout.tsx
import { Stack, usePathname, useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View, StyleSheet } from "react-native";
import { logout } from "../../services/auth";

function HeaderActions() {
  const router = useRouter();
  const pathname = usePathname();

  const onGoList = () => router.replace("/(vehicles)");
  const onGoNew = () => router.replace("/(vehicles)/new");
  const onLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.row}>
      {pathname !== "/(vehicles)" && (
        <Pressable onPress={onGoList} style={styles.btn}>
          <Text style={styles.btnTxt}>Lista</Text>
        </Pressable>
      )}

      {pathname !== "/(vehicles)/new" && (
        <Pressable onPress={onGoNew} style={styles.btn}>
          <Text style={styles.btnTxt}>Cadastrar</Text>
        </Pressable>
      )}

      <Pressable onPress={onLogout} style={[styles.btn, styles.btnDanger]}>
        <Text style={styles.btnTxt}>Sair</Text>
      </Pressable>
    </View>
  );
}

export default function VehiclesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: "Veículos",
        headerRight: () => <HeaderActions />,
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#16509F",
    marginLeft: 8,
  },
  btnDanger: {
    backgroundColor: "#d9534f",
  },
  btnTxt: {
    color: "#fff",
    fontWeight: "600",
  },
});
