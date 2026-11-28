import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";

import Voltar from "../../components/voltar";

const COR = {
  marinho: "#1B3A57",
  primaria: "#244A69",
  azul: "#3d6b8e",
  claro: "#EAF3FA",
  borda: "#C9DAE8",
  fundo: "#DCEAF5",
  suave: "#5F7D95",
  branco: "#FFFFFF",
  dourado: "#C9A227",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

// DADOS DE EXEMPLO: troque pelos reais depois
const RELATORIOS = [
  { id: "1", tipo: "Relatório Semanal", aluno: "João Silva", data: "18/05/2026" },
  { id: "2", tipo: "Relatório Semanal", aluno: "Maria Souza", data: "17/05/2026" },
];

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

export default function Relatorios() {
  return (
    <View style={styles.container}>
      <Voltar />

      {/* Cabeçalho */}
      <View style={styles.hero}>
        <View style={styles.heroIcone}>
          <FontAwesome5 name="chart-bar" size={20} color={COR.branco} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Relatórios</Text>
          <Text style={styles.subtitle}>
            {RELATORIOS.length}{" "}
            {RELATORIOS.length === 1 ? "relatório" : "relatórios"} recentes
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      >
        {RELATORIOS.map((relatorio) => (
          <View key={relatorio.id} style={styles.card}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>{iniciais(relatorio.aluno)}</Text>
            </View>

            <View style={styles.info}>
              <Text style={styles.tipo}>{relatorio.tipo.toUpperCase()}</Text>
              <Text style={styles.name}>{relatorio.aluno}</Text>

              <View style={styles.dataBox}>
                <FontAwesome5 name="calendar-alt" size={11} color={COR.azul} />
                <Text style={styles.data}>{relatorio.data}</Text>
              </View>
            </View>

            <FontAwesome5 name="file-alt" size={18} color={COR.azul} />
          </View>
        ))}

        <Text style={styles.rodape}>
          PSIF · Plataforma de Suporte Psicopedagógico
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: COR.fundo,
  },

  /* Cabeçalho */
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    borderBottomWidth: 3,
    borderBottomColor: COR.dourado,
    elevation: 4,
    shadowColor: COR.marinho,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  heroIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontFamily: SERIF,
    fontSize: 24,
    fontWeight: "bold",
    color: COR.branco,
  },

  subtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginTop: 3,
  },

  lista: {
    paddingBottom: 12,
  },

  /* Cards */
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.branco,
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COR.borda,
    borderLeftWidth: 5,
    borderLeftColor: COR.primaria,
    elevation: 3,
    shadowColor: COR.primaria,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarTexto: {
    color: COR.primaria,
    fontWeight: "bold",
    fontSize: 14,
  },

  info: {
    flex: 1,
  },

  tipo: {
    fontSize: 10.5,
    fontWeight: "bold",
    letterSpacing: 1.1,
    color: COR.azul,
  },

  name: {
    fontFamily: SERIF,
    fontSize: 17,
    fontWeight: "bold",
    color: COR.marinho,
    marginTop: 2,
  },

  dataBox: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: COR.fundo,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 8,
  },

  data: {
    fontSize: 12,
    fontWeight: "600",
    color: COR.azul,
  },

  rodape: {
    textAlign: "center",
    color: COR.suave,
    fontSize: 11,
    marginTop: 12,
  },
});