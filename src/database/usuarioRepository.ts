
import { getDatabase } from './database';
import { Usuario } from '../models';

export async function buscarUsuario(): Promise<Usuario | null> {
  const db = await getDatabase();

  return await db.getFirstAsync<Usuario>(
    `SELECT
      id,
      nome,
      email,
      instituicao,
      curso,
      periodo
    FROM usuario
    LIMIT 1`
  );
}
