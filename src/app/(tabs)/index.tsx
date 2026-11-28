import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { router } from "expo-router";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useEncaminhamentos } from "../../data/encaminhamento";
import { rotuloDoPerfil } from "../../data/perfil";
import { useSessao } from "../../data/sessao";

const COR = {
  marinho: "#1B3A57",
  primaria: "#244A69",
  azul: "#3d6b8e",
  claro: "#EAF3FA",
  borda: "#C9DAE8",
  fundo: "#DCEAF5",
  suave: "#5F7D95",
  branco: "#FFFFFF",
  dourado: "#C9A227",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

function nomeDoEmail(email?: string) {
  if (!email) return "Professor(a)";

  return email
    .split("@")[0]
    .split(/[._-]/)
    .filter(Boolean)
    .map((parte) => parte[0].toUpperCase() + parte.slice(1))
    .join(" ");
}

function iniciais(nome: string) {
  const partes = nome.trim().split(" ");
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";

  return (primeira + ultima).toUpperCase();
}

function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

function dataPorExtenso() {
  const texto = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function RotuloSecao({ texto }: { texto: string }) {
  return (
    <View style={styles.secaoLinha}>
      <View style={styles.secaoBarra} />
      <Text style={styles.rotuloSecao}>{texto}</Text>
    </View>
  );
}

export default function Dashboard() {
  const sessao = useSessao();

  const perfil = sessao?.perfil ?? "professora";
  const ehProfessora = perfil === "professora";

  const encaminhamentos = useEncaminhamentos(
    ehProfessora ? sessao?.email : undefined
  );

  const pendentes = encaminhamentos.filter(
    (encaminhamento) => encaminhamento.status === "pendente"
  ).length;

  const nome = nomeDoEmail(sessao?.email);
  const primeiroNome = nome.split(" ")[0];

  function abrirPerfil() {
    router.push("/professor/perfil" as any);
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Saudação */}
        <View style={styles.saudacaoBox}>
          <Text style={styles.data}>{dataPorExtenso()}</Text>
          <Text style={styles.saudacao}>
            {saudacao()}, {primeiroNome}
          </Text>
          <Text style={styles.saudacaoAjuda}>
            {ehProfessora
              ? "Acompanhe os encaminhamentos feitos aos seus alunos."
              : "Acompanhe os atendimentos e relatórios do dia."}
          </Text>
        </View>

        {/* Perfil */}
        <RotuloSecao texto="MEU PERFIL" />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={abrirPerfil}
          accessibilityRole="button"
          accessibilityLabel="Abrir meu perfil"
        >
          <View style={styles.perfilCard}>
            <View style={styles.perfilAvatarAnel}>
              <View style={styles.perfilAvatar}>
                <Text style={styles.perfilIniciais}>{iniciais(nome)}</Text>
              </View>
            </View>

            <View style={styles.perfilInfo}>
              <Text style={styles.perfilNome} numberOfLines={1}>
                {nome}
              </Text>

              <View style={styles.perfilLinha}>
                <FontAwesome5 name="envelope" size={11} color={COR.azul} />

                <Text style={styles.perfilEmail} numberOfLines={1}>
                  {sessao?.email || "E-mail não informado"}
                </Text>
              </View>

              <View style={styles.perfilTag}>
                <FontAwesome5
                  name={ehProfessora ? "chalkboard-teacher" : "user-md"}
                  size={11}
                  color={COR.primaria}
                />

                <Text style={styles.perfilTagTexto}>
                  {rotuloDoPerfil(perfil)}
                </Text>
              </View>
            </View>

            <View style={styles.perfilSeta}>
              <FontAwesome5 name="chevron-right" size={13} color={COR.azul} />
            </View>
          </View>
        </TouchableOpacity>

        {/* Resumo */}
        <RotuloSecao texto="RESUMO" />

        <View style={styles.mainCard}>
          <View style={styles.mainTopo}>
            <View style={styles.mainIcone}>
              <FontAwesome5
                name={ehProfessora ? "paper-plane" : "calendar-check"}
                size={18}
                color="#fff"
              />
            </View>

            <Text style={styles.cardTitle}>
              {ehProfessora
                ? "Encaminhamentos enviados"
                : "Atendimentos de hoje"}
            </Text>
          </View>

          <Text style={styles.bigNumber}>
            {ehProfessora
              ? String(encaminhamentos.length).padStart(2, "0")
              : "08"}
          </Text>

          <View style={styles.compareBox}>
            <FontAwesome5
              name={ehProfessora ? "clock" : "arrow-up"}
              size={11}
              color={COR.fundo}
            />

            <Text style={styles.compare}>
              {ehProfessora
                ? "Aguardando retorno da psicopedagoga"
                : "+2 em relação a ontem"}
            </Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.smallCard}>
            <View style={styles.smallIcone}>
              <FontAwesome5 name="users" size={16} color={COR.primaria} />
            </View>

            <Text style={styles.smallNumber}>
              {ehProfessora ? "08" : "124"}
            </Text>

            <Text style={styles.smallTitle}>
              {ehProfessora ? "Meus Alunos" : "Alunos Acompanhados"}
            </Text>
          </View>

          <View style={styles.smallCard}>
            <View style={styles.smallIcone}>
              <FontAwesome5
                name={ehProfessora ? "hourglass-half" : "file-alt"}
                size={16}
                color={COR.primaria}
              />
            </View>

            <Text style={styles.smallNumber}>
              {ehProfessora ? String(pendentes).padStart(2, "0") : "05"}
            </Text>

            <Text style={styles.smallTitle}>
              {ehProfessora ? "Pendentes de análise" : "Relatórios Pendentes"}
            </Text>
          </View>
        </View>

        {/* Atalhos (somente professora) */}
        {ehProfessora && (
          <>
            <RotuloSecao texto="ACESSO RÁPIDO" />

            <TouchableOpacity
              style={styles.atalhoPrincipal}
              activeOpacity={0.85}
              onPress={() => router.push("/Documento/addObservacao" as never)}
              accessibilityRole="button"
            >
              <View style={styles.atalhoIcone}>
                <FontAwesome5 name="plus" size={14} color={COR.marinho} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.atalhoTitulo}>Novo encaminhamento</Text>
                <Text style={styles.atalhoAjuda}>
                  Registre uma situação e envie à psicopedagoga
                </Text>
              </View>
              <FontAwesome5 name="chevron-right" size={13} color={COR.fundo} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.atalho}
              activeOpacity={0.8}
              onPress={() => router.push("/aluno" as never)}
              accessibilityRole="button"
            >
              <View style={styles.atalhoIconeClaro}>
                <FontAwesome5 name="users" size={14} color={COR.primaria} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.atalhoTituloClaro}>Ver meus alunos</Text>
                <Text style={styles.atalhoAjudaClara}>
                  Consulte perfis e relatórios por turma
                </Text>
              </View>
              <FontAwesome5 name="chevron-right" size={13} color={COR.azul} />
            </TouchableOpacity>
          </>
        )}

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
  },

  content: {
    padding: 20,
    paddingBottom: 30,
  },

  /* Saudação */
  saudacaoBox: {
    marginBottom: 22,
  },

  data: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: COR.suave,
  },

  saudacao: {
    fontFamily: SERIF,
    fontSize: 28,
    fontWeight: "bold",
    color: COR.marinho,
    marginTop: 4,
  },

  saudacaoAjuda: {
    fontSize: 14,
    lineHeight: 20,
    color: COR.azul,
    marginTop: 4,
  },

  /* Seções */
  secaoLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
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

  /* Perfil */
  perfilCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COR.branco,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    gap: 14,
    borderWidth: 1,
    borderColor: COR.borda,
    elevation: 3,
    shadowColor: COR.primaria,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  perfilAvatarAnel: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    borderColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
  },

  perfilAvatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: COR.marinho,
    alignItems: "center",
    justifyContent: "center",
  },

  perfilIniciais: {
    fontFamily: SERIF,
    fontSize: 23,
    fontWeight: "bold",
    color: COR.branco,
  },

  perfilInfo: {
    flex: 1,
    minWidth: 0,
  },

  perfilNome: {
    fontFamily: SERIF,
    fontSize: 19,
    fontWeight: "bold",
    color: COR.marinho,
  },

  perfilLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },

  perfilEmail: {
    flex: 1,
    fontSize: 13,
    color: COR.azul,
  },

  perfilTag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: COR.claro,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 10,
  },

  perfilTagTexto: {
    fontSize: 12,
    fontWeight: "600",
    color: COR.primaria,
  },

  perfilSeta: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Resumo */
  mainCard: {
    backgroundColor: COR.marinho,
    borderRadius: 20,
    padding: 22,
    marginBottom: 14,
    borderBottomWidth: 4,
    borderBottomColor: COR.dourado,
    elevation: 5,
    shadowColor: COR.marinho,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  mainTopo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  mainIcone: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COR.azul,
    alignItems: "center",
    justifyContent: "center",
  },

  cardTitle: {
    flex: 1,
    color: COR.fundo,
    fontSize: 15,
    fontWeight: "600",
  },

  bigNumber: {
    fontFamily: SERIF,
    fontSize: 58,
    fontWeight: "bold",
    color: COR.branco,
    marginTop: 14,
    marginBottom: 10,
  },

  compareBox: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  compare: {
    color: COR.fundo,
    fontSize: 12,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 24,
  },

  smallCard: {
    flex: 1,
    backgroundColor: COR.branco,
    borderRadius: 16,
    padding: 16,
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

  smallIcone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  smallNumber: {
    fontFamily: SERIF,
    fontSize: 34,
    fontWeight: "bold",
    color: COR.primaria,
  },

  smallTitle: {
    fontSize: 13,
    color: COR.azul,
    marginTop: 2,
  },

  /* Atalhos */
  atalhoPrincipal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.primaria,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    elevation: 4,
    shadowColor: COR.primaria,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  atalhoIcone: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
  },

  atalhoTitulo: {
    fontFamily: SERIF,
    fontSize: 16,
    fontWeight: "bold",
    color: COR.branco,
  },

  atalhoAjuda: {
    fontSize: 12,
    color: COR.fundo,
    marginTop: 2,
  },

  atalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COR.branco,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COR.borda,
  },

  atalhoIconeClaro: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COR.claro,
    alignItems: "center",
    justifyContent: "center",
  },

  atalhoTituloClaro: {
    fontFamily: SERIF,
    fontSize: 16,
    fontWeight: "bold",
    color: COR.primaria,
  },

  atalhoAjudaClara: {
    fontSize: 12,
    color: COR.suave,
    marginTop: 2,
  },

  rodape: {
    textAlign: "center",
    color: COR.suave,
    fontSize: 11,
    marginTop: 26,
  },
});