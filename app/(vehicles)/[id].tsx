// app/(vehicles)/[id].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
  Image,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { getVehicle, updateVehicle, deleteVehicle } from "../../services/vehicleService";
import type { Vehicle } from "../../types/vehicle";
import noPhoto from "../../assets/no-photo.png";

export default function VehicleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [valor, setValor] = useState("");

  const [ipvaPago, setIpvaPago] = useState<0 | 1>(0);
  const [vendido, setVendido] = useState<0 | 1>(0);

  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [initialPhotoBase64, setInitialPhotoBase64] = useState<string | null>(null);
  const [initialPhotoUrl, setInitialPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const v: Vehicle | null = await getVehicle(id as string);
      if (!v) {
        Alert.alert("Erro", "Veículo não encontrado");
        router.back();
        return;
      }
      setMarca(v.marca);
      setModelo(v.modelo);
      setAno(v.ano ? String(v.ano) : "");
      setValor(v.valor ? String(v.valor) : "");

      setIpvaPago(v.ipva_pago ?? 0);
      setVendido(v.vendido ?? 0);

      setPhotoBase64(v.photo_base64 ?? null);
      setInitialPhotoBase64(v.photo_base64 ?? null);
      setInitialPhotoUrl(v.photo_url ?? null);
    })();
  }, [id]);

  function currentImageSource() {
    if (photoBase64) return { uri: `data:image/jpeg;base64,${photoBase64}` };
    if (initialPhotoUrl) return { uri: initialPhotoUrl };
    return noPhoto as any;
  }

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Autorize o acesso às fotos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      base64: true,
      allowsEditing: true,
      quality: 0.5, // ajuda a manter < 1MB
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets?.length) {
      const b64 = result.assets[0].base64 || null;
      setPhotoBase64(b64); // marca como alterada
    }
  }

  async function onSave() {
    try {
      if (!id) return;

      const anoNum = ano ? Number(ano) : null;
      const valorNum = valor ? Number(valor) : null;

      const payload: any = {
        marca: marca.trim(),
        modelo: modelo.trim(),
        ano: anoNum,
        valor: valorNum,
        ipva_pago: ipvaPago,
        vendido,
      };

      // Só envia photo_base64 se foi alterada agora
      if (photoBase64 !== initialPhotoBase64) {
        payload.photo_base64 = photoBase64 ?? null;
      }

      await updateVehicle(id as string, payload);
      Alert.alert("Sucesso", "Veículo atualizado!");
      router.back();
    } catch (e: any) {
      Alert.alert("Erro ao salvar", e?.message || String(e));
    }
  }

  async function onDelete() {
    Alert.alert("Excluir", "Tem certeza que deseja excluir este veículo?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteVehicle(id as string);
            Alert.alert("Removido", "Veículo deletado.");
            router.replace("/(vehicles)");
          } catch (e: any) {
            Alert.alert("Erro ao excluir", e?.message || String(e));
          }
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {/* Foto / preview */}
      <Pressable onPress={pickImage} style={styles.imageBox}>
        <Image source={currentImageSource()} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        <View style={styles.imageHint}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>Trocar foto</Text>
        </View>
      </Pressable>

      <Text>Marca</Text>
      <TextInput style={styles.input} value={marca} onChangeText={setMarca} />

      <Text>Modelo</Text>
      <TextInput style={styles.input} value={modelo} onChangeText={setModelo} />

      <Text>Ano</Text>
      <TextInput
        style={styles.input}
        value={ano}
        onChangeText={setAno}
        keyboardType="number-pad"
      />

      <Text>Valor</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={setValor}
        keyboardType="decimal-pad"
      />

      <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
        <Pressable
          onPress={() => setIpvaPago(ipvaPago ? 0 : 1)}
          style={[styles.pill, ipvaPago ? styles.pillOk : styles.pillOff]}
        >
          <Text style={styles.pillTxt}>{ipvaPago ? "IPVA Pago" : "IPVA Pendente"}</Text>
        </Pressable>

        <Pressable
          onPress={() => setVendido(vendido ? 0 : 1)}
          style={[styles.pill, vendido ? styles.pillSold : styles.pillAvail]}
        >
          <Text style={styles.pillTxt}>{vendido ? "Vendido" : "Disponível"}</Text>
        </Pressable>
      </View>

      <Pressable style={styles.btn} onPress={onSave}>
        <Text style={styles.btnTxt}>Salvar alterações</Text>
      </Pressable>

      <Pressable style={[styles.btn, { backgroundColor: "#d9534f" }]} onPress={onDelete}>
        <Text style={styles.btnTxt}>Excluir veículo</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imageBox: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f2f2f2",
    marginBottom: 12,
  },
  imageHint: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: "#16509F",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 8,
  },
  btnTxt: { color: "#fff", fontWeight: "600" },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillTxt: { color: "#fff", fontWeight: "700" },
  pillOk: { backgroundColor: "#1a73e8" },
  pillOff: { backgroundColor: "#a15c1b" },
  pillSold: { backgroundColor: "#c62828" },
  pillAvail: { backgroundColor: "#1b5e20" },
});
