import Feather from "@expo/vector-icons/Feather";
import { router, useLocalSearchParams } from "expo-router";
import type { ComponentRef } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { supabase } from "../../../lib/supabase";
import Voltar from "../../components/voltar";

type AlunoItem = { matricula: string; nome: string };
type Urgencia = "baixa" | "media" | "alta";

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
  erro: "#B3261E",
  erroFundo: "#FDECEA",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

const URGENCIAS: {
  valor: Urgencia;
  rotulo: string;
  ajuda: string;
  cor: string;
  fundo: string;
}[] = [
  {
    valor: "baixa",
    rotulo: "Baixa",
    ajuda: "Apenas acompanhar",
    cor: "#2E7D5B",
    fundo: "#E6F4EC",
  },
  {
    valor: "media",
    rotulo: "Média",
    ajuda: "Avaliar em breve",
    cor: "#A66B00",
    fundo: "#FCF1DC",
  },
  {
    valor: "alta",
    rotulo: "Alta",
    ajuda: "Atenção imediata",
    cor: "#B3261E",
    fundo: "#FDECEA",
  },
];

const MOTIVOS_RAPIDOS = [
  "Dificuldade de leitura",
  "Dificuldade de escrita",
  "Atenção e concentração",
  "Comportamento",
  "Raciocínio lógico",
];

const LIMITE_OBSERVACAO = 600;
const MAX_RESULTADOS = 5;

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

function CabecalhoSecao({
  icone,
  titulo,
  ajuda,
}: {
  icone: React.ComponentProps<typeof Feather>["name"];
  titulo: string;
  ajuda?: string;
}) {
  return (
    <View style={styles.secaoCabecalho}>
      <View style={styles.secaoIcone}>
        <Feather name={icone} size={16} color={COR.marinho} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.secaoTitulo}>{titulo}</Text>
        {ajuda ? <Text style={styles.secaoAjuda}>{ajuda}</Text> : null}
      </View>
    </View>
  );
}

export default function NovaObservacao() {
  const { alunoId: alunoIdParam } = useLocalSearchParams<{
    alunoId?: string;
  }>();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [alunos, setAlunos] = useState<AlunoItem[]>([]);
  const [carregandoAlunos, setCarregandoAlunos] = useState(true);

  const [alunoId, setAlunoId] = useState(alunoIdParam ?? "");
  const [busca, setBusca] = useState("");
  const [motivo, setMotivo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [urgencia, setUrgencia] = useState<Urgencia>("media");
  const [erros, setErros] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);

  const dataHoje = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    async function carregarAlunos() {
      const { data, error } = await supabase
        .from("alunos")
        .select("matricula, nome")
        .order("nome", { ascending: true });

      if (error) Alert.alert("Erro", "Não foi possível carregar os alunos.");
      else setAlunos(data ?? []);
      setCarregandoAlunos(false);
    }
    carregarAlunos();
  }, []);

  // Aplica o aluno vindo pela rota (ex.: quando a tela é aberta pelo perfil)
  useEffect(() => {
    if (alunoIdParam) setAlunoId(alunoIdParam);
  }, [alunoIdParam]);

  const alunoSelecionado = alunos.find((a) => a.matricula === alunoId);

  const resultados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const lista = termo
      ? alunos.filter((a) => a.nome.toLowerCase().includes(termo))
      : alunos;
    return lista;
  }, [alunos, busca]);

  function validar(): string[] {
    const problemas: string[] = [];
    if (!alunoId) problemas.push("Selecione o aluno.");
    if (!motivo.trim()) problemas.push("Informe o motivo.");
    if (!descricao.trim()) problemas.push("Descreva o que foi observado.");
    return problemas;
  }

  // Volta a tela ao estado inicial (usado depois de enviar)
  function limparFormulario() {
    setAlunoId("");
    setBusca("");
    setMotivo("");
    setDescricao("");
    setUrgencia("media");
    setErros([]);

    // limpa o aluno vindo pela rota (caso a tela tenha sido aberta pelo perfil)
    router.setParams({ alunoId: "" });

    // volta para o topo, pronta para outra observação
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  async function enviar() {
    const problemas = validar();
    setErros(problemas);
    if (problemas.length > 0) return;

    setEnviando(true);

    const { data: auth } = await supabase.auth.getUser();
    const { data: professor } = await supabase
      .from("professor")
      .select("matricula")
      .eq("user_id", auth.user?.id ?? "")
      .maybeSingle();

    if (!professor) {
      setEnviando(false);
      Alert.alert("Erro", "Não encontramos o cadastro do professor logado.");
      return;
    }

    const agora = new Date().toISOString();

    const { error: erroObs } = await supabase.from("observacao").insert({
      id_aluno: alunoId,
      id_professor: professor.matricula,
      descricao: descricao.trim(),
      categoria: motivo.trim(),
      data_hora: agora,
    });

    if (erroObs) {
      setEnviando(false);
      Alert.alert("Erro", "Não foi possível salvar a observação.");
      return;
    }

    const { error: erroEnc } = await supabase.from("encaminhamento").insert({
      id_aluno: alunoId,
      id_professor: professor.matricula,
      motivo: motivo.trim(),
      urgencia,
      status: "pendente",
      data_hora: agora,
    });

    setEnviando(false);

    if (erroEnc) {
      // a observação já foi salva; limpa para não duplicar o registro ao reenviar
      limparFormulario();
      Alert.alert(
        "Atenção",
        "A observação foi salva, mas o encaminhamento não foi enviado.",
      );
      return;
    }

    limparFormulario();
    Alert.alert("Pronto", "Observação enviada para a psicopedagoga.");
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Voltar />

        {/* Cabeçalho */}
        <View style={styles.hero}>
          <View style={styles.heroIcone}>
            <Feather name="edit-3" size={22} color={COR.branco} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.titulo}>Nova observação</Text>
            <Text style={styles.heroData}>{dataHoje}</Text>
          </View>
        </View>

        <Text style={styles.subtitulo}>
          Registre o que observou em sala. O registro é encaminhado à
          psicopedagoga para acompanhamento.
        </Text>

        {/* Aluno */}
        <View style={styles.secao}>
          <CabecalhoSecao
            icone="user"
            titulo="Aluno"
            ajuda="Quem você observou?"
          />

          {alunoId ? (
            <View style={styles.alunoEscolhido}>
              <View style={styles.avatar}>
                <Text style={styles.avatarTexto}>
                  {alunoSelecionado ? iniciais(alunoSelecionado.nome) : "?"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.alunoNome}>
                  {alunoSelecionado?.nome ??
                    (carregandoAlunos ? "Carregando..." : alunoId)}
                </Text>
                <Text style={styles.alunoMatricula}>Matrícula {alunoId}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setAlunoId("")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Trocar aluno"
              >
                <Text style={styles.trocar}>Trocar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.busca}>
                <Feather name="search" size={16} color={COR.placeholder} />
                <TextInput
                  style={styles.buscaInput}
                  placeholder="Buscar aluno pelo nome"
                  placeholderTextColor={COR.placeholder}
                  value={busca}
                  onChangeText={setBusca}
                />
              </View>

              {carregandoAlunos ? (
                <ActivityIndicator color={COR.marinho} style={{ marginTop: 14 }} />
              ) : resultados.length === 0 ? (
                <Text style={styles.semResultado}>Nenhum aluno encontrado.</Text>
              ) : (
                <View style={{ marginTop: 6 }}>
                  {resultados.slice(0, MAX_RESULTADOS).map((aluno) => (
                    <TouchableOpacity
                      key={aluno.matricula}
                      style={styles.alunoLinha}
                      activeOpacity={0.7}
                      onPress={() => {
                        setAlunoId(aluno.matricula);
                        setBusca("");
                      }}
                    >
                      <View style={styles.avatarPequeno}>
                        <Text style={styles.avatarPequenoTexto}>
                          {iniciais(aluno.nome)}
                        </Text>
                      </View>
                      <Text style={styles.alunoLinhaNome}>{aluno.nome}</Text>
                      <Feather
                        name="chevron-right"
                        size={18}
                        color={COR.placeholder}
                      />
                    </TouchableOpacity>
                  ))}
                  {resultados.length > MAX_RESULTADOS && (
                    <Text style={styles.maisResultados}>
                      Mostrando {MAX_RESULTADOS} de {resultados.length}. Digite
                      para refinar a busca.
                    </Text>
                  )}
                </View>
              )}
            </>
          )}
        </View>

        {/* Motivo */}
        <View style={styles.secao}>
          <CabecalhoSecao
            icone="flag"
            titulo="Motivo"
            ajuda="Qual é o foco da observação?"
          />

          <TextInput
            placeholder="Ex.: dificuldade de leitura"
            placeholderTextColor={COR.placeholder}
            style={styles.input}
            value={motivo}
            onChangeText={setMotivo}
          />

          <View style={styles.sugestoes}>
            {MOTIVOS_RAPIDOS.map((sugestao) => {
              const ativo = motivo === sugestao;
              return (
                <TouchableOpacity
                  key={sugestao}
                  style={[styles.sugestao, ativo && styles.sugestaoAtiva]}
                  onPress={() => setMotivo(sugestao)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                >
                  <Text
                    style={[
                      styles.sugestaoTexto,
                      ativo && styles.sugestaoTextoAtivo,
                    ]}
                  >
                    {sugestao}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Observação */}
        <View style={styles.secao}>
          <CabecalhoSecao
            icone="file-text"
            titulo="Observação"
            ajuda="Descreva situações, frequência e contexto."
          />

          <TextInput
            placeholder="Descreva o que foi observado"
            placeholderTextColor={COR.placeholder}
            multiline
            numberOfLines={6}
            maxLength={LIMITE_OBSERVACAO}
            style={styles.textArea}
            value={descricao}
            onChangeText={setDescricao}
          />
          <Text style={styles.contador}>
            {descricao.length}/{LIMITE_OBSERVACAO}
          </Text>
        </View>

        {/* Urgência */}
        <View style={styles.secao}>
          <CabecalhoSecao
            icone="clock"
            titulo="Urgência"
            ajuda="Com que rapidez isso precisa de atenção?"
          />

          <View style={styles.urgencias}>
            {URGENCIAS.map((opcao) => {
              const ativo = urgencia === opcao.valor;
              return (
                <TouchableOpacity
                  key={opcao.valor}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                  activeOpacity={0.8}
                  style={[
                    styles.urgencia,
                    ativo && {
                      backgroundColor: opcao.fundo,
                      borderColor: opcao.cor,
                    },
                  ]}
                  onPress={() => setUrgencia(opcao.valor)}
                >
                  <View
                    style={[styles.urgenciaPonto, { backgroundColor: opcao.cor }]}
                  />
                  <Text
                    style={[
                      styles.urgenciaRotulo,
                      ativo && { color: opcao.cor },
                    ]}
                  >
                    {opcao.rotulo}
                  </Text>
                  <Text style={styles.urgenciaAjuda}>{opcao.ajuda}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Erros */}
        {erros.length > 0 && (
          <View style={styles.erroBox}>
            <Feather name="alert-circle" size={18} color={COR.erro} />
            <View style={{ flex: 1 }}>
              {erros.map((erro) => (
                <Text key={erro} style={styles.erro}>
                  {erro}
                </Text>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.botao, enviando && { opacity: 0.7 }]}
          onPress={enviar}
          disabled={enviando}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          {enviando ? (
            <ActivityIndicator color={COR.branco} />
          ) : (
            <>
              <Feather name="send" size={17} color={COR.branco} />
              <Text style={styles.botaoTexto}>Enviar para a psicopedagoga</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.rodape}>
          PSIF · Plataforma de Suporte Psicopedagógico
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COR.fundo,
  },

  container: {
    flex: 1,
    backgroundColor: COR.fundo,
  },

  content: {
    padding: 20,
    paddingBottom: 36,
  },

  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 18,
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
    fontSize: 25,
    fontWeight: "bold",
    color: COR.branco,
  },

  heroData: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
    marginTop: 3,
  },

  subtitulo: {
    color: COR.azul,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 14,
    marginBottom: 18,
  },

  secao: {
    backgroundColor: COR.branco,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COR.borda,
    borderLeftWidth: 5,
    borderLeftColor: COR.marinho,
  },

  secaoCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },

  secaoIcone: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  secaoTitulo: {
    fontFamily: SERIF,
    fontSize: 17,
    fontWeight: "bold",
    color: COR.marinho,
  },

  secaoAjuda: {
    fontSize: 12,
    color: COR.suave,
    marginTop: 1,
  },

  busca: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COR.claro,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    paddingHorizontal: 12,
  },

  buscaInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 15,
    color: COR.texto,
  },

  alunoLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COR.claro,
  },

  avatarPequeno: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarPequenoTexto: {
    color: COR.marinho,
    fontWeight: "bold",
    fontSize: 12,
  },

  alunoLinhaNome: {
    flex: 1,
    fontSize: 15,
    color: COR.texto,
    fontWeight: "500",
  },

  maisResultados: {
    fontSize: 12,
    color: COR.suave,
    marginTop: 10,
    textAlign: "center",
  },

  semResultado: {
    color: COR.suave,
    textAlign: "center",
    marginTop: 14,
  },

  alunoEscolhido: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COR.claro,
    borderRadius: 14,
    padding: 12,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COR.marinho,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarTexto: {
    color: COR.branco,
    fontWeight: "bold",
    fontSize: 15,
  },

  alunoNome: {
    fontSize: 16,
    fontWeight: "bold",
    color: COR.marinho,
  },

  alunoMatricula: {
    fontSize: 12,
    color: COR.suave,
    marginTop: 2,
  },

  trocar: {
    color: COR.azul,
    fontWeight: "700",
    fontSize: 13,
  },

  input: {
    backgroundColor: COR.claro,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COR.texto,
  },

  sugestoes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },

  sugestao: {
    borderWidth: 1,
    borderColor: COR.borda,
    backgroundColor: COR.branco,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  sugestaoAtiva: {
    backgroundColor: COR.marinho,
    borderColor: COR.marinho,
  },

  sugestaoTexto: {
    fontSize: 12,
    color: COR.azul,
    fontWeight: "600",
  },

  sugestaoTextoAtivo: {
    color: COR.branco,
  },

  textArea: {
    backgroundColor: COR.claro,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    paddingHorizontal: 14,
    paddingVertical: 12,
    height: 140,
    textAlignVertical: "top",
    fontSize: 15,
    lineHeight: 21,
    color: COR.texto,
  },

  contador: {
    textAlign: "right",
    fontSize: 12,
    color: COR.suave,
    marginTop: 6,
  },

  urgencias: {
    flexDirection: "row",
    gap: 10,
  },

  urgencia: {
    flex: 1,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COR.borda,
    backgroundColor: COR.branco,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
  },

  urgenciaPonto: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 6,
  },

  urgenciaRotulo: {
    fontSize: 15,
    fontWeight: "bold",
    color: COR.texto,
  },

  urgenciaAjuda: {
    fontSize: 11,
    color: COR.suave,
    textAlign: "center",
    marginTop: 3,
  },

  erroBox: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    backgroundColor: COR.erroFundo,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },

  erro: {
    color: COR.erro,
    fontSize: 13,
    lineHeight: 19,
  },

  botao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COR.marinho,
    paddingVertical: 16,
    borderRadius: 14,
    elevation: 3,
    shadowColor: COR.marinho,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  botaoTexto: {
    color: COR.branco,
    fontWeight: "bold",
    fontSize: 16,
  },

  rodape: {
    textAlign: "center",
    color: COR.suave,
    fontSize: 11,
    marginTop: 22,
  },
});