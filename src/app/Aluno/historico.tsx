import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import Voltar from "@/components/voltar";

// DADOS DE EXEMPLO: troque pelos reais depois
const REGISTROS = [
  { id: "1", titulo: "Atendimento psicopedagógico", data: "10/08/2026", descricao: "Conversa sobre dificuldades de atenção." },
  { id: "2", titulo: "Reunião com responsáveis", data: "25/06/2026", descricao: "Alinhamento do plano de acompanhamento." },
  { id: "3", titulo: "Primeiro atendimento", data: "02/03/2026", descricao: "Avaliação inicial do aluno." },
];

export default function Historico() {
  return (
    <View style={styles.container}>
      <Voltar />
      <Text style={styles.titulo}>Histórico</Text>

      <FlatList
        data={REGISTROS}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhum registro anterior.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.linha}>
            <View style={styles.marcador}>
              <FontAwesome5 name="history" size={12} color="#fff" />
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>{item.titulo}</Text>
              <Text style={styles.data}>{item.data}</Text>
              <Text style={styles.descricao}>{item.descricao}</Text>
            </View>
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
  linha: { flexDirection: "row", gap: 12, marginBottom: 12 },
  marcador: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#244A69",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
  },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#244A69",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardTitulo: { fontSize: 15, fontWeight: "bold", color: "#244A69" },
  data: { fontSize: 12, color: "#3d6b8e", marginTop: 2 },
  descricao: { fontSize: 14, color: "#244A69", marginTop: 6 },
  vazio: { color: "#666", textAlign: "center", marginTop: 30 },
});