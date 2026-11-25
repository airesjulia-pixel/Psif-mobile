import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import Voltar from "@/components/voltar";

// DADOS DE EXEMPLO: troque pelos reais depois
const RELATORIOS = [
  { id: "1", titulo: "Relatório do 1º bimestre", data: "15/03/2026", progresso: 40 },
  { id: "2", titulo: "Relatório do 2º bimestre", data: "20/05/2026", progresso: 65 },
  { id: "3", titulo: "Relatório do 3º bimestre", data: "12/08/2026", progresso: 80 },
];

export default function Relatorios() {
  return (
    <View style={styles.container}>
      <Voltar />
      <Text style={styles.titulo}>Relatórios</Text>

      <FlatList
        data={RELATORIOS}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhum relatório disponível ainda.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>{item.titulo}</Text>
            <Text style={styles.data}>{item.data}</Text>

            <View style={styles.barraFundo}>
              <View style={[styles.barra, { width: `${item.progresso}%` }]} />
            </View>
            <Text style={styles.progresso}>Progresso: {item.progresso}%</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#DCEAF5", padding: 20 },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#244A69",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: "#244A69",
    elevation: 3,
    shadowColor: "#244A69",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardTitulo: { fontSize: 16, fontWeight: "bold", color: "#244A69" },
  data: { fontSize: 13, color: "#3d6b8e", marginTop: 2 },
  barraFundo: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EAF3FA",
    marginTop: 12,
    overflow: "hidden",
  },
  barra: { height: 8, borderRadius: 4, backgroundColor: "#244A69" },
  progresso: { fontSize: 12, color: "#3d6b8e", marginTop: 6 },
  vazio: { color: "#666", textAlign: "center", marginTop: 30 },
});