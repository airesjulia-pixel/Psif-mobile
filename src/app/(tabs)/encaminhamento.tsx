import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { supabase } from "../../../lib/supabase";
import Voltar from "../../components/voltar";

type Item = {
  id: string; // usado como chave na tela
  idBanco: number | string; // id real da linha no Supabase
  alunoNome: string;
  motivo: string;
  urgencia: string;
  descricao: string;
  professorNome: string;
};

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
  erro: "#B3261E",
  erroFundo: "#FDECEA",
  sucesso: "#2E9E6B",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

// cor de cada urgência (se surgir uma nova, usa a cor padrão)
const CORES_URGENCIA: Record<string, string> = {
  baixa: "#2E9E6B",
  media: "#E0A100",
  alta: "#D64545",
};
const COR_PADRAO = COR.azul;

const ROTULOS_URGENCIA: Record<string, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
};

function rotuloDaUrgencia(urgencia: string) {
  return ROTULOS_URGENCIA[urgencia] ?? urgencia;
}

function validarRetorno(dados: { parecer: string; orientacoes: string }) {
  const problemas: string[] = [];
  if (!dados.parecer.trim()) problemas.push("Informe o parecer.");
  if (!dados.orientacoes.trim()) problemas.push("Informe as orientações.");
  return problemas;
}

export default function EncaminhamentosRecebidos() {
  const [pendentes, setPendentes] = useState<Item[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [parecer, setParecer] = useState("");
  const [orientacoes, setOrientacoes] = useState("");
  const [relatorio, setRelatorio] = useState("");
  const [erros, setErros] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(async (mostrarLoading = true) => {
    if (mostrarLoading) setCarregando(true);

    const [resEnc, resAlunos, resObs, resProf] = await Promise.all([
      supabase
        .from("encaminhamento")
        .select("*")
        .order("data_hora", { ascending: false }),
      supabase.from("alunos").select("*"),
      supabase.from("observacao").select("*"),
      supabase.from("professor").select("*"),
    ]);

    if (resEnc.error) {
      console.log("Erro ao carregar encaminhamentos:", resEnc.error.message);
      setCarregando(false);
      return;
    }

    // matrícula -> nome do aluno
    const nomesAlunos: Record<string, string> = {};
    (resAlunos.data ?? []).forEach((a: any) => {
      const matricula = a.matricula ?? a["matrícula"];
      if (matricula !== undefined && matricula !== null) {
        nomesAlunos[String(matricula)] = a.nome ?? "";
      }
    });

    // matrícula -> nome (ou e-mail) do professor
    const nomesProf: Record<string, string> = {};
    (resProf.data ?? []).forEach((p: any) => {
      const matricula = p.matricula ?? p["matrícula"];
      if (matricula !== undefined && matricula !== null) {
        nomesProf[String(matricula)] = p.nome ?? p.email ?? String(matricula);
      }
    });

    const observacoes = (resObs.data ?? []) as any[];

    const lista: Item[] = (resEnc.data ?? [])
      .filter((e: any) => (e.status ?? "pendente") === "pendente")
      .map((e: any) => {
        const tempo = e.data_hora ? new Date(e.data_hora).getTime() : 0;

        // a observação é gravada junto com o encaminhamento (mesmo horário)
        const doMesmoAluno = observacoes.filter(
          (o) =>
            String(o.id_aluno) === String(e.id_aluno) &&
            String(o.id_professor) === String(e.id_professor),
        );
        const obs =
          doMesmoAluno.find(
            (o) => o.data_hora && new Date(o.data_hora).getTime() === tempo,
          ) ?? doMesmoAluno[0];

        return {
          id: String(e.id),
          idBanco: e.id,
          alunoNome:
            nomesAlunos[String(e.id_aluno)] || "Aluno " + String(e.id_aluno),
          motivo: e.motivo ?? "",
          urgencia: String(e.urgencia ?? "media").toLowerCase(),
          descricao: obs?.descricao ?? obs?.["descrição"] ?? "",
          professorNome:
            nomesProf[String(e.id_professor)] || String(e.id_professor ?? ""),
        };
      });

    setPendentes(lista);
    setCarregando(false);
  }, []);

  // Busca ao abrir a tela e atualiza sozinho quando chega um novo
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

  async function responder(item: Item) {
    const dados = { parecer, orientacoes, relatorio };

    const problemas = validarRetorno(dados);
    if (problemas.length > 0) {
      setErros(problemas);
      return;
    }

    setEnviando(true);

    const { data, error } = await supabase
      .from("encaminhamento")
      .update({
        status: "respondido",
        parecer: parecer.trim(),
        orientacoes: orientacoes.trim(),
        relatorio: relatorio.trim() || null,
        respondido_em: new Date().toISOString(),
      })
      .eq("id", item.idBanco)
      .select("id");

    setEnviando(false);

    if (error) {
      Alert.alert("Erro", "Não foi possível enviar o retorno: " + error.message);
      return;
    }

    if (!data || data.length === 0) {
      Alert.alert(
        "Sem permissão",
        "O banco não permitiu atualizar este encaminhamento (policy de UPDATE).",
      );
      return;
    }

    setErros([]);
    setParecer("");
    setOrientacoes("");
    setRelatorio("");
    setSelecionado(null);
    carregar(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={puxarParaAtualizar}
            tintColor={COR.primaria}
            colors={[COR.primaria]}
          />
        }
      >
        <Voltar />

        {/* Cabeçalho */}
        <View style={styles.cabecalho}>
          <View style={styles.cabecalhoIcone}>
            <FontAwesome5 name="inbox" size={20} color={COR.branco} />
          </View>
          <View style={styles.cabecalhoInfo}>
            <Text style={styles.title}>Encaminhamentos Recebidos</Text>
            <Text style={styles.subtitle}>
              {pendentes.length}{" "}
              {pendentes.length === 1
                ? "pendente de análise"
                : "pendentes de análise"}
            </Text>
          </View>
        </View>

        {carregando && (
          <ActivityIndicator
            size="large"
            color={COR.primaria}
            style={{ marginVertical: 24 }}
          />
        )}

        {!carregando && pendentes.length === 0 && (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcone}>
              <FontAwesome5 name="check" size={22} color={COR.sucesso} />
            </View>
            <Text style={styles.emptyTitle}>Nenhum encaminhamento pendente</Text>
            <Text style={styles.emptyText}>
              Quando houver um novo encaminhamento, ele aparecerá aqui.
            </Text>
          </View>
        )}

        {pendentes.map((encaminhamento) => {
          const cor = CORES_URGENCIA[encaminhamento.urgencia] ?? COR_PADRAO;

          return (
            <View
              key={encaminhamento.id}
              style={[styles.card, { borderLeftColor: cor }]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {encaminhamento.alunoNome
                      ? encaminhamento.alunoNome.charAt(0).toUpperCase()
                      : "A"}
                  </Text>
                </View>

                <View style={styles.nameArea}>
                  <Text style={styles.nome}>{encaminhamento.alunoNome}</Text>
                  <Text style={styles.motivo}>{encaminhamento.motivo}</Text>
                </View>

                <View style={[styles.badge, { backgroundColor: cor }]}>
                  <Text style={styles.badgeTexto}>
                    {rotuloDaUrgencia(encaminhamento.urgencia)}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.label}>DESCRIÇÃO</Text>
              <Text style={styles.texto}>
                {encaminhamento.descricao || "Sem descrição."}
              </Text>

              <View style={styles.infoBox}>
                <FontAwesome5 name="user" size={13} color={COR.azul} />
                <Text style={styles.infoLabel}>Professor(a)</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {encaminhamento.professorNome}
                </Text>
              </View>

              {selecionado === encaminhamento.id ? (
                <View style={styles.form}>
                  <View style={styles.formCabecalho}>
                    <View style={styles.formBarra} />
                    <Text style={styles.formTitle}>
                      Responder encaminhamento
                    </Text>
                  </View>

                  <Text style={styles.inputLabel}>PARECER</Text>
                  <View style={styles.campo}>
                    <FontAwesome5
                      name="clipboard-check"
                      size={15}
                      color={COR.azul}
                    />
                    <TextInput
                      placeholder="Digite o parecer..."
                      placeholderTextColor={COR.placeholder}
                      value={parecer}
                      onChangeText={setParecer}
                      style={styles.input}
                    />
                  </View>

                  <Text style={styles.inputLabel}>ORIENTAÇÕES</Text>
                  <View style={[styles.campo, styles.campoGrande]}>
                    <TextInput
                      placeholder="Digite as orientações para a professora..."
                      placeholderTextColor={COR.placeholder}
                      value={orientacoes}
                      onChangeText={setOrientacoes}
                      multiline
                      numberOfLines={5}
                      style={[styles.input, styles.textArea]}
                    />
                  </View>

                  <Text style={styles.inputLabel}>RELATÓRIO</Text>
                  <View style={styles.campo}>
                    <FontAwesome5 name="paperclip" size={15} color={COR.azul} />
                    <TextInput
                      placeholder="Relatório anexado (opcional)"
                      placeholderTextColor={COR.placeholder}
                      value={relatorio}
                      onChangeText={setRelatorio}
                      style={styles.input}
                    />
                  </View>

                  {erros.length > 0 && (
                    <View style={styles.errorBox}>
                      <FontAwesome5
                        name="exclamation-circle"
                        size={16}
                        color={COR.erro}
                      />
                      <View style={styles.erroLista}>
                        {erros.map((erro) => (
                          <Text key={erro} style={styles.erro}>
                            {erro}
                          </Text>
                        ))}
                      </View>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[styles.button, enviando && { opacity: 0.7 }]}
                    activeOpacity={0.85}
                    disabled={enviando}
                    onPress={() => responder(encaminhamento)}
                  >
                    {enviando ? (
                      <ActivityIndicator color={COR.branco} />
                    ) : (
                      <>
                        <FontAwesome5
                          name="paper-plane"
                          size={15}
                          color={COR.branco}
                        />
                        <Text style={styles.buttonText}>Enviar retorno</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setSelecionado(null);
                      setErros([]);
                    }}
                  >
                    <Text style={styles.cancelText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.secondary}
                  activeOpacity={0.8}
                  onPress={() => {
                    setSelecionado(encaminhamento.id);
                    setErros([]);
                  }}
                >
                  <Text style={styles.secondaryText}>
                    Responder encaminhamento
                  </Text>
                  <FontAwesome5
                    name="chevron-right"
                    size={13}
                    color={COR.primaria}
                  />
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <Text style={styles.rodape}>
          PSIF · Plataforma de Suporte Psicopedagógico
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COR.fundo,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  cabecalho: {
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 20,
    borderBottomWidth: 3,
    borderBottomColor: COR.dourado,
    elevation: 4,
    shadowColor: COR.marinho,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  cabecalhoIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },

  cabecalhoInfo: {
    flex: 1,
  },

  title: {
    fontFamily: SERIF,
    fontSize: 22,
    fontWeight: "bold",
    color: COR.branco,
  },

  subtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 3,
  },

  card: {
    backgroundColor: COR.branco,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COR.borda,
    borderLeftWidth: 5,
    elevation: 3,
    shadowColor: COR.primaria,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COR.marinho,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 2,
    borderColor: COR.dourado,
  },

  avatarText: {
    fontFamily: SERIF,
    color: COR.branco,
    fontSize: 18,
    fontWeight: "bold",
  },

  nameArea: {
    flex: 1,
    marginRight: 8,
  },

  nome: {
    fontFamily: SERIF,
    fontSize: 17,
    fontWeight: "bold",
    color: COR.marinho,
  },

  motivo: {
    fontSize: 13,
    color: COR.azul,
    marginTop: 2,
  },

  badge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  badgeTexto: {
    color: COR.branco,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },

  divider: {
    height: 1,
    backgroundColor: "#E3EDF5",
    marginVertical: 14,
  },

  label: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
    marginBottom: 6,
  },

  texto: {
    fontSize: 14,
    lineHeight: 21,
    color: "#3F4D5C",
  },

  infoBox: {
    backgroundColor: COR.claro,
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  infoLabel: {
    fontSize: 12,
    color: COR.azul,
  },

  infoValue: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: COR.primaria,
    textAlign: "right",
  },

  secondary: {
    marginTop: 14,
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: COR.primaria,
    borderRadius: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  secondaryText: {
    color: COR.primaria,
    fontSize: 14,
    fontWeight: "bold",
  },

  /* Formulário de resposta */
  form: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E3EDF5",
  },

  formCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },

  formBarra: {
    width: 18,
    height: 3,
    borderRadius: 2,
    backgroundColor: COR.dourado,
  },

  formTitle: {
    fontFamily: SERIF,
    fontSize: 18,
    fontWeight: "bold",
    color: COR.marinho,
  },

  inputLabel: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
    marginBottom: 8,
  },

  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COR.claro,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COR.borda,
    paddingHorizontal: 14,
    marginBottom: 16,
  },

  campoGrande: {
    alignItems: "flex-start",
  },

  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    color: COR.texto,
  },

  textArea: {
    minHeight: 110,
    textAlignVertical: "top",
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COR.erroFundo,
    borderLeftWidth: 4,
    borderLeftColor: COR.erro,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },

  erroLista: {
    flex: 1,
    gap: 3,
  },

  erro: {
    color: COR.erro,
    fontSize: 13,
  },

  button: {
    backgroundColor: COR.primaria,
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    elevation: 4,
    shadowColor: COR.primaria,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  buttonText: {
    color: COR.branco,
    fontSize: 15,
    fontWeight: "bold",
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 4,
  },

  cancelText: {
    color: COR.azul,
    fontSize: 14,
    fontWeight: "bold",
  },

  /* Estado vazio */
  emptyCard: {
    backgroundColor: COR.branco,
    borderRadius: 18,
    padding: 28,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COR.borda,
    elevation: 2,
    shadowColor: COR.primaria,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  emptyIcone: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E6F4EC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },

  emptyTitle: {
    fontFamily: SERIF,
    fontSize: 17,
    fontWeight: "bold",
    color: COR.marinho,
    textAlign: "center",
  },

  emptyText: {
    fontSize: 13,
    color: COR.azul,
    textAlign: "center",
    lineHeight: 19,
  },

  rodape: {
    textAlign: "center",
    color: COR.suave,
    fontSize: 11,
    marginTop: 22,
  },
});