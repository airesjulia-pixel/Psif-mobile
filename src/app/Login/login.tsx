import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { supabase } from "../../../lib/supabase";
import { iniciarSessao } from "../../data/sessao";

const COR = {
  azul: "#1B3A57",
  azulEscuro: "#142C43",
  primaria: "#244A69",
  azulMedio: "#3d6b8e",
  claro: "#EAF3FA",
  fundo: "#DCEAF5",
  texto: "#1F3345",
  textoSuave: "#5F7D95",
  borda: "#C9DAE8",
  placeholder: "#8AA4BA",
  rodape: "#5F7D95",
  branco: "#ffffff",
  dourado: "#C9A227",
  erro: "#B3261E",
  erroFundo: "#FDECEA",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [lembrar, setLembrar] = useState(false);
  const [campoAtivo, setCampoAtivo] = useState<"email" | "senha" | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function entrar() {
    setErro("");

    if (!email.trim() || !senha) {
      setErro("Preencha e-mail e senha.");
      return;
    }

    setCarregando(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
    });

    if (error || !data.user) {
      setCarregando(false);
      setErro("E-mail ou senha inválidos.");
      return;
    }

    // o app é só para professores: a conta precisa estar na tabela "professor"
    const { data: registro } = await supabase
      .from("professor")
      .select("*")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (!registro) {
      await supabase.auth.signOut();
      setCarregando(false);
      setErro("Esta conta não tem acesso ao aplicativo.");
      return;
    }

    iniciarSessao({ email: email.trim(), perfil: "professora" });
    setCarregando(false);
    router.replace("/");
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={COR.azul} />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho institucional */}
        <View style={styles.header}>
          <View style={styles.logoAnel}>
            <View style={styles.logoCirculo}>
              <Text style={styles.logoLetra}>P</Text>
            </View>
          </View>

          <Text style={styles.logo}>PSIF</Text>
          <View style={styles.divisor} />
          <Text style={styles.subtitle}>
            Plataforma de Suporte Psicopedagógico
          </Text>
        </View>

        {/* Cartão */}
        <View style={styles.card}>
          <Text style={styles.titulo}>Bem-vindo(a) de volta</Text>
          <Text style={styles.tituloAjuda}>Entre para acessar sua conta.</Text>

          <Text style={styles.label}>E-MAIL</Text>
          <View
            style={[
              styles.inputLinha,
              campoAtivo === "email" && styles.inputAtivo,
            ]}
          >
            <Feather
              name="mail"
              size={17}
              color={campoAtivo === "email" ? COR.primaria : COR.placeholder}
            />
            <TextInput
              placeholder="seu.nome@ifpb.edu.br"
              placeholderTextColor={COR.placeholder}
              style={styles.inputCampo}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setCampoAtivo("email")}
              onBlur={() => setCampoAtivo(null)}
            />
          </View>

          <Text style={styles.label}>SENHA</Text>
          <View
            style={[
              styles.inputLinha,
              campoAtivo === "senha" && styles.inputAtivo,
            ]}
          >
            <Feather
              name="lock"
              size={17}
              color={campoAtivo === "senha" ? COR.primaria : COR.placeholder}
            />
            <TextInput
              placeholder="Sua senha"
              placeholderTextColor={COR.placeholder}
              secureTextEntry={!mostrarSenha}
              style={styles.inputCampo}
              value={senha}
              onChangeText={setSenha}
              onFocus={() => setCampoAtivo("senha")}
              onBlur={() => setCampoAtivo(null)}
            />
            <TouchableOpacity
              onPress={() => setMostrarSenha((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={
                mostrarSenha ? "Ocultar senha" : "Mostrar senha"
              }
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather
                name={mostrarSenha ? "eye-off" : "eye"}
                size={18}
                color={COR.textoSuave}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setLembrar((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: lembrar }}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, lembrar && styles.checkboxAtivo]}>
                {lembrar && <Feather name="check" size={13} color={COR.branco} />}
              </View>
              <Text style={styles.remember}>Lembrar-me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/Login/recuperarSenha" as any)}
            >
              <Text style={styles.forgot}>Esqueceu a senha?</Text>
            </TouchableOpacity>
          </View>

          {erro !== "" && (
            <View style={styles.erroBox}>
              <Feather name="alert-circle" size={16} color={COR.erro} />
              <Text style={styles.erro}>{erro}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, carregando && { opacity: 0.7 }]}
            onPress={entrar}
            disabled={carregando}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            {carregando ? (
              <ActivityIndicator color={COR.branco} />
            ) : (
              <>
                <Text style={styles.buttonText}>Entrar</Text>
                <Feather name="arrow-right" size={18} color={COR.branco} />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footerLinha}>
            <Feather name="shield" size={12} color={COR.rodape} />
            <Text style={styles.footerText}>
              Acesso exclusivo para professores do IFPB
            </Text>
          </View>
        </View>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Não tem uma conta?</Text>
          <TouchableOpacity>
            <Text style={styles.registerLink}> Cadastre-se aqui</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COR.fundo,
  },

  scroll: {
    flexGrow: 1,
    alignItems: "center",
    paddingBottom: 32,
  },

  /* Cabeçalho */
  header: {
    width: "100%",
    backgroundColor: COR.azul,
    alignItems: "center",
    paddingTop: 64,
    paddingBottom: 96,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    borderBottomWidth: 4,
    borderBottomColor: COR.dourado,
  },

  logoAnel: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2,
    borderColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  logoCirculo: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COR.branco,
    alignItems: "center",
    justifyContent: "center",
  },

  logoLetra: {
    fontFamily: SERIF,
    fontSize: 38,
    fontWeight: "bold",
    color: COR.azul,
  },

  logo: {
    fontFamily: SERIF,
    fontSize: 34,
    fontWeight: "bold",
    letterSpacing: 5,
    color: COR.branco,
  },

  divisor: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: COR.dourado,
    marginTop: 10,
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 13,
    letterSpacing: 0.4,
    color: "rgba(255,255,255,0.82)",
    textAlign: "center",
    paddingHorizontal: 24,
  },

  /* Cartão */
  card: {
    width: "100%",
    maxWidth: 380,
    marginTop: -56,
    backgroundColor: COR.branco,
    borderRadius: 22,
    paddingHorizontal: 24,
    paddingVertical: 28,
    borderWidth: 1,
    borderColor: COR.borda,
    shadowColor: COR.azulEscuro,
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },

  titulo: {
    fontFamily: SERIF,
    fontSize: 22,
    fontWeight: "bold",
    color: COR.azul,
  },

  tituloAjuda: {
    fontSize: 13,
    color: COR.textoSuave,
    marginTop: 3,
    marginBottom: 24,
  },

  label: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azulMedio,
    marginBottom: 7,
  },

  inputLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: COR.borda,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 18,
    backgroundColor: COR.claro,
  },

  inputCampo: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    color: COR.texto,
  },

  inputAtivo: {
    borderColor: COR.primaria,
    backgroundColor: COR.branco,
  },

  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COR.borda,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundColor: COR.branco,
  },

  checkboxAtivo: {
    backgroundColor: COR.primaria,
    borderColor: COR.primaria,
  },

  remember: {
    fontSize: 13,
    color: COR.textoSuave,
  },

  forgot: {
    fontSize: 13,
    color: COR.primaria,
    fontWeight: "700",
  },

  erroBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COR.erroFundo,
    borderLeftWidth: 4,
    borderLeftColor: COR.erro,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },

  erro: {
    flex: 1,
    color: COR.erro,
    fontSize: 13,
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COR.primaria,
    paddingVertical: 15,
    borderRadius: 14,
    marginBottom: 18,
    shadowColor: COR.primaria,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  buttonText: {
    color: COR.branco,
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.3,
  },

  footerLinha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E3EDF5",
  },

  footerText: {
    fontSize: 11,
    lineHeight: 16,
    color: COR.rodape,
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },

  registerText: {
    fontSize: 13,
    color: COR.textoSuave,
  },

  registerLink: {
    fontSize: 13,
    color: COR.primaria,
    fontWeight: "700",
  },
});