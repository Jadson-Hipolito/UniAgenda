
import * as SQLite from 'expo-sqlite';

let database: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (database) {
    return database;
  }

  database = await SQLite.openDatabaseAsync('uniagenda.db');

  try {
    await database.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS usuario (
        id TEXT PRIMARY KEY NOT NULL,
        nome TEXT NOT NULL,
        email TEXT NOT NULL,
        instituicao TEXT NOT NULL,
        curso TEXT NOT NULL,
        periodo INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS professor (
        id TEXT PRIMARY KEY NOT NULL,
        nome TEXT NOT NULL,
        email TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS disciplina (
        id TEXT PRIMARY KEY NOT NULL,
        nome TEXT NOT NULL,
        codigo TEXT NOT NULL,
        professor_id TEXT NOT NULL,
        sala TEXT NOT NULL,
        cor TEXT NOT NULL,
        carga_horaria INTEGER NOT NULL,
        FOREIGN KEY (professor_id) REFERENCES professor(id)
      );

      CREATE TABLE IF NOT EXISTS atividade (
        id TEXT PRIMARY KEY NOT NULL,
        titulo TEXT NOT NULL,
        descricao TEXT NOT NULL,
        tipo TEXT NOT NULL,
        disciplina_id TEXT,
        usuario_id TEXT NOT NULL,
        data_criacao TEXT NOT NULL,
        data_entrega TEXT NOT NULL,
        prioridade TEXT NOT NULL,
        status TEXT NOT NULL,
        FOREIGN KEY (disciplina_id) REFERENCES disciplina(id),
        FOREIGN KEY (usuario_id) REFERENCES usuario(id)
      );

      CREATE TABLE IF NOT EXISTS lembrete (
        id TEXT PRIMARY KEY NOT NULL,
        atividade_id TEXT NOT NULL,
        data_hora TEXT NOT NULL,
        mensagem TEXT NOT NULL,
        ativo INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (atividade_id) REFERENCES atividade(id)
      );
    `);
  } catch (error) {
    database = null;
    throw error;
  }

  return database;
}
