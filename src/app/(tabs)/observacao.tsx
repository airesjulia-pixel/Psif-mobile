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

import Voltar from "../../components/voltar";
import {
  rotuloDaUrgencia,
  rotuloDoStatus,
  useEncaminhamentos,
} from "../../data/encaminhamento";
import { useSessao } from "../../data/sessao";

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

// cor de cada urgência (se surgir uma nova, usa a cor padrão)
const CORES_URGENCIA: Record<string, string> = {
  baixa: "#2E9E6B",
  media: "#E0A100",
  alta: "#D64545",
};
const COR_PADRAO = COR.azul;

export default function Observacoes() {
  const sessao = useSessao();
  const encaminhamentos = useEncaminhamentos(sessao?.email ?? "");

  return (
    <View style={styles.container}>
      <Voltar />

      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoIcone}>
          <FontAwesome5 name="paper-plane" size={20} color={COR.branco} />
        </View>
        <View style={styles.cabecalhoInfo}>
          <Text style={styles.title}>Encaminhamentos Enviados</Text>
          <Text style={styles.subtitle}>
            {encaminhamentos.length}{" "}
            {encaminhamentos.length === 1
              ? "encaminhamento enviado"
              : "encaminhamentos enviados"}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      >
        {encaminhamentos.length === 0 && (
          <View style={styles.vazioBox}>
            <View style={styles.vazioIcone}>
              <FontAwesome5 name="inbox" size={26} color={COR.placeholder} />
            </View>
            <Text style={styles.vazioTitulo}>Nada por aqui ainda</Text>
            <Text style={styles.vazio}>
              Você ainda não enviou encaminhamentos para a psicopedagoga.
            </Text>
          </View>
        )}

        {encaminhamentos.map((encaminhamento) => {
          const cor = CORES_URGENCIA[encaminhamento.urgencia] ?? COR_PADRAO;

          return (
            <View
              key={encaminhamento.id}
              style={[styles.card, { borderLeftColor: cor }]}
            >
              <View style={styles.cardTopo}>
                <Text style={styles.nome}>{encaminhamento.alunoNome}</Text>
                <View style={[styles.badge, { backgroundColor: cor }]}>
                  <Text style={styles.badgeTexto}>
                    {rotuloDaUrgencia(encaminhamento.urgencia)}
                  </Text>
                </View>
              </View>

              <Text style={styles.rotulo}>MOTIVO</Text>
              <Text style={styles.motivo}>{encaminhamento.motivo}</Text>

              <Text style={[styles.rotulo, { marginTop: 12 }]}>DESCRIÇÃO</Text>
              <Text style={styles.descricao}>{encaminhamento.descricao}</Text>

              <View style={styles.rodape}>
                <FontAwesome5 name="clock" size={12} color={COR.azul} />
                <Text style={styles.status}>
                  {rotuloDoStatus(encaminhamento.status)}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.85}
        onPress={() => router.push("/Documento/addObservacao" as never)}
        accessibilityRole="button"
      >
        <View style={styles.buttonIcone}>
          <FontAwesome5 name="plus" size={13} color={COR.marinho} />
        </View>
        <Text style={styles.buttonText}>Novo Encaminhamento</Text>
      </TouchableOpacity>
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

  lista: {
    paddingBottom: 10,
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

  /* Cards */
  card: {
    backgroundColor: COR.branco,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COR.borda,
    borderLeftWidth: 5,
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
    marginBottom: 12,
  },

  nome: {
    flex: 1,
    fontFamily: SERIF,
    fontSize: 18,
    fontWeight: "bold",
    color: COR.marinho,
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

  rotulo: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.2,
    color: COR.azul,
    marginBottom: 4,
  },

  motivo: {
    fontWeight: "600",
    fontSize: 15,
    color: "#1F3345",
  },

  descricao: {
    color: "#3F4D5C",
    fontSize: 14,
    lineHeight: 21,
  },

  rodape: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E3EDF5",
  },

  status: {
    fontSize: 13,
    fontWeight: "600",
    color: COR.azul,
  },

  /* Botão */
  button: {
    backgroundColor: COR.primaria,
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 10,
    elevation: 5,
    shadowColor: COR.primaria,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  buttonIcone: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COR.dourado,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: COR.branco,
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.2,
  },
});