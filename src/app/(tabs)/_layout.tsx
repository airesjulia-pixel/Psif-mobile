import Feather from "@expo/vector-icons/Feather";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { Redirect, Tabs, useRouter } from "expo-router";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { encerrarSessao, useSessao } from "../../data/sessao";

const COR = {
  marinho: "#1B3A57",
  marinhoEscuro: "#142C43",
  primaria: "#244A69",
  azul: "#3d6b8e",
  claro: "#EAF3FA",
  borda: "#D5E2EE",
  inativo: "#8AA4BA",
  fundo: "#DCEAF5",
  branco: "#FFFFFF",
  dourado: "#C9A227",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

// ícone com um marcador dourado discreto na aba ativa
function IconeAba({
  focado,
  children,
}: {
  focado: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.iconeWrap}>
      <View style={[styles.marcador, focado && styles.marcadorAtivo]} />
      {children}
    </View>
  );
}

export default function TabsLayout() {
  const router = useRouter();
  const sessao = useSessao();

  function sair() {
    encerrarSessao();
    router.replace("/Login/login" as any);
  }

  // Sem login, vai para a tela de login
  if (!sessao) {
    return <Redirect href={"/Login/login" as any} />;
  }

  return (
    <Tabs
      screenOptions={{
        // Cabeçalho institucional: fundo marinho, título em serifa
        headerStyle: {
          backgroundColor: COR.marinho,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 3,
          borderBottomColor: COR.dourado,
        },
        headerTintColor: COR.branco,
        headerTitleStyle: {
          fontFamily: SERIF,
          fontSize: 20,
          fontWeight: "bold",
          color: COR.branco,
          letterSpacing: 0.3,
        },
        headerTitleAlign: "left",

        tabBarActiveTintColor: COR.marinho,
        tabBarInactiveTintColor: COR.inativo,
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: "700",
          letterSpacing: 0.6,
          textTransform: "uppercase",
          marginBottom: Platform.OS === "ios" ? 0 : 6,
        },
        tabBarStyle: {
          backgroundColor: COR.branco,
          borderTopWidth: 1,
          borderTopColor: COR.borda,
          height: Platform.OS === "ios" ? 88 : 68,
          paddingTop: 4,
          elevation: 10,
          shadowColor: COR.marinhoEscuro,
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.07,
          shadowRadius: 10,
        },
        sceneStyle: { backgroundColor: COR.fundo },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Olá, Professor(a)",
          tabBarLabel: "Início",
          headerRight: () => (
            <TouchableOpacity
              onPress={sair}
              activeOpacity={0.7}
              style={styles.botaoSair}
              accessibilityRole="button"
              accessibilityLabel="Sair da conta"
            >
              <Feather name="log-out" size={15} color={COR.branco} />
              <Text style={styles.botaoSairTexto}>Sair</Text>
            </TouchableOpacity>
          ),
          tabBarIcon: ({ size, color, focused }) => (
            <IconeAba focado={focused}>
              <FontAwesome name="home" size={size} color={color} />
            </IconeAba>
          ),
        }}
      />

      <Tabs.Screen
        name="observacao"
        options={{
          title: "Novo Encaminhamento",
          tabBarLabel: "Encaminhar",
          tabBarIcon: ({ size, color, focused }) => (
            <IconeAba focado={focused}>
              <Feather name="edit" size={size} color={color} />
            </IconeAba>
          ),
        }}
      />

      <Tabs.Screen
        name="aluno"
        options={{
          title: "Alunos",
          tabBarIcon: ({ size, color, focused }) => (
            <IconeAba focado={focused}>
              <FontAwesome5 name="users" size={size} color={color} />
            </IconeAba>
          ),
        }}
      />

      <Tabs.Screen
        name="encaminhamento"
        options={{
          title: "Encaminhamentos Enviados",
          tabBarLabel: "Enviados",
          tabBarIcon: ({ size, color, focused }) => (
            <IconeAba focado={focused}>
              <FontAwesome name="send" size={size} color={color} />
            </IconeAba>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  botaoSair: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginRight: 14,
  },

  botaoSairTexto: {
    fontSize: 13,
    fontWeight: "600",
    color: COR.branco,
    letterSpacing: 0.3,
  },

  iconeWrap: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 40,
  },

  marcador: {
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: "transparent",
    marginBottom: 6,
  },

  marcadorAtivo: {
    backgroundColor: COR.dourado,
  },
});