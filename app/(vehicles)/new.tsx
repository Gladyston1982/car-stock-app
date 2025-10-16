// app/(vehicles)/new.tsx
import { useState } from "react";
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
import { useRouter } from "expo-router";
import { createVehicle, existsVehicleBasic } from "../../services/vehicleService";
import type { VehicleInput } from "../../types/vehicle";
import noPhoto from "../../assets/no-photo.png";

export default function NewVehicle() {
  const router = useRouter();

  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [valor, setValor] = useState("");

  const [ipvaPago, setIpvaPago] = useState<0 | 1>(0);
  const [vendido, setVendido] = useState<0 | 1>(0);

  const [photoBase64, setPhotoBase64] = useState<string | null>(null);

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Autorize o acesso às fotos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      base64: true,         // 👈 necessário para salvar no Firestore
      allowsEditing: true,
      quality: 0.5,         // reduz tamanho (limite de ~1MB por doc)
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets?.length) {
      const b64 = result.assets[0].base64 || null;
      setPhotoBase64(b64);
    }
  }

  async function onSave() {
    try {
      if (!marca.trim() || !modelo.trim()) {
        Alert.alert("Atenção", "Informe pelo menos marca e modelo.");
        return;
      }

      const anoNum = ano ? Number(ano) : null;
      if (ano && Number.isNaN(anoNum)) {
        Alert.alert("Atenção", "Ano inválido.");
        return;
      }

      const valorNum = valor ? Number(valor) : null;
      if (valor && Number.isNaN(valorNum)) {
        Alert.alert("Atenção", "Valor inválido.");
        return;
      }

      // Checa duplicidade
      const duplicated = await existsVehicleBasic(marca, modelo, anoNum);
      if (duplicated) {
        Alert.alert("Duplicado", "Já existe veículo com a mesma marca/modelo/ano.");
        return;
      }

      const payload: VehicleInput = {
        marca: marca.trim(),
        modelo: modelo.trim(),
        ano: anoNum,
        valor: valorNum,
        ipva_pago: ipvaPago,
        vendido,
        revisao: null,
        comentarios: null,
        cliente_nome: null,
        cliente_contato: null,
        photo_base64: photoBase64 ?? null, // 👈 salva Base64 no Firestore
        photo_url: null,
      };

      await createVehicle(payload);

      Alert.alert("Sucesso", "Veículo cadastrado!", [
        { text: "OK", onPress: () => router.replace("/(vehicles)") },
      ]);
    } catch (e: any) {
      Alert.alert("Erro ao salvar", e?.message || String(e));
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {/* Preview da imagem */}
      <Pressable onPress={pickImage} style={styles.imageBox}>
        <Image
          source={
            photoBase64
              ? { uri: `data:image/jpeg;base64,${photoBase64}` }
              : noPhoto
          }
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
        <View style={styles.imageHint}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            {photoBase64 ? "Trocar foto" : "Selecionar foto"}
          </Text>
        </View>
      </Pressable>

      <Text>Marca *</Text>
      <TextInput style={styles.input} value={marca} onChangeText={setMarca} />

      <Text>Modelo *</Text>
      <TextInput style={styles.input} value={modelo} onChangeText={setModelo} />

      <Text>Ano</Text>
      <TextInput
        style={styles.input}
        value={ano}
        onChangeText={setAno}
        keyboardType="number-pad"
        placeholder="Ex.: 2020"
      />

      <Text>Valor</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={setValor}
        keyboardType="decimal-pad"
        placeholder="Ex.: 85000"
      />

      {/* switches simples (texto/pressable) para IPVA e Vendido */}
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
        <Text style={styles.btnTxt}>Salvar veículo</Text>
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
