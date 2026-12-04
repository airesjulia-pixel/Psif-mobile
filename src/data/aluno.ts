import { Alert } from "react-native";
import { supabase } from "../../lib/supabase";

// Deixe true enquanto estiver testando (mostra um alerta com o diagnóstico).
// Quando os alunos aparecerem, troque para false.
const DEBUG = true;

export type Aluno = {
  id: string; // matrícula do aluno
  nome: string;
  curso: string;
  etapa: number;
};

export const CURSOS = ["Informática", "Energias Renováveis", "ADS"] as const;

export function filtrarAlunos(
  alunos: Aluno[],
  filtros: { curso?: string; etapa?: number | null; pesquisa?: string }
): Aluno[] {
  const curso = filtros.curso ?? "";
  const etapa = filtros.etapa ?? null;
  const pesquisa = (filtros.pesquisa ?? "").trim().toLowerCase();

  return alunos.filter(
    (aluno) =>
      (curso === "" || aluno.curso === curso) &&
      (etapa === null || aluno.etapa === etapa) &&
      aluno.nome.toLowerCase().includes(pesquisa)
  );
}

// Padroniza o texto do curso para bater com o filtro da tela
function normalizarCurso(valor: any): string {
  const texto = String(valor ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (texto.includes("inform")) return "Informática";
  if (texto.includes("energ")) return "Energias Renováveis";
  if (texto.includes("ads") || texto.includes("analise")) return "ADS";
  return String(valor ?? "");
}

// Extrai o número da etapa (aceita 1, "1", "1º ano", "2º período"...)
function normalizarEtapa(valor: any): number {
  const numero = parseInt(String(valor ?? "").replace(/\D/g, ""), 10);
  return Number.isNaN(numero) ? 0 : numero;
}

export async function carregarAlunos(): Promise<Aluno[]> {
  // Duas consultas simples, sem juntar tabelas (evita erro de relacionamento)
  const [resAlunos, resTurmas] = await Promise.all([
    supabase.from("alunos").select("*"),
    supabase.from("turma").select("*"),
  ]);

  if (DEBUG) {
    const t = resTurmas.data?.[0];
    Alert.alert(
      "DIAGNÓSTICO",
      [
        resAlunos.error
          ? "ERRO alunos: " + resAlunos.error.message
          : "alunos: " + (resAlunos.data?.length ?? 0),
        resTurmas.error
          ? "ERRO turma: " + resTurmas.error.message
          : "turmas: " + (resTurmas.data?.length ?? 0),
        "colunas turma: " + (t ? Object.keys(t).join(", ") : "nenhuma"),
      ].join("\n")
    );
  }

  if (resAlunos.error) {
    console.log("Erro ao carregar alunos:", resAlunos.error.message);
    return [];
  }

  // Monta um mapa de turmas pelo id (aceita "id" ou "id_turma")
  const turmas = new Map<string, any>();
  (resTurmas.data ?? []).forEach((t: any) => {
    const chave = t.id ?? t.id_turma;
    if (chave !== undefined && chave !== null) turmas.set(String(chave), t);
  });

  const lista: Aluno[] = (resAlunos.data ?? []).map((linha: any) => {
    const turma = turmas.get(String(linha.id_turma));
    const matricula = linha["matrícula"] ?? linha.matricula;

    return {
      id: String(matricula),
      nome: linha.nome ?? "",
      curso: normalizarCurso(turma?.curso),
      etapa: normalizarEtapa(
        turma?.etapa ?? turma?.periodo ?? turma?.serie ?? turma?.ano
      ),
    };
  });

  return lista.sort((a, b) => a.nome.localeCompare(b.nome));
}

export async function carregarAluno(
  matricula: string
): Promise<Aluno | undefined> {
  const lista = await carregarAlunos();
  return lista.find((aluno) => aluno.id === String(matricula));
}