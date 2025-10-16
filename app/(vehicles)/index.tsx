// app/(vehicles)/index.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native"; // 👈 re-fetch ao focar
import { listVehicles } from "../../services/vehicleService";
import type { Vehicle } from "../../types/vehicle";
import noPhoto from "../../assets/no-photo.png";

export default function VehicleGrid() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const router = useRouter();
  const { width } = useWindowDimensions();

  // cálculo de colunas (se quiser fixo em 3, troque aqui)
  const MIN_CARD_WIDTH = 180;
  const OUTER = 12;
  const GAP = 12;
  const numColumns = Math.max(1, Math.floor(width / (MIN_CARD_WIDTH + GAP)));
  const cardWidth = useMemo(
    () => (width - OUTER * 2 - GAP * (numColumns - 1)) / numColumns,
    [width, numColumns]
  );

  const load = useCallback(async () => {
    const data = await listVehicles();
    setVehicles(data);
  }, []);

  // 1) carrega na montagem
  useEffect(() => {
    load();
  }, [load]);

  // 2) carrega toda vez que a tela volta a ficar visível
  useFocusEffect(
    useCallback(() => {
      load();
      return () => {};
    }, [load])
  );

  function renderItem({ item }: { item: Vehicle }) {
    const title = `${item.marca ?? ""} ${item.modelo ?? ""}`.trim();
    const ano = item.ano ?? "—";
    const preco =
      item.valor != null
        ? `R$ ${Intl.NumberFormat("pt-BR").format(item.valor)}`
        : "A consultar";

    const statusVenda = item.vendido === 1 ? "Vendido" : "Disponível";
    const statusIpva = item.ipva_pago === 1 ? "IPVA Pago" : "IPVA Pendente";

    const imgSource =
      item.photo_base64
        ? { uri: `data:image/jpeg;base64,${item.photo_base64}` }
        : item.photo_url
        ? { uri: item.photo_url }
        : (noPhoto as any);

    return (
      <Pressable
        onPress={() => router.push(`/(vehicles)/${item.id}`)}
        style={[styles.card, { width: cardWidth }]}
      >
        <View style={styles.photoWrap}>
          <Image source={imgSource} style={styles.photo} resizeMode="cover" />
        </View>

        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {title || "Sem título"}
          </Text>

          <Text style={styles.subtitle}>{ano}</Text>

          <Text style={styles.price}>{preco}</Text>

          <View style={styles.statusColumn}>
            <Text
              style={[
                styles.badge,
                item.vendido === 1 ? styles.badgeSold : styles.badgeAvail,
              ]}
            >
              {statusVenda}
            </Text>

            <Text
              style={[
                styles.badge,
                item.ipva_pago === 1 ? styles.badgeIpvaOk : styles.badgeIpvaPend,
              ]}
            >
              {statusIpva}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <FlatList
      data={vehicles}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={numColumns}
      key={numColumns}
      contentContainerStyle={{ padding: OUTER }}
      columnWrapperStyle={numColumns > 1 ? { gap: GAP } : undefined}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e5e5",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 12,
  },
  photoWrap: {
    width: "100%",
    height: 140,
    backgroundColor: "#f2f2f2",
  },
  photo: { width: "100%", height: "100%" },
  body: { padding: 10 },
  title: { fontSize: 15, fontWeight: "bold", color: "#222", marginBottom: 2 },
  subtitle: { fontSize: 13, color: "#555" },
  price: { fontSize: 16, fontWeight: "bold", color: "#000", marginTop: 6 },
  statusColumn: {
    marginTop: 8,
    flexDirection: "column",
    gap: 6,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: "700",
    overflow: "hidden",
  },
  badgeSold: { backgroundColor: "#ffe5e5", color: "#c62828" },
  badgeAvail: { backgroundColor: "#e8f7ea", color: "#1b5e20" },
  badgeIpvaOk: { backgroundColor: "#e6efff", color: "#1a73e8" },
  badgeIpvaPend: { backgroundColor: "#fff0e0", color: "#a15c1b" },
});
