import Feather from "@expo/vector-icons/Feather";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import Voltar from "../../components/voltar";

const COR = {
  marinho: "#1B3A57",
  primaria: "#244A69",
  azul: "#3d6b8e",
  claro: "#EAF3FA",
  borda: "#C9DAE8",
  fundo: "#DCEAF5",
  texto: "#1F3345",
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

export default function Turma() {
  const [curso, setCurso] = useState("");
  const [turma, setTurma] = useState("");
  const [pesquisa, setPesquisa] = useState("");

  const alunos = [
    {
      nome: "João Silva",
      curso: "Informática",
      turma: "3º Ano",
    },
    {
      nome: "Maria Souza",
      curso: "Informática",
      turma: "2º Ano",
    },
    {
      nome: "Pedro Santos",
      curso: "Informática",
      turma: "1º Ano",
    },
    {
      nome: "Ana Clara",
      curso: "ADS",
      turma: "2º Ano",
    },
    {
      nome: "Lucas Alves",
      curso: "ADS",
      turma: "3º Ano",
    },
    {
      nome: "Carlos Lima",
      curso: "Energias Renováveis",
      turma: "1º Ano A",
    },
    {
      nome: "Vitória Costa",
      curso: "Energias Renováveis",
      turma: "2º Ano B",
    },
    {
      nome: "Gabriel Souza",
      curso: "Energias Renováveis",
      turma: "3º Ano A",
    },
  ];

  const alunosFiltrados = alunos.filter((aluno) => {
    const filtroNome = aluno.nome
      .toLowerCase()
      .includes(pesquisa.toLowerCase());

    const filtroCurso = curso === "" || aluno.curso === curso;

    const filtroTurma = turma === "" || aluno.turma === turma;

    return filtroNome && filtroCurso && filtroTurma;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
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
            {alunosFiltrados.length === 1 ? "aluno" : "alunos"}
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

      {/* Filtros */}
      <View style={styles.filtros}>
        <View style={styles.filtroColuna}>
          <Text style={styles.rotuloFiltro}>CURSO</Text>
          <View style={styles.pickerBox}>
            <Picker
              selectedValue={curso}
              onValueChange={setCurso}
              style={styles.picker}
              dropdownIconColor={COR.primaria}
            >
              <Picker.Item label="Todos" value="" />
              <Picker.Item label="Informática" value="Informática" />
              <Picker.Item label="ADS" value="ADS" />
              <Picker.Item
                label="Energias Renováveis"
                value="Energias Renováveis"
              />
            </Picker>
          </View>
        </View>

        <View style={styles.filtroColuna}>
          <Text style={styles.rotuloFiltro}>TURMA</Text>
          <View style={styles.pickerBox}>
            <Picker
              selectedValue={turma}
              onValueChange={setTurma}
              style={styles.picker}
              dropdownIconColor={COR.primaria}
            >
              <Picker.Item label="Todas" value="" />

              <Picker.Item label="1º Ano" value="1º Ano" />
              <Picker.Item label="2º Ano" value="2º Ano" />
              <Picker.Item label="3º Ano" value="3º Ano" />

              <Picker.Item label="1º Ano A" value="1º Ano A" />
              <Picker.Item label="1º Ano B" value="1º Ano B" />
              <Picker.Item label="2º Ano A" value="2º Ano A" />
              <Picker.Item label="2º Ano B" value="2º Ano B" />
              <Picker.Item label="3º Ano A" value="3º Ano A" />
              <Picker.Item label="3º Ano B" value="3º Ano B" />
            </Picker>
          </View>
        </View>
      </View>

      {/* Lista */}
      {alunosFiltrados.length === 0 && (
        <View style={styles.vazioBox}>
          <View style={styles.vazioIcone}>
            <Feather name="inbox" size={26} color={COR.placeholder} />
          </View>
          <Text style={styles.vazioTitulo}>Nenhum aluno encontrado</Text>
          <Text style={styles.vazio}>
            Ajuste a pesquisa ou os filtros para ver outros alunos.
          </Text>
        </View>
      )}

      {alunosFiltrados.map((aluno) => (
        <TouchableOpacity
          key={aluno.nome}
          style={styles.card}
          activeOpacity={0.75}
          onPress={() => router.push("./perfilAluno")}
        >
          <View style={styles.avatarAnel}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>{iniciais(aluno.nome)}</Text>
            </View>
          </View>

          <View style={styles.info}>
            <Text style={styles.nome}>{aluno.nome}</Text>

            <View style={styles.tag}>
              <Text style={styles.tagTexto}>
                {aluno.curso} · {aluno.turma}
              </Text>
            </View>

            <View style={styles.statusLinha}>
              <View style={styles.statusPonto} />
              <Text style={styles.status}>Em acompanhamento</Text>
            </View>
          </View>

          <Feather name="chevron-right" size={22} color={COR.placeholder} />
        </TouchableOpacity>
      ))}

      <Text style={styles.rodape}>
        PSIF · Plataforma de Suporte Psicopedagógico
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COR.fundo,
  },

  content: {
    padding: 20,
    paddingBottom: 32,
  },

  /* Cabeçalho */
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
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

  /* Pesquisa */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COR.branco,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    paddingHorizontal: 12,
    marginBottom: 16,
  },

  search: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 15,
    color: COR.texto,
  },

  /* Filtros */
  filtros: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },

  filtroColuna: {
    flex: 1,
  },

  rotuloFiltro: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: COR.suave,
    marginBottom: 6,
  },

  pickerBox: {
    backgroundColor: COR.branco,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    overflow: "hidden",
  },

  picker: {
    color: COR.primaria,
  },

  /* Cards */
  card: {
    backgroundColor: COR.branco,
    padding: 14,
    borderRadius: 18,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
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

  avatarAnel: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COR.marinho,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarTexto: {
    fontFamily: SERIF,
    color: COR.branco,
    fontWeight: "bold",
    fontSize: 18,
  },

  info: {
    flex: 1,
  },

  nome: {
    fontFamily: SERIF,
    fontSize: 18,
    fontWeight: "bold",
    color: COR.marinho,
  },

  tag: {
    alignSelf: "flex-start",
    marginTop: 5,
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

  statusLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },

  statusPonto: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2E9E6B",
  },

  status: {
    fontSize: 12,
    fontWeight: "600",
    color: COR.primaria,
  },

  /* Estado vazio */
  vazioBox: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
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
    marginTop: 18,
  },
});