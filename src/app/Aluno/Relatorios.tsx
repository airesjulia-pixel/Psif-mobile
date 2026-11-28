import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { supabase } from "../../../lib/supabase";
import Voltar from "../../components/voltar";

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

type Relatorio = {
  id: number;
  data_hora: string;
  progresso: string | null;
  dificuldades: string | null;
  recomendacoes: string | null;
};

// "40", "40%" -> 40 | texto livre ("Bom") -> null
function progressoNumerico(valor: string | null): number | null {
  if (!valor) return null;
  const n = parseInt(valor.replace("%", "").trim(), 10);
  return isNaN(n) ? null : Math.min(100, Math.max(0, n));
}

export default function Relatorios() {
  // id do aluno = matrícula (mesmo valor de alunos.matricula)
  const { id } = useLocalSearchParams<{ id: string }>();
  const [lista, setLista] = useState<Relatorio[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setErro(null);
    const { data, error } = await supabase
      .from("relatorio")
      .select("id, data_hora, progresso, dificuldades, recomendacoes")
      .eq("id_aluno", id)
      .order("data_hora", { ascending: false });

    if (error) setErro("Não foi possível carregar os relatórios.");
    else setLista(data ?? []);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setCarregando(true);
      carregar().finally(() => setCarregando(false));
    }, [carregar]),
  );

  async function aoAtualizar() {
    setAtualizando(true);
    await carregar();
    setAtualizando(false);
  }

  return (
    <View style={styles.container}>
      <Voltar />

      {/* Cabeçalho */}
      <View style={styles.hero}>
        <View style={styles.heroIcone}>
          <FontAwesome5 name="chart-bar" size={20} color={COR.branco} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Relatórios</Text>
          <Text style={styles.subtitulo}>
            {carregando
              ? "Carregando..."
              : `${lista.length} ${lista.length === 1 ? "relatório" : "relatórios"} de acompanhamento`}
          </Text>
        </View>
      </View>

      {carregando ? (
        <ActivityIndicator color={COR.primaria} style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={aoAtualizar}
              tintColor={COR.primaria}
              colors={[COR.primaria]}
            />
          }
          ListEmptyComponent={
            <View style={styles.vazioBox}>
              <View style={styles.vazioIcone}>
                <FontAwesome5
                  name={erro ? "exclamation-triangle" : "file-alt"}
                  size={24}
                  color={COR.placeholder}
                />
              </View>
              <Text style={styles.vazioTitulo}>
                {erro ? "Algo deu errado" : "Sem relatórios"}
              </Text>
              <Text style={styles.vazio}>
                {erro ?? "Nenhum relatório disponível ainda."}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const pct = progressoNumerico(item.progresso);
            return (
              <View style={styles.card}>
                <View style={styles.cardTopo}>
                  <Text style={styles.cardTitulo}>Relatório</Text>
                  <View style={styles.dataBox}>
                    <FontAwesome5
                      name="calendar-alt"
                      size={11}
                      color={COR.azul}
                    />
                    <Text style={styles.data}>
                      {new Date(item.data_hora).toLocaleDateString("pt-BR")}
                    </Text>
                  </View>
                </View>

                {pct !== null ? (
                  <View style={styles.progressoBox}>
                    <View style={styles.progressoCabecalho}>
                      <Text style={styles.rotulo}>PROGRESSO</Text>
                      <Text style={styles.progressoValor}>{pct}%</Text>
                    </View>
                    <View style={styles.barraFundo}>
                      <View style={[styles.barra, { width: `${pct}%` }]} />
                    </View>
                  </View>
                ) : item.progresso ? (
                  <View style={styles.progressoBox}>
                    <Text style={styles.rotulo}>PROGRESSO</Text>
                    <Text style={styles.progressoTexto}>{item.progresso}</Text>
                  </View>
                ) : null}

                {item.dificuldades ? (
                  <View style={styles.bloco}>
                    <View style={styles.blocoCabecalho}>
                      <FontAwesome5
                        name="exclamation-circle"
                        size={12}
                        color={COR.azul}
                      />
                      <Text style={styles.rotulo}>DIFICULDADES</Text>
                    </View>
                    <Text style={styles.texto}>{item.dificuldades}</Text>
                  </View>
                ) : null}

                {item.recomendacoes ? (
                  <View style={styles.bloco}>
                    <View style={styles.blocoCabecalho}>
                      <FontAwesome5
                        name="lightbulb"
                        size={12}
                        color={COR.azul}
                      />
                      <Text style={styles.rotulo}>RECOMENDAÇÕES</Text>
                    </View>
                    <Text style={styles.texto}>{item.recomendacoes}</Text>
                  </View>
                ) : null}
              </View>
            );
          }}
        />
      )}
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
    paddingBottom: 12,
  },

  /* Cards */
  card: {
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

  cardTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  cardTitulo: {
    fontFamily: SERIF,
    fontSize: 18,
    fontWeight: "bold",
    color: COR.marinho,
  },

  dataBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COR.claro,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },

  data: {
    fontSize: 12,
    fontWeight: "600",
    color: COR.azul,
  },

  /* Progresso */
  progressoBox: {
    marginTop: 14,
    backgroundColor: COR.claro,
    borderRadius: 14,
    padding: 12,
  },

  progressoCabecalho: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },

  progressoValor: {
    fontFamily: SERIF,
    fontSize: 22,
    fontWeight: "bold",
    color: COR.marinho,
  },

  progressoTexto: {
    fontFamily: SERIF,
    fontSize: 16,
    fontWeight: "bold",
    color: COR.marinho,
    marginTop: 4,
  },

  barraFundo: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COR.branco,
    marginTop: 8,
    overflow: "hidden",
  },

  barra: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COR.primaria,
  },

  /* Blocos de texto */
  bloco: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E3EDF5",
  },

  blocoCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },

  rotulo: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
  },

  texto: {
    fontSize: 14,
    lineHeight: 21,
    color: "#3F4D5C",
  },

  /* Estado vazio */
  vazioBox: {
    alignItems: "center",
    marginTop: 36,
    gap: 8,
    paddingHorizontal: 20,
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
    lineHeight: 20,
  },
});