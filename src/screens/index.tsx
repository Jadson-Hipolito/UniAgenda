
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Button,
} from 'react-native';

import {
  usuarioMock,
  disciplinasMock,
  atividadesMock,
  professoresMock,
} from '../data/mockData';

import { buscarAtividades } from '../database/atividadeRepository';
import { buscarFeriados, Feriado } from '../services/feriadosService';
import { agendarNotificacao } from '../services/notificacoesService';
import { colors, spacing, radius } from '../styles/theme';

function Container({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

function Title({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function HomeScreen() {
  const pendentes = atividadesMock.filter(
    item => item.status !== 'CONCLUIDA'
  );

  return (
    <Container>
      <Text style={styles.subtitle}>Bem-vindo ao UniAgenda,</Text>
      <Title>{usuarioMock.nome}</Title>

      <Card>
        <Text style={styles.cardTitle}>Resumo acadêmico</Text>
        <Text style={styles.cardText}>
          {pendentes.length} atividades pendentes
        </Text>
        <Text style={styles.cardText}>
          {disciplinasMock.length} disciplinas cadastradas
        </Text>
      </Card>

      <Title>Próximas atividades</Title>

      {pendentes.map(item => (
        <Card key={item.id}>
          <Text style={styles.cardTitle}>{item.titulo}</Text>
          <Text style={styles.cardText}>
            Entrega: {new Date(item.dataEntrega).toLocaleDateString('pt-BR')}
          </Text>
          <Text style={styles.tag}>{item.tipo}</Text>
        </Card>
      ))}
    </Container>
  );
}

export function CalendarScreen() {
  const [feriados, setFeriados] = useState<Feriado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarFeriados() {
      try {
        const dados = await buscarFeriados(2026);
        setFeriados(dados);
      } catch (error) {
        setErro(
          'Não foi possível carregar os feriados. Verifique sua conexão.'
        );
        console.error('Erro na API de feriados:', error);
      } finally {
        setCarregando(false);
      }
    }

    carregarFeriados();
  }, []);

  return (
    <Container>
      <Title>Calendário</Title>
      <Text style={styles.subtitle}>Atividades acadêmicas</Text>

      {atividadesMock.map(item => (
        <Card key={item.id}>
          <Text style={styles.cardTitle}>{item.titulo}</Text>
          <Text style={styles.cardText}>
            Entrega: {new Date(item.dataEntrega).toLocaleDateString('pt-BR')}
          </Text>
        </Card>
      ))}

      <Title>Feriados nacionais de 2026</Title>

      {carregando ? (
        <Text style={styles.cardText}>Consultando API...</Text>
      ) : erro ? (
        <Text style={styles.cardText}>{erro}</Text>
      ) : feriados.length === 0 ? (
        <Text style={styles.cardText}>Nenhum feriado encontrado.</Text>
      ) : (
        feriados.map((feriado, index) => (
          <Card key={`${feriado.date}-${index}`}>
            <Text style={styles.cardTitle}>{feriado.name}</Text>
            <Text style={styles.cardText}>
              Data: {new Date(`${feriado.date}T12:00:00`).toLocaleDateString('pt-BR')}
            </Text>
          </Card>
        ))
      )}
    </Container>
  );
}

export function TasksScreen() {
  const [atividades, setAtividades] = useState<typeof atividadesMock>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarAtividades() {
      try {
        const dados = await buscarAtividades();
        setAtividades(dados);
      } catch (error) {
        console.error('Erro ao carregar atividades:', error);
      } finally {
        setCarregando(false);
      }
    }

    carregarAtividades();
  }, []);

  async function criarLembrete(titulo: string) {
    try {
      const data = new Date(Date.now() + 60 * 1000);

      const id = await agendarNotificacao(
        `Lembrete: ${titulo}`,
        'Não se esqueça de conferir sua atividade no UniAgenda!',
        data
      );

      Alert.alert(
        'Lembrete agendado!',
        `Você receberá uma notificação em aproximadamente 1 minuto.\nID: ${id}`
      );
    } catch (error) {
      console.error('Erro ao agendar notificação:', error);

      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível agendar o lembrete.'
      );
    }
  }

  return (
    <Container>
      <Title>Minhas tarefas</Title>

      {carregando ? (
        <Text style={styles.cardText}>Carregando tarefas...</Text>
      ) : atividades.length === 0 ? (
        <Text style={styles.cardText}>Nenhuma tarefa cadastrada.</Text>
      ) : (
        atividades.map(item => (
          <Card key={item.id}>
            <Text style={styles.cardTitle}>{item.titulo}</Text>
            <Text style={styles.cardText}>
              Tipo: {item.tipo.replace('_', ' ')}
            </Text>
            <Text style={styles.cardText}>
              Status: {item.status.replace('_', ' ')}
            </Text>
            <Text style={styles.cardText}>
              Prioridade: {item.prioridade}
            </Text>

            <Button
              title="Agendar lembrete"
              onPress={() => criarLembrete(item.titulo)}
            />
          </Card>
        ))
      )}
    </Container>
  );
}

export function SubjectsScreen() {
  return (
    <Container>
      <Title>Disciplinas</Title>

      {disciplinasMock.map(item => {
        const professor = professoresMock.find(
          p => p.id === item.professorId
        );

        return (
          <Card key={item.id}>
            <View
              style={[styles.subjectColor, { backgroundColor: item.cor }]}
            />
            <Text style={styles.cardTitle}>{item.nome}</Text>
            <Text style={styles.cardText}>{item.codigo}</Text>
            <Text style={styles.cardText}>{professor?.nome}</Text>
            <Text style={styles.cardText}>
              Carga horária: {item.cargaHoraria}h
            </Text>
          </Card>
        );
      })}
    </Container>
  );
}

export function ProfileScreen() {
  return (
    <Container>
      <Title>Meu perfil</Title>

      <Card>
        <Text style={styles.cardTitle}>{usuarioMock.nome}</Text>
        <Text style={styles.cardText}>{usuarioMock.email}</Text>
        <Text style={styles.cardText}>{usuarioMock.instituicao}</Text>
        <Text style={styles.cardText}>{usuarioMock.curso}</Text>
        <Text style={styles.cardText}>
          Período: {usuarioMock.periodo}
        </Text>
      </Card>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  tag: {
    color: colors.primary,
    fontWeight: 'bold',
    marginTop: spacing.xs,
  },
  subjectColor: {
    width: 35,
    height: 5,
    borderRadius: 5,
    marginBottom: spacing.sm,
  },
});
