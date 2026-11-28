import Feather from "@expo/vector-icons/Feather";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Voltar from "@/components/voltar";
import { Aluno, carregarAluno } from "@/data/aluno";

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

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

function Campo({
  icone,
  rotulo,
  valor,
}: {
  icone: React.ComponentProps<typeof Feather>["name"];
  rotulo: string;
  valor: string;
}) {
  return (
    <View style={styles.campo}>
      <View style={styles.campoIcone}>
        <Feather name={icone} size={16} color={COR.primaria} />
      </View>
      <View style={styles.campoTextos}>
        <Text style={styles.rotulo}>{rotulo}</Text>
        <Text style={styles.valor}>{valor}</Text>
      </View>
    </View>
  );
}

export default function DadosAluno() {
  const params = useLocalSearchParams();
  const alunoId = Array.isArray(params.alunoId)
    ? params.alunoId[0]
    : (params.alunoId as string | undefined);

  const [aluno, setAluno] = useState<Aluno | undefined>();
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!alunoId) {
        setAluno(undefined);
        setCarregando(false);
        return;
      }

      setCarregando(true);
      const resultado = await carregarAluno(alunoId);
      if (ativo) {
        setAluno(resultado);
        setCarregando(false);
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [alunoId]);

  const nome = String(aluno?.nome ?? "");
  const curso = String(aluno?.curso || "-");
  const etapa = aluno?.etapa
    ? `${aluno.etapa}${aluno.curso === "ADS" ? "º período" : "º ano"}`
    : "-";

  return (
    <View style={styles.container}>
      <Voltar />

      {carregando ? (
        <ActivityIndicator
          size="large"
          color={COR.primaria}
          style={styles.carregando}
        />
      ) : !aluno ? (
        <View style={styles.vazioBox}>
          <View style={styles.vazioIcone}>
            <Feather name="user-x" size={26} color={COR.placeholder} />
          </View>
          <Text style={styles.vazioTitulo}>Aluno não encontrado</Text>
          <Text style={styles.vazio}>
            Não foi possível localizar os dados deste aluno.
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Cabeçalho do aluno */}
          <View style={styles.hero}>
            <View style={styles.avatarAnel}>
              <View style={styles.avatar}>
                <Text style={styles.avatarTexto}>{iniciais(nome)}</Text>
              </View>
            </View>

            <View style={styles.heroInfo}>
              <Text style={styles.heroRotulo}>DADOS DO ALUNO</Text>
              <Text style={styles.heroNome} numberOfLines={2}>
                {nome || "-"}
              </Text>
              <View style={styles.heroTag}>
                <Text style={styles.heroTagTexto}>
                  {curso} · {etapa}
                </Text>
              </View>
            </View>
          </View>

          {/* Ficha */}
          <View style={styles.secaoLinha}>
            <View style={styles.secaoBarra} />
            <Text style={styles.secaoTitulo}>FICHA CADASTRAL</Text>
          </View>

          <Campo
            icone="hash"
            rotulo="MATRÍCULA"
            valor={String(aluno.id ?? "-")}
          />
          <Campo icone="user" rotulo="NOME" valor={nome || "-"} />
          <Campo icone="book-open" rotulo="CURSO" valor={curso} />
          <Campo icone="layers" rotulo="ETAPA" valor={etapa} />

          <Text style={styles.rodape}>
            PSIF · Plataforma de Suporte Psicopedagógico
          </Text>
        </ScrollView>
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

  content: {
    paddingBottom: 24,
  },

  carregando: {
    marginTop: 40,
  },

  /* Cabeçalho */
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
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

  avatarAnel: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarTexto: {
    fontFamily: SERIF,
    fontSize: 22,
    fontWeight: "bold",
    color: COR.branco,
  },

  heroInfo: {
    flex: 1,
  },

  heroRotulo: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: "rgba(255,255,255,0.7)",
  },

  heroNome: {
    fontFamily: SERIF,
    fontSize: 21,
    fontWeight: "bold",
    color: COR.branco,
    marginTop: 3,
  },

  heroTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 8,
  },

  heroTagTexto: {
    fontSize: 12,
    fontWeight: "600",
    color: COR.branco,
  },

  /* Seção */
  secaoLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },

  secaoBarra: {
    width: 18,
    height: 3,
    borderRadius: 2,
    backgroundColor: COR.dourado,
  },

  secaoTitulo: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
  },

  /* Campos */
  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.branco,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    borderLeftWidth: 5,
    borderLeftColor: COR.primaria,
    elevation: 2,
    shadowColor: COR.primaria,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  campoIcone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  campoTextos: {
    flex: 1,
  },

  rotulo: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
  },

  valor: {
    fontFamily: SERIF,
    fontSize: 17,
    color: COR.marinho,
    marginTop: 3,
    fontWeight: "bold",
  },

  /* Estado vazio */
  vazioBox: {
    alignItems: "center",
    marginTop: 48,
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

  rodape: {
    textAlign: "center",
    color: COR.suave,
    fontSize: 11,
    marginTop: 22,
  },
});