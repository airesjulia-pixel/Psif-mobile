import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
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

type IconeNome = React.ComponentProps<typeof FontAwesome5>["name"];

type ItemCardProps = {
  icone: IconeNome;
  titulo: string;
  descricao?: string;
  onPress?: () => void;
};

function ItemCard({ icone, titulo, descricao, onPress }: ItemCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressionado]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={titulo}
    >
      <View style={styles.iconeBox}>
        <FontAwesome5 name={icone} size={17} color={COR.primaria} />
      </View>

      <View style={styles.cardInfo}>
        <Text style={styles.cardTexto}>{titulo}</Text>
        {descricao && <Text style={styles.cardDescricao}>{descricao}</Text>}
      </View>

      <View style={styles.seta}>
        <FontAwesome5 name="chevron-right" size={12} color={COR.azul} />
      </View>
    </Pressable>
  );
}

export default function PerfilAluno() {
  const { alunoId } = useLocalSearchParams<{ alunoId: string }>();
  const router = useRouter();

  const [aluno, setAluno] = useState<Aluno | undefined>();
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      const resultado = await carregarAluno(String(alunoId));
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

  const irPara = (tela: string) =>
    router.push({
      pathname: `/Aluno/${tela}` as any,
      params: { alunoId },
    });

  if (carregando) {
    return (
      <View style={styles.container}>
        <Voltar />
        <View style={styles.vazioBox}>
          <ActivityIndicator size="large" color={COR.primaria} />
        </View>
      </View>
    );
  }

  if (!aluno) {
    return (
      <View style={styles.container}>
        <Voltar />
        <View style={styles.vazioBox}>
          <View style={styles.vazioIcone}>
            <FontAwesome5
              name="user-slash"
              size={24}
              color={COR.placeholder}
            />
          </View>
          <Text style={styles.vazioTitulo}>Aluno não encontrado</Text>
          <Text style={styles.vazio}>
            Não foi possível localizar o perfil deste aluno.
          </Text>
        </View>
      </View>
    );
  }

  const sufixoEtapa = aluno.curso === "ADS" ? "º período" : "º ano";

  return (
    <View style={styles.container}>
      <Voltar />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudo}
      >
        {/* Cabeçalho do aluno */}
        <View style={styles.cabecalho}>
          <View style={styles.avatarAnel}>
            <View style={styles.avatar}>
              <FontAwesome5 name="user-graduate" size={28} color={COR.branco} />
            </View>
          </View>

          <Text style={styles.rotuloPerfil}>PERFIL DO ALUNO</Text>
          <Text style={styles.nome}>{aluno.nome}</Text>

          <View style={styles.tags}>
            <View style={styles.tag}>
              <FontAwesome5 name="book" size={11} color={COR.branco} />
              <Text style={styles.tagTexto}>{String(aluno.curso)}</Text>
            </View>
            <View style={styles.tag}>
              <FontAwesome5 name="layer-group" size={11} color={COR.branco} />
              <Text
                style={styles.tagTexto}
              >{`${aluno.etapa}${sufixoEtapa}`}</Text>
            </View>
          </View>
        </View>

        {/* Acompanhamento */}
        <View style={styles.secaoLinha}>
          <View style={styles.secaoBarra} />
          <Text style={styles.rotuloSecao}>ACOMPANHAMENTO</Text>
        </View>

        <ItemCard
          icone="file-alt"
          titulo="Dados do aluno"
          descricao="Informações cadastrais"
          onPress={() => irPara("DadosAluno")}
        />
        <ItemCard
          icone="chart-bar"
          titulo="Relatórios"
          descricao="Evolução e progresso"
          onPress={() => irPara("Relatorios")}
        />
        <ItemCard
          icone="history"
          titulo="Histórico"
          descricao="Registros anteriores"
          onPress={() => irPara("historico")}
        />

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
    backgroundColor: COR.fundo,
    padding: 20,
  },

  conteudo: {
    paddingBottom: 30,
  },

  /* Cabeçalho */
  cabecalho: {
    backgroundColor: COR.marinho,
    borderRadius: 22,
    paddingVertical: 24,
    paddingHorizontal: 22,
    alignItems: "center",
    marginBottom: 24,
    borderBottomWidth: 4,
    borderBottomColor: COR.dourado,
    elevation: 5,
    shadowColor: COR.marinho,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  avatarAnel: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },

  rotuloPerfil: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: "rgba(255,255,255,0.7)",
  },

  nome: {
    fontFamily: SERIF,
    fontSize: 25,
    fontWeight: "bold",
    color: COR.branco,
    textAlign: "center",
    marginTop: 4,
  },

  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },

  tagTexto: {
    color: COR.branco,
    fontSize: 13,
    fontWeight: "600",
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

  rotuloSecao: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
  },

  /* Cards */
  card: {
    width: "100%",
    backgroundColor: COR.branco,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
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

  cardPressionado: {
    opacity: 0.75,
  },

  iconeBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  cardInfo: {
    flex: 1,
  },

  cardTexto: {
    fontFamily: SERIF,
    fontSize: 17,
    fontWeight: "bold",
    color: COR.marinho,
  },

  cardDescricao: {
    fontSize: 13,
    color: COR.azul,
    marginTop: 2,
  },

  seta: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Estados */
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