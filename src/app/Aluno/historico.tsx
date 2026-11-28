import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import React from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";

import Voltar from "@/components/voltar";

const COR = {
  marinho: "#1B3A57",
  primaria: "#244A69",
  azul: "#3d6b8e",
  claro: "#EAF3FA",
  borda: "#C9DAE8",
  fundo: "#DCEAF5",
  suave: "#5F7D95",
  placeholder: "#8AA4BA",
  branco: "#FFFFFF",
  dourado: "#C9A227",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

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

      {/* Cabeçalho */}
      <View style={styles.hero}>
        <View style={styles.heroIcone}>
          <FontAwesome5 name="history" size={20} color={COR.branco} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Histórico</Text>
          <Text style={styles.subtitulo}>
            {REGISTROS.length}{" "}
            {REGISTROS.length === 1 ? "registro" : "registros"} de
            acompanhamento
          </Text>
        </View>
      </View>

      <FlatList
        data={REGISTROS}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <View style={styles.vazioBox}>
            <View style={styles.vazioIcone}>
              <FontAwesome5
                name="folder-open"
                size={24}
                color={COR.placeholder}
              />
            </View>
            <Text style={styles.vazioTitulo}>Sem registros</Text>
            <Text style={styles.vazio}>Nenhum registro anterior.</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const ultimo = index === REGISTROS.length - 1;

          return (
            <View style={styles.linha}>
              {/* Linha do tempo */}
              <View style={styles.trilho}>
                <View style={styles.marcadorAnel}>
                  <View style={styles.marcador}>
                    <FontAwesome5 name="history" size={11} color={COR.branco} />
                  </View>
                </View>
                {!ultimo && <View style={styles.conector} />}
              </View>

              {/* Card */}
              <View style={styles.card}>
                <View style={styles.dataBox}>
                  <FontAwesome5 name="calendar-alt" size={11} color={COR.azul} />
                  <Text style={styles.data}>{item.data}</Text>
                </View>

                <Text style={styles.cardTitulo}>{item.titulo}</Text>
                <Text style={styles.descricao}>{item.descricao}</Text>
              </View>
            </View>
          );
        }}
      />

      <Text style={styles.rodape}>
        PSIF · Plataforma de Suporte Psicopedagógico
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COR.fundo,
    padding: 20,
  },

  /* Cabeçalho */
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 18,
    marginBottom: 22,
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

  titulo: {
    fontFamily: SERIF,
    fontSize: 24,
    fontWeight: "bold",
    color: COR.branco,
  },

  subtitulo: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 3,
  },

  lista: {
    paddingBottom: 8,
  },

  /* Linha do tempo */
  linha: {
    flexDirection: "row",
    gap: 12,
  },

  trilho: {
    alignItems: "center",
    width: 34,
  },

  marcadorAnel: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    backgroundColor: COR.fundo,
  },

  marcador: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COR.marinho,
    alignItems: "center",
    justifyContent: "center",
  },

  conector: {
    flex: 1,
    width: 2,
    backgroundColor: COR.borda,
    marginTop: 2,
    marginBottom: -12,
  },

  /* Card */
  card: {
    flex: 1,
    backgroundColor: COR.branco,
    padding: 16,
    borderRadius: 16,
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

  dataBox: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: COR.claro,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
    marginBottom: 8,
  },

  data: {
    fontSize: 12,
    fontWeight: "600",
    color: COR.azul,
  },

  cardTitulo: {
    fontFamily: SERIF,
    fontSize: 16,
    fontWeight: "bold",
    color: COR.marinho,
  },

  descricao: {
    fontSize: 14,
    lineHeight: 20,
    color: "#3F4D5C",
    marginTop: 6,
  },

  /* Estado vazio */
  vazioBox: {
    alignItems: "center",
    marginTop: 36,
    gap: 8,
  },

  vazioIcone: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COR.branco,
    borderWidth: 1,
    borderColor: COR.borda,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },

  vazioTitulo: {
    fontFamily: SERIF,
    fontSize: 17,
    fontWeight: "bold",
    color: COR.marinho,
  },

  vazio: {
    color: COR.azul,
    textAlign: "center",
  },

  rodape: {
    textAlign: "center",
    color: COR.suave,
    fontSize: 11,
    marginTop: 10,
  },
});