import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";

import { Aluno, carregarAluno } from "@/data/aluno";
import Voltar from "@/components/voltar";

function Campo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={styles.valor}>{valor}</Text>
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

  return (
    <View style={styles.container}>
      <Voltar />
      <Text style={styles.titulo}>Dados do aluno</Text>

      {carregando ? (
        <ActivityIndicator
          size="large"
          color="#244A69"
          style={styles.carregando}
        />
      ) : !aluno ? (
        <Text style={styles.vazio}>Aluno não encontrado.</Text>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Campo rotulo="MATRÍCULA" valor={String(aluno.id ?? "-")} />
          <Campo rotulo="NOME" valor={String(aluno.nome ?? "-")} />
          <Campo rotulo="CURSO" valor={String(aluno.curso || "-")} />
          <Campo rotulo="ETAPA" valor={String(aluno.etapa || "-")} />
        </ScrollView>
      )}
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
  campo: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: "#244A69",
  },
  rotulo: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
    color: "#3d6b8e",
  },
  valor: { fontSize: 16, color: "#244A69", marginTop: 4, fontWeight: "600" },
  vazio: { color: "#666", textAlign: "center", marginTop: 40 },
  carregando: { marginTop: 40 },
});