
import { getDatabase } from './database';
import { Atividade } from '../models';

export async function buscarAtividades(): Promise<Atividade[]> {
  const db = await getDatabase();

  const atividades = await db.getAllAsync<Atividade>(`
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

  return atividades;
}
