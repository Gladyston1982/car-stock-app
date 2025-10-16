// app/(auth)/login.tsx
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ViewStyle,
  TextStyle,
} from "react-native";
import { useRouter } from "expo-router";
import { loginWithEmail, registerWithEmail } from "../../services/auth";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState(""); // usado ao criar conta
  const [loading, setLoading] = useState(false);

  async function onLogin() {
    try {
      setLoading(true);
      await loginWithEmail(email.trim(), senha);
      router.replace("/"); // vai para Home
    } catch (e: any) {
      console.log(e);
      Alert.alert("Erro ao entrar", e?.message || "Verifique os dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function onRegister() {
    try {
      setLoading(true);
      await registerWithEmail(email.trim(), senha, nome || undefined);
      Alert.alert("Conta criada", "Agora você já pode entrar.");
    } catch (e: any) {
      console.log(e);
      Alert.alert("Erro ao criar conta", e?.message || "Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 16 }}>
        Entrar
      </Text>

      <Text>Email</Text>
      <TextInput
        style={input}
        placeholder="voce@exemplo.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text>Senha</Text>
      <TextInput
        style={input}
        placeholder="mínimo 6 caracteres"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      <Pressable style={btn} onPress={onLogin} disabled={loading}>
        <Text style={btnTxt}>{loading ? "Entrando..." : "Entrar"}</Text>
      </Pressable>

      <View style={{ height: 24 }} />

      <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 8 }}>
        Criar conta (teste)
      </Text>

      <Text>Nome (opcional)</Text>
      <TextInput
        style={input}
        placeholder="Seu nome"
        value={nome}
        onChangeText={setNome}
      />

      <Pressable
        style={[btn, { backgroundColor: "#888" }]}
        onPress={onRegister}
        disabled={loading}
      >
        <Text style={btnTxt}>{loading ? "Criando..." : "Criar conta"}</Text>
      </Pressable>
    </View>
  );
}

const input: ViewStyle = {
  borderWidth: 1,
  borderColor: "#ccc",
  borderRadius: 8,
  padding: 12,
  marginBottom: 12,
};

const btn: ViewStyle = {
  backgroundColor: "#16509F",
  padding: 14,
  borderRadius: 12,
  alignItems: "center",
  marginTop: 8,
};

const btnTxt: TextStyle = {
  color: "#fff",
  fontSize: 16,
  fontWeight: "600",
};
