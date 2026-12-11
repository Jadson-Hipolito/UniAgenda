
import { getDatabase } from './database';

import {
  usuarioMock,
  professoresMock,
  disciplinasMock,
  atividadesMock,
  lembretesMock,
} from '../data/mockData';

export async function seedDatabase() {
  const db = await getDatabase();

  // Inserir usuário
  await db.runAsync(
    `INSERT OR IGNORE INTO usuario
    (id, nome, email, instituicao, curso, periodo)
    VALUES (?, ?, ?, ?, ?, ?)`,
    usuarioMock.id,
    usuarioMock.nome,
    usuarioMock.email,
    usuarioMock.instituicao,
    usuarioMock.curso,
    usuarioMock.periodo
  );

  // Inserir professores
  for (const professor of professoresMock) {
    await db.runAsync(
      `INSERT OR IGNORE INTO professor
      (id, nome, email)
      VALUES (?, ?, ?)`,
      professor.id,
      professor.nome,
      professor.email
    );
  }

  // Inserir disciplinas
  for (const disciplina of disciplinasMock) {
    await db.runAsync(
      `INSERT OR IGNORE INTO disciplina
      (id, nome, codigo, professor_id, sala, cor, carga_horaria)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      disciplina.id,
      disciplina.nome,
      disciplina.codigo,
      disciplina.professorId,
      disciplina.sala,
      disciplina.cor,
      disciplina.cargaHoraria
    );
  }

  // Inserir atividades
  for (const atividade of atividadesMock) {
    await db.runAsync(
      `INSERT OR IGNORE INTO atividade
      (id, titulo, descricao, tipo, disciplina_id, usuario_id,
      data_criacao, data_entrega, prioridade, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

  // Restaurar título original da atividade de teste
  await db.runAsync(
    `UPDATE atividade
    SET titulo = ?
    WHERE id = ?`,
    'Trabalho Unidade II',
    'a1'
  );

  // Inserir lembretes
  for (const lembrete of lembretesMock) {
    await db.runAsync(
      `INSERT OR IGNORE INTO lembrete
      (id, atividade_id, data_hora, mensagem, ativo)
      VALUES (?, ?, ?, ?, ?)`,
      lembrete.id,
      lembrete.atividadeId,
      lembrete.dataHora,
      lembrete.mensagem,
      lembrete.ativo ? 1 : 0
    );
  }
}
