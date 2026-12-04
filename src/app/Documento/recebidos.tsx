import Feather from "@expo/vector-icons/Feather";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { supabase } from "../../../lib/supabase";
import Voltar from "../../components/voltar";

type Encaminhamento = {
  id: number | string;
  id_aluno: string;
  motivo: string | null;
  urgencia: string | null;
  status: string | null;
  data_hora: string | null;
};

const COR = {
  marinho: "#244A69",
  azul: "#3d6b8e",
  fundo: "#DCEAF5",
  claro: "#EAF3FA",
  borda: "#C9DAE8",
  texto: "#1F3345",
  suave: "#5F7D95",
  placeholder: "#8AA4BA",
  branco: "#FFFFFF",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

const URGENCIA_ESTILO: Record<
  string,
  { rotulo: string; cor: string; fundo: string }
> = {
  baixa: { rotulo: "Baixa", cor: "#2E7D5B", fundo: "#E6F4EC" },
  media: { rotulo: "Média", cor: "#A66B00", fundo: "#FCF1DC" },
  alta: { rotulo: "Alta", cor: "#B3261E", fundo: "#FDECEA" },
};

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

function formatarData(valor: string | null) {
  if (!valor) return "";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "";
  return (
    data.toLocaleDateString("pt-BR") +
    " às " +
    data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );
}

export default function EncaminhamentosRecebidos() {
  const [itens, setItens] = useState<Encaminhamento[]>([]);
  const [nomes, setNomes] = useState<Record<string, string>>({});
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [somentePendentes, setSomentePendentes] = useState(true);

  const carregar = useCallback(async (mostrarLoading = true) => {
    if (mostrarLoading) setCarregando(true);

    const [resEnc, resAlunos] = await Promise.all([
      supabase
        .from("encaminhamento")
        .select("*")
        .order("data_hora", { ascending: false }),
      supabase.from("alunos").select("*"),
    ]);

    if (resEnc.error) {
      console.log("Erro ao carregar encaminhamentos:", resEnc.error.message);
    } else {
      setItens((resEnc.data ?? []) as Encaminhamento[]);
    }

    const mapa: Record<string, string> = {};
    (resAlunos.data ?? []).forEach((a: any) => {
      const matricula = a.matricula ?? a["matrícula"];
      if (matricula !== undefined && matricula !== null) {
        mapa[String(matricula)] = a.nome ?? "";
      }
    });
    setNomes(mapa);

    setCarregando(false);
  }, []);

  // Busca ao abrir a tela e atualiza sozinho quando chega algo novo
  useFocusEffect(
    useCallback(() => {
      carregar();

      const canal = supabase
        .channel("encaminhamentos-recebidos")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "encaminhamento" },
          () => carregar(false),
        )
        .subscribe();

      return () => {
        supabase.removeChannel(canal);
      };
    }, [carregar]),
  );

  async function puxarParaAtualizar() {
    setAtualizando(true);
    await carregar(false);
    setAtualizando(false);
  }

  const lista = somentePendentes
    ? itens.filter((i) => (i.status ?? "pendente") === "pendente")
    : itens;

  function abrirAluno(alunoId: string) {
    router.push({
      pathname: "/Aluno/perfilAluno",
      params: { alunoId },
    } as never);
  }

  return (
    <View style={styles.container}>
      <Voltar />

      <View style={styles.hero}>
        <View style={styles.heroIcone}>
          <Feather name="inbox" size={20} color={COR.branco} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Encaminhamentos</Text>
          <Text style={styles.heroSub}>
            {lista.length} {lista.length === 1 ? "registro" : "registros"}
          </Text>
        </View>
      </View>

      <View style={styles.filtros}>
        <TouchableOpacity
          style={[styles.filtro, somentePendentes && styles.filtroAtivo]}
          onPress={() => setSomentePendentes(true)}
        >
          <Text
            style={[
              styles.filtroTexto,
              somentePendentes && styles.filtroTextoAtivo,
            ]}
          >
            Pendentes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filtro, !somentePendentes && styles.filtroAtivo]}
          onPress={() => setSomentePendentes(false)}
        >
          <Text
            style={[
              styles.filtroTexto,
              !somentePendentes && styles.filtroTextoAtivo,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={puxarParaAtualizar}
            tintColor={COR.marinho}
            colors={[COR.marinho]}
          />
        }
      >
        {carregando && (
          <ActivityIndicator
            size="large"
            color={COR.marinho}
            style={{ marginTop: 24 }}
          />
        )}

        {!carregando && lista.length === 0 && (
          <View style={styles.vazioBox}>
            <Feather name="inbox" size={36} color={COR.placeholder} />
            <Text style={styles.vazio}>Nenhum encaminhamento por aqui.</Text>
          </View>
        )}

        {!carregando &&
          lista.map((item) => {
            const nome = nomes[String(item.id_aluno)] || "Aluno " + item.id_aluno;
            const urg =
              URGENCIA_ESTILO[(item.urgencia ?? "media").toLowerCase()] ??
              URGENCIA_ESTILO.media;

            return (
              <TouchableOpacity
                key={String(item.id)}
                style={styles.card}
                activeOpacity={0.75}
                onPress={() => abrirAluno(String(item.id_aluno))}
              >
                <View style={styles.cardTopo}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarTexto}>{iniciais(nome)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nome}>{nome}</Text>
                    <Text style={styles.data}>
                      {formatarData(item.data_hora)}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: urg.fundo }]}>
                    <Text style={[styles.badgeTexto, { color: urg.cor }]}>
                      {urg.rotulo}
                    </Text>
                  </View>
                </View>

                <Text style={styles.motivo}>{item.motivo ?? "Sem motivo"}</Text>

                <View style={styles.statusLinha}>
                  <Feather name="clock" size={13} color={COR.suave} />
                  <Text style={styles.status}>
                    {item.status ?? "pendente"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COR.fundo,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COR.marinho,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  heroIcone: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },
  titulo: {
    fontFamily: SERIF,
    fontSize: 20,
    fontWeight: "bold",
    color: COR.branco,
  },
  heroSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 },
  filtros: { flexDirection: "row", gap: 8, marginBottom: 10 },
  filtro: {
    backgroundColor: COR.branco,
    borderWidth: 1,
    borderColor: COR.marinho,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  filtroAtivo: { backgroundColor: COR.marinho },
  filtroTexto: { color: COR.marinho, fontWeight: "bold", fontSize: 13 },
  filtroTextoAtivo: { color: COR.branco },
  lista: { paddingBottom: 20 },
  card: {
    backgroundColor: COR.branco,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COR.borda,
    borderLeftWidth: 5,
    borderLeftColor: COR.marinho,
  },
  cardTopo: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTexto: { color: COR.marinho, fontWeight: "bold", fontSize: 13 },
  nome: {
    fontFamily: SERIF,
    fontSize: 16,
    fontWeight: "bold",
    color: COR.marinho,
  },
  data: { fontSize: 11, color: COR.suave, marginTop: 1 },
  badge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  badgeTexto: { fontSize: 12, fontWeight: "bold" },
  motivo: { fontSize: 14, color: COR.texto, marginTop: 10, lineHeight: 20 },
  statusLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  status: { fontSize: 12, color: COR.suave, textTransform: "capitalize" },
  vazioBox: { alignItems: "center", gap: 10, marginTop: 36 },
  vazio: { color: COR.suave, textAlign: "center" },
});