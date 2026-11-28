import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import Voltar from "@/components/voltar";
import { Aluno, CURSOS, carregarAlunos, filtrarAlunos } from "@/data/aluno";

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

function etapasDoCurso(curso: string) {
  if (curso === "ADS") {
    return { rotulo: "º período", total: 6 };
  }
  return { rotulo: "º ano", total: 3 };
}

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

export default function Alunos() {
  const [cursoSelecionado, setCursoSelecionado] = useState<string>(CURSOS[0]);
  const [etapaSelecionada, setEtapaSelecionada] = useState<number>(1);
  const [pesquisa, setPesquisa] = useState("");

  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      const lista = await carregarAlunos();
      if (ativo) {
        setAlunos(lista);
        setCarregando(false);
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, []);

  const etapas = etapasDoCurso(cursoSelecionado);

  const alunosFiltrados = filtrarAlunos(alunos, {
    curso: cursoSelecionado,
    etapa: etapaSelecionada,
    pesquisa,
  });

  function selecionarCurso(curso: string) {
    setCursoSelecionado(curso);
    setEtapaSelecionada(1); // sempre começa no 1º ano/período
  }

  function abrirAluno(alunoId: string) {
    router.push({
      pathname: "/Aluno/perfilAluno",
      params: { alunoId },
    } as never);
  }

  return (
    <View style={styles.container}>
      <Voltar />

      {/* Cabeçalho */}
      <View style={styles.hero}>
        <View style={styles.heroIcone}>
          <Feather name="users" size={20} color={COR.branco} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Meus Alunos</Text>
          <Text style={styles.subtitle}>
            {alunosFiltrados.length}{" "}
            {alunosFiltrados.length === 1 ? "aluno" : "alunos"} ·{" "}
            {cursoSelecionado} · {etapaSelecionada}
            {etapas.rotulo}
          </Text>
        </View>
      </View>

      {/* Pesquisa */}
      <View style={styles.searchBox}>
        <Feather name="search" size={16} color={COR.placeholder} />
        <TextInput
          style={styles.search}
          placeholder="Pesquisar aluno pelo nome"
          placeholderTextColor={COR.placeholder}
          value={pesquisa}
          onChangeText={setPesquisa}
        />
        {pesquisa.length > 0 && (
          <TouchableOpacity
            onPress={() => setPesquisa("")}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Limpar pesquisa"
          >
            <Feather name="x" size={16} color={COR.suave} />
          </TouchableOpacity>
        )}
      </View>

      {/* Curso */}
      <Text style={styles.rotuloFiltro}>Curso</Text>
      <View style={styles.cursos}>
        {CURSOS.map((curso) => {
          const ativo = cursoSelecionado === curso;
          return (
            <TouchableOpacity
              key={curso}
              testID={`curso-${curso}`}
              style={[styles.botao, ativo && styles.botaoAtivo]}
              onPress={() => selecionarCurso(curso)}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
            >
              <Text style={[styles.botaoTexto, ativo && styles.botaoTextoAtivo]}>
                {curso}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Etapa */}
      <Text style={styles.rotuloFiltro}>
        {cursoSelecionado === "ADS" ? "Período" : "Ano"}
      </Text>
      <View style={styles.etapas}>
        {Array.from({ length: etapas.total }, (_, i) => i + 1).map((n) => {
          const ativo = etapaSelecionada === n;
          return (
            <TouchableOpacity
              key={n}
              style={[styles.etapa, ativo && styles.etapaAtiva]}
              onPress={() => setEtapaSelecionada(n)}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
            >
              <Text style={[styles.etapaTexto, ativo && styles.etapaTextoAtivo]}>
                {n}
                {etapas.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Lista */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      >
        {carregando && (
          <ActivityIndicator
            size="large"
            color={COR.primaria}
            style={styles.carregando}
          />
        )}

        {!carregando && alunosFiltrados.length === 0 && (
          <View style={styles.vazioBox}>
            <Feather name="inbox" size={36} color={COR.placeholder} />
            <Text style={styles.vazio}>Nenhum aluno encontrado.</Text>
          </View>
        )}

        {!carregando &&
          alunosFiltrados.map((aluno) => (
            <TouchableOpacity
              key={aluno.id}
              style={styles.card}
              activeOpacity={0.75}
              onPress={() => abrirAluno(aluno.id)}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarTexto}>{iniciais(aluno.nome)}</Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.nome}>{aluno.nome}</Text>
                <View style={styles.tag}>
                  <Text style={styles.tagTexto}>
                    {aluno.curso} · {aluno.etapa}
                    {aluno.curso === "ADS" ? "º período" : "º ano"}
                  </Text>
                </View>
              </View>

              <Feather name="chevron-right" size={22} color={COR.placeholder} />
            </TouchableOpacity>
          ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COR.fundo,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },

  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderBottomWidth: 3,
    borderBottomColor: COR.dourado,
    elevation: 4,
    shadowColor: COR.marinho,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  heroIcone: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontFamily: SERIF,
    fontSize: 23,
    fontWeight: "bold",
    color: COR.branco,
  },

  subtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 3,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COR.branco,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  search: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1F3345",
  },

  rotuloFiltro: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: COR.suave,
    marginBottom: 6,
  },

  cursos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },

  botao: {
    backgroundColor: COR.branco,
    borderWidth: 1,
    borderColor: COR.primaria,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 18,
  },

  botaoAtivo: {
    backgroundColor: COR.primaria,
  },

  botaoTexto: {
    color: COR.primaria,
    fontWeight: "bold",
    fontSize: 13,
  },

  botaoTextoAtivo: {
    color: COR.branco,
  },

  etapas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },

  etapa: {
    backgroundColor: COR.claro,
    borderWidth: 1,
    borderColor: COR.azul,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },

  etapaAtiva: {
    backgroundColor: COR.azul,
  },

  etapaTexto: {
    color: COR.azul,
    fontWeight: "600",
    fontSize: 12,
  },

  etapaTextoAtivo: {
    color: COR.branco,
  },

  lista: {
    paddingBottom: 12,
  },

  card: {
    backgroundColor: COR.branco,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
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

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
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

  nome: {
    fontFamily: SERIF,
    fontSize: 16,
    fontWeight: "bold",
    color: COR.primaria,
  },

  tag: {
    alignSelf: "flex-start",
    marginTop: 4,
    backgroundColor: COR.fundo,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  tagTexto: {
    color: COR.azul,
    fontSize: 12,
    fontWeight: "600",
  },

  vazioBox: {
    alignItems: "center",
    gap: 10,
    marginTop: 36,
  },

  vazio: {
    color: COR.suave,
    textAlign: "center",
  },

  carregando: {
    marginTop: 24,
  },
});