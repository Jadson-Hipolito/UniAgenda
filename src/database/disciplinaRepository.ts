
import { getDatabase } from './database';
import { Disciplina } from '../models';

export async function buscarDisciplinas(): Promise<Disciplina[]> {
  const db = await getDatabase();

  return await db.getAllAsync<Disciplina>(`
    SELECT
      id,
      nome,
      codigo,
      professor_id AS professorId,
      sala,
      cor,
      carga_horaria AS cargaHoraria
    FROM disciplina
    ORDER BY nome ASC
  `);
}

export async function buscarDisciplinaPorId(
  id: string
): Promise<Disciplina | null> {
  const db = await getDatabase();

  return await db.getFirstAsync<Disciplina>(
    `SELECT
      id,
      nome,
      codigo,
      professor_id AS professorId,
      sala,
      cor,
      carga_horaria AS cargaHoraria
    FROM disciplina
    WHERE id = ?`,
    id
  );
}

export async function cadastrarDisciplina(
  disciplina: Disciplina
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO disciplina (
      id, nome, codigo, professor_id, sala, cor, carga_horaria
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    disciplina.id,
    disciplina.nome,
    disciplina.codigo,
    disciplina.professorId,
    disciplina.sala,
    disciplina.cor,
    disciplina.cargaHoraria
  );
}

export async function atualizarDisciplina(
  disciplina: Disciplina
): Promise<void> {
  const db = await getDatabase();

  const resultado = await db.runAsync(
    `UPDATE disciplina SET
      nome = ?,
      codigo = ?,
      professor_id = ?,
      sala = ?,
      cor = ?,
      carga_horaria = ?
    WHERE id = ?`,
    disciplina.nome,
    disciplina.codigo,
    disciplina.professorId,
    disciplina.sala,
    disciplina.cor,
    disciplina.cargaHoraria,
    disciplina.id
  );

  if (resultado.changes === 0) {
    throw new Error('Disciplina não encontrada.');
  }
}

export async function excluirDisciplina(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    'DELETE FROM disciplina WHERE id = ?',
    id
  );
}
