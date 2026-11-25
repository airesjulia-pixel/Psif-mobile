import { supabase } from "../../lib/supabase";

export type Aluno = {
  id: string; 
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


function converterLinha(linha: any): Aluno {
  const turma = Array.isArray(linha.turma) ? linha.turma[0] : linha.turma;

  return {
    id: String(linha.matricula),
    nome: linha.nome,
    curso: turma?.curso ?? "",
    etapa: turma?.etapa ?? 0,
  };
}

export async function carregarAlunos(): Promise<Aluno[]> {
  const { data, error } = await supabase
    .from("alunos")
    .select("matricula, nome, turma:id_turma(curso, etapa)")
    .order("nome");

  if (error) {
    console.log("Erro ao carregar alunos:", error.message);
    return [];
  }
  return (data ?? []).map(converterLinha);
}

export async function carregarAluno(
  matricula: string
): Promise<Aluno | undefined> {
  const { data, error } = await supabase
    .from("alunos")
    .select("matricula, nome, turma:id_turma(curso, etapa)")
    .eq("matricula", matricula)
    .maybeSingle();

  if (error || !data) {
    if (error) console.log("Erro ao carregar aluno:", error.message);
    return undefined;
  }
  return converterLinha(data);
}