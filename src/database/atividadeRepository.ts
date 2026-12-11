
import { getDatabase } from './database';
import { Atividade } from '../models';

export async function buscarAtividades(): Promise<Atividade[]> {
  const db = await getDatabase();

  return await db.getAllAsync<Atividade>(`
    SELECT
      id,
      titulo,
      descricao,
      tipo,
      disciplina_id AS disciplinaId,
      usuario_id AS usuarioId,
      data_criacao AS dataCriacao,
      data_entrega AS dataEntrega,
      prioridade,
      status
    FROM atividade
    ORDER BY data_entrega ASC
  `);
}

export async function buscarAtividadePorId(
  id: string
): Promise<Atividade | null> {
  const db = await getDatabase();

  return await db.getFirstAsync<Atividade>(
    `SELECT
      id,
      titulo,
      descricao,
      tipo,
      disciplina_id AS disciplinaId,
      usuario_id AS usuarioId,
      data_criacao AS dataCriacao,
      data_entrega AS dataEntrega,
      prioridade,
      status
    FROM atividade
    WHERE id = ?`,
    id
  );
}

export async function cadastrarAtividade(
  atividade: Atividade
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO atividade (
      id, titulo, descricao, tipo, disciplina_id, usuario_id,
      data_criacao, data_entrega, prioridade, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    atividade.id,
    atividade.titulo,
    atividade.descricao,
    atividade.tipo,
    atividade.disciplinaId,
    atividade.usuarioId,
    atividade.dataCriacao,
    atividade.dataEntrega,
    atividade.prioridade,
    atividade.status
  );
}

export async function atualizarAtividade(
  atividade: Atividade
): Promise<void> {
  const db = await getDatabase();

  const resultado = await db.runAsync(
    `UPDATE atividade SET
      titulo = ?,
      descricao = ?,
      tipo = ?,
      disciplina_id = ?,
      data_entrega = ?,
      prioridade = ?,
      status = ?
    WHERE id = ?`,
    atividade.titulo,
    atividade.descricao,
    atividade.tipo,
    atividade.disciplinaId,
    atividade.dataEntrega,
    atividade.prioridade,
    atividade.status,
    atividade.id
  );

  if (resultado.changes === 0) {
    throw new Error('Atividade não encontrada.');
  }
}

export async function excluirAtividade(id: string): Promise<void> {
  const db = await getDatabase();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'DELETE FROM lembrete WHERE atividade_id = ?',
      id
    );

    const resultado = await db.runAsync(
      'DELETE FROM atividade WHERE id = ?',
      id
    );

    if (resultado.changes === 0) {
      throw new Error('Atividade não encontrada.');
    }
  });
}
