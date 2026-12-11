
import { getDatabase } from './database';
import { Lembrete } from '../models';

export async function buscarLembretes(): Promise<Lembrete[]> {
  const db = await getDatabase();

  const lembretes = await db.getAllAsync<Lembrete>(`
    SELECT
      id,
      atividade_id AS atividadeId,
      data_hora AS dataHora,
      mensagem,
      ativo
    FROM lembrete
    ORDER BY data_hora ASC
  `);

  return lembretes.map(lembrete => ({
    ...lembrete,
    ativo: Boolean(lembrete.ativo),
  }));
}

export async function buscarLembretesPorAtividade(
  atividadeId: string
): Promise<Lembrete[]> {
  const db = await getDatabase();

  const lembretes = await db.getAllAsync<Lembrete>(`
    SELECT
      id,
      atividade_id AS atividadeId,
      data_hora AS dataHora,
      mensagem,
      ativo
    FROM lembrete
    WHERE atividade_id = ?
    ORDER BY data_hora ASC
  `, atividadeId);

  return lembretes.map(lembrete => ({
    ...lembrete,
    ativo: Boolean(lembrete.ativo),
  }));
}

export async function cadastrarLembrete(
  lembrete: Lembrete
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO lembrete
    (id, atividade_id, data_hora, mensagem, ativo)
    VALUES (?, ?, ?, ?, ?)`,
    lembrete.id,
    lembrete.atividadeId,
    lembrete.dataHora,
    lembrete.mensagem,
    lembrete.ativo ? 1 : 0
  );
}

export async function atualizarLembrete(
  lembrete: Lembrete
): Promise<void> {
  const db = await getDatabase();

  const resultado = await db.runAsync(
    `UPDATE lembrete
    SET atividade_id = ?,
        data_hora = ?,
        mensagem = ?,
        ativo = ?
    WHERE id = ?`,
    lembrete.atividadeId,
    lembrete.dataHora,
    lembrete.mensagem,
    lembrete.ativo ? 1 : 0,
    lembrete.id
  );

  if (resultado.changes === 0) {
    throw new Error('Lembrete não encontrado.');
  }
}

export async function excluirLembrete(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    'DELETE FROM lembrete WHERE id = ?',
    id
  );
}
