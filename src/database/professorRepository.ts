
import { getDatabase } from './database';
import { Professor } from '../models';

export async function buscarProfessores(): Promise<Professor[]> {
  const db = await getDatabase();

  return await db.getAllAsync<Professor>(`
    SELECT id, nome, email
    FROM professor
    ORDER BY nome ASC
  `);
}

export async function buscarProfessorPorId(
  id: string
): Promise<Professor | null> {
  const db = await getDatabase();

  return await db.getFirstAsync<Professor>(
    `SELECT id, nome, email
    FROM professor
    WHERE id = ?`,
    id
  );
}

export async function cadastrarProfessor(
  professor: Professor
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO professor (id, nome, email)
    VALUES (?, ?, ?)`,
    professor.id,
    professor.nome,
    professor.email
  );
}

export async function atualizarProfessor(
  professor: Professor
): Promise<void> {
  const db = await getDatabase();

  const resultado = await db.runAsync(
    `UPDATE professor
    SET nome = ?, email = ?
    WHERE id = ?`,
    professor.nome,
    professor.email,
    professor.id
  );

  if (resultado.changes === 0) {
    throw new Error('Professor não encontrado.');
  }
}

export async function excluirProfessor(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    'DELETE FROM professor WHERE id = ?',
    id
  );
}
