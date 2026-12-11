import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Button,
  TextInput,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  usuarioMock,
  disciplinasMock,
  atividadesMock,
  professoresMock,
} from '../data/mockData';

import { AtividadeTipo, Prioridade } from '../models';

import { buscarUsuario } from '../database/usuarioRepository';

import {
  buscarAtividades,
  cadastrarAtividade,
  atualizarAtividade,
  excluirAtividade,
} from '../database/atividadeRepository';

import {
  buscarDisciplinas,
  cadastrarDisciplina,
  atualizarDisciplina,
  excluirDisciplina,
} from '../database/disciplinaRepository';

import { buscarProfessores } from '../database/professorRepository';

import {
  buscarFeriados,
  Feriado,
} from '../services/feriadosService';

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

// TELA INICIAL


export function HomeScreen() {
  const [usuario, setUsuario] = useState<typeof usuarioMock | null>(null);
  const [disciplinas, setDisciplinas] = useState<typeof disciplinasMock>([]);
  const [atividades, setAtividades] = useState<typeof atividadesMock>([]);
  const [carregando, setCarregando] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      let ativo = true;

      async function carregarDados() {
        try {
          setCarregando(true);

          const [dadosUsuario, dadosDisciplinas, dadosAtividades] =
            await Promise.all([
              buscarUsuario(),
              buscarDisciplinas(),
              buscarAtividades(),
            ]);

          console.log('Dados atualizados na Home:', {
            disciplinas: dadosDisciplinas.length,
            atividades: dadosAtividades.length,
          });

          if (ativo) {
            setUsuario(dadosUsuario);
            setDisciplinas(dadosDisciplinas);
            setAtividades(dadosAtividades);
          }
        } catch (error) {
          console.error('Erro ao carregar dados da Home:', error);

          if (ativo) {
            Alert.alert(
              'Erro',
              'Não foi possível carregar os dados da página inicial.'
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarDados();

      return () => {
        ativo = false;
      };
    }, [])
  );

  const pendentes = atividades
    .filter(item => item.status !== 'CONCLUIDA')
    .sort(
      (a, b) =>
        new Date(a.dataEntrega).getTime() -
        new Date(b.dataEntrega).getTime()
    );

  return (
    <Container>
      <Text style={styles.subtitle}>Bem-vindo ao UniAgenda,</Text>

      <Title>{usuario?.nome ?? 'Estudante'}</Title>

      {carregando ? (
        <Text style={styles.cardText}>
          Carregando informações...
        </Text>
      ) : (
        <>
          <Card>
            <Text style={styles.cardTitle}>Resumo acadêmico</Text>

            <Text style={styles.cardText}>
              {pendentes.length} atividades pendentes
            </Text>

            <Text style={styles.cardText}>
              {disciplinas.length} disciplinas cadastradas
            </Text>
          </Card>

          <Title>Próximas atividades</Title>

          {pendentes.length === 0 ? (
            <Text style={styles.cardText}>
              Nenhuma atividade pendente.
            </Text>
          ) : (
            pendentes.map(item => (
              <Card key={item.id}>
                <Text style={styles.cardTitle}>
                  {item.titulo}
                </Text>

                <Text style={styles.cardText}>
                  Entrega:{' '}
                  {new Date(
                    `${item.dataEntrega.slice(0, 10)}T12:00:00`
                  ).toLocaleDateString('pt-BR')}
                </Text>

                <Text style={styles.tag}>{item.tipo}</Text>
              </Card>
            ))
          )}
        </>
      )}
    </Container>
  );
}



// TELA DE CALENDÁRIO

export function CalendarScreen() {
  const [atividades, setAtividades] = useState<typeof atividadesMock>([]);
  const [feriados, setFeriados] = useState<Feriado[]>([]);

  const [carregandoAtividades, setCarregandoAtividades] = useState(true);
  const [carregandoFeriados, setCarregandoFeriados] = useState(true);

  const [erroAtividades, setErroAtividades] = useState('');
  const [erroFeriados, setErroFeriados] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      let ativo = true;

      async function carregarAtividades() {
        try {
          setCarregandoAtividades(true);
          setErroAtividades('');

          const dados = await buscarAtividades();

          if (ativo) {
            setAtividades(dados);
          }
        } catch (error) {
          console.error('Erro ao carregar atividades:', error);

          if (ativo) {
            setErroAtividades('Não foi possível carregar as atividades.');
          }
        } finally {
          if (ativo) {
            setCarregandoAtividades(false);
          }
        }
      }

      async function carregarFeriados() {
        try {
          setCarregandoFeriados(true);
          setErroFeriados('');

          const dados = await buscarFeriados(new Date().getFullYear());

          if (ativo) {
            setFeriados(dados);
          }
        } catch (error) {
          console.error('Erro na API de feriados:', error);

          if (ativo) {
            setErroFeriados(
              'Não foi possível carregar os feriados. Verifique sua conexão.'
            );
          }
        } finally {
          if (ativo) {
            setCarregandoFeriados(false);
          }
        }
      }

      carregarAtividades();
      carregarFeriados();

      return () => {
        ativo = false;
      };
    }, [])
  );

  return (
    <Container>
      <Title>Calendário</Title>

      <Text style={styles.subtitle}>
        Atividades acadêmicas
      </Text>

      {carregandoAtividades ? (
        <Text style={styles.cardText}>
          Carregando atividades...
        </Text>
      ) : erroAtividades ? (
        <Text style={styles.cardText}>
          {erroAtividades}
        </Text>
      ) : atividades.length === 0 ? (
        <Text style={styles.cardText}>
          Nenhuma atividade cadastrada.
        </Text>
      ) : (
        atividades.map(item => (
          <Card key={item.id}>
            <Text style={styles.cardTitle}>
              {item.titulo}
            </Text>

            <Text style={styles.cardText}>
              Entrega:{' '}
              {new Date(
                `${item.dataEntrega.slice(0, 10)}T12:00:00`
              ).toLocaleDateString('pt-BR')}
            </Text>

            <Text style={styles.tag}>
              {item.tipo}
            </Text>
          </Card>
        ))
      )}

      <Title>Feriados nacionais</Title>

      {carregandoFeriados ? (
        <Text style={styles.cardText}>
          Consultando API...
        </Text>
      ) : erroFeriados ? (
        <Text style={styles.cardText}>
          {erroFeriados}
        </Text>
      ) : feriados.length === 0 ? (
        <Text style={styles.cardText}>
          Nenhum feriado encontrado.
        </Text>
      ) : (
        feriados.map((feriado, index) => (
          <Card key={`${feriado.date}-${index}`}>
            <Text style={styles.cardTitle}>
              {feriado.name}
            </Text>

            <Text style={styles.cardText}>
              Data:{' '}
              {new Date(
                `${feriado.date}T12:00:00`
              ).toLocaleDateString('pt-BR')}
            </Text>
          </Card>
        ))
      )}
    </Container>
  );
}


// TELA DE TAREFAS
export function TasksScreen() {
  const [atividades, setAtividades] = useState<typeof atividadesMock>([]);
  const [disciplinas, setDisciplinas] = useState<typeof disciplinasMock>([]);
  const [usuario, setUsuario] = useState<typeof usuarioMock | null>(null);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataEntrega, setDataEntrega] = useState('');

  const [disciplinaId, setDisciplinaId] = useState('');
  const [tipo, setTipo] = useState<AtividadeTipo>('ATIVIDADE');
  const [prioridade, setPrioridade] = useState<Prioridade>('MEDIA');

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  async function carregarDados() {
    try {
      const [listaAtividades, listaDisciplinas, usuarioAtual] =
        await Promise.all([
          buscarAtividades(),
          buscarDisciplinas(),
          buscarUsuario(),
        ]);

      setAtividades(listaAtividades);
      setDisciplinas(listaDisciplinas);
      setUsuario(usuarioAtual);

      if (!disciplinaId && listaDisciplinas.length > 0) {
        setDisciplinaId(listaDisciplinas[0].id);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function limparFormulario() {
    setTitulo('');
    setDescricao('');
    setDataEntrega('');
    setTipo('ATIVIDADE');
    setPrioridade('MEDIA');
    setEditandoId(null);
  }

  async function salvarAtividade() {
    if (!titulo.trim() || !dataEntrega.trim()) {
      Alert.alert('Atenção', 'Preencha o título e a data de entrega.');
      return;
    }

    if (!usuario) {
      Alert.alert('Erro', 'Nenhum usuário foi encontrado no banco de dados.');
      return;
    }

    if (!disciplinaId) {
      Alert.alert('Atenção', 'Selecione uma disciplina.');
      return;
    }

    const partesData = dataEntrega.split('-').map(Number);

    if (
      partesData.length !== 3 ||
      partesData.some(Number.isNaN) ||
      partesData[0] < 1 ||
      partesData[1] < 1 ||
      partesData[1] > 12 ||
      partesData[2] < 1 ||
      partesData[2] > 31
    ) {
      Alert.alert('Atenção', 'Informe uma data válida no formato AAAA-MM-DD.');
      return;
    }

    const dataTestada = new Date(
      partesData[0],
      partesData[1] - 1,
      partesData[2]
    );

    if (
      dataTestada.getFullYear() !== partesData[0] ||
      dataTestada.getMonth() !== partesData[1] - 1 ||
      dataTestada.getDate() !== partesData[2]
    ) {
      Alert.alert('Atenção', 'Informe uma data válida.');
      return;
    }

    try {
      if (editandoId) {
        const atividadeAtual = atividades.find(
          item => item.id === editandoId
        );

        if (!atividadeAtual) {
          Alert.alert('Erro', 'Atividade não encontrada.');
          return;
        }

        await atualizarAtividade({
          ...atividadeAtual,
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          dataEntrega,
          disciplinaId,
          tipo,
          prioridade,
        });

        Alert.alert('Sucesso', 'Atividade atualizada!');
      } else {
        await cadastrarAtividade({
          id: Date.now().toString(),
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          tipo,
          disciplinaId,
          usuarioId: usuario.id,
          dataCriacao: new Date().toISOString(),
          dataEntrega,
          prioridade,
          status: 'PENDENTE',
        });

        Alert.alert('Sucesso', 'Atividade cadastrada!');
      }

      limparFormulario();
      await carregarDados();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a atividade.');
    }
  }

  function editarAtividade(item: (typeof atividades)[number]) {
    setEditandoId(item.id);
    setTitulo(item.titulo);
    setDescricao(item.descricao);
    setDataEntrega(item.dataEntrega);
    setDisciplinaId(item.disciplinaId);
    setTipo(item.tipo);
    setPrioridade(item.prioridade);
  }

  async function alternarStatus(item: (typeof atividades)[number]) {
    try {
      await atualizarAtividade({
        ...item,
        status:
          item.status === 'CONCLUIDA' ? 'PENDENTE' : 'CONCLUIDA',
      });

      await carregarDados();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o status.');
    }
  }

  function confirmarExclusao(id: string) {
    Alert.alert(
      'Excluir atividade',
      'Tem certeza de que deseja excluir esta atividade?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirAtividade(id);
              await carregarDados();
              Alert.alert('Sucesso', 'Atividade excluída!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a atividade.');
            }
          },
        },
      ]
    );
  }

  async function criarLembrete(item: (typeof atividades)[number]) {
    try {
      const data = new Date(Date.now() + 60 * 1000);

      await agendarNotificacao(
        `Lembrete: ${item.titulo}`,
        'Não se esqueça de conferir sua atividade no UniAgenda!',
        data
      );

      Alert.alert('Sucesso', 'Lembrete agendado para daqui a um minuto.');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível agendar o lembrete.');
    }
  }

  if (carregando) {
    return (
      <Container>
        <Text>Carregando atividades...</Text>
      </Container>
    );
  }

  return (
    <Container>
      <Title>Minhas atividades</Title>

      <Card>
        <Text style={styles.cardTitle}>
          {editandoId ? 'Editar atividade' : 'Nova atividade'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Título"
          value={titulo}
          onChangeText={setTitulo}
        />

        <TextInput
          style={styles.input}
          placeholder="Descrição"
          value={descricao}
          onChangeText={setDescricao}
        />

        <TextInput
          style={styles.input}
          placeholder="Data de entrega (AAAA-MM-DD)"
          value={dataEntrega}
          onChangeText={setDataEntrega}
        />

        <Text style={styles.cardText}>Disciplina:</Text>

        {disciplinas.map(disciplina => (
          <Button
            key={disciplina.id}
            title={
              `${disciplinaId === disciplina.id ? '✓ ' : ''}${disciplina.nome}`
            }
            onPress={() => setDisciplinaId(disciplina.id)}
          />
        ))}

        <Text style={styles.cardText}>Tipo:</Text>

        {(
          ['TRABALHO', 'PROVA', 'SEMINARIO', 'ATIVIDADE', 'OUTRO'] as AtividadeTipo[]
        ).map(opcao => (
          <Button
            key={opcao}
            title={`${tipo === opcao ? '✓ ' : ''}${opcao}`}
            onPress={() => setTipo(opcao)}
          />
        ))}

        <Text style={styles.cardText}>Prioridade:</Text>

        {(['BAIXA', 'MEDIA', 'ALTA'] as Prioridade[]).map(opcao => (
          <Button
            key={opcao}
            title={`${prioridade === opcao ? '✓ ' : ''}${opcao}`}
            onPress={() => setPrioridade(opcao)}
          />
        ))}

        <Button
          title={editandoId ? 'Salvar alterações' : 'Cadastrar atividade'}
          onPress={salvarAtividade}
        />

        {editandoId && (
          <Button
            title="Cancelar edição"
            onPress={limparFormulario}
          />
        )}
      </Card>

      {atividades.length === 0 ? (
        <Text>Nenhuma atividade cadastrada.</Text>
      ) : (
        atividades.map(item => (
          <Card key={item.id}>
            <Text style={styles.cardTitle}>{item.titulo}</Text>

            <Text style={styles.cardText}>{item.descricao}</Text>
            <Text style={styles.cardText}>Tipo: {item.tipo}</Text>
            <Text style={styles.cardText}>Prioridade: {item.prioridade}</Text>
            <Text style={styles.cardText}>
              Entrega: {item.dataEntrega}
            </Text>
            <Text style={styles.cardText}>
              Status: {item.status}
            </Text>

            <Button
              title={
                item.status === 'CONCLUIDA'
                  ? 'Marcar como pendente'
                  : 'Concluir atividade'
              }
              onPress={() => alternarStatus(item)}
            />

            <Button
              title="Editar"
              onPress={() => editarAtividade(item)}
            />

            <Button
              title="Excluir"
              color="red"
              onPress={() => confirmarExclusao(item.id)}
            />

            <Button
              title="Agendar lembrete"
              onPress={() => criarLembrete(item)}
            />
          </Card>
        ))
      )}
    </Container>
  );
}

// TELA DE DISCIPLINAS

export function SubjectsScreen() {
  const [disciplinas, setDisciplinas] = useState<typeof disciplinasMock>([]);
  const [professores, setProfessores] = useState<typeof professoresMock>([]);
  const [carregando, setCarregando] = useState(true);

  const [nome, setNome] = useState('');
  const [codigo, setCodigo] = useState('');
  const [sala, setSala] = useState('');
  const [cor, setCor] = useState('#4F46E5');
  const [cargaHoraria, setCargaHoraria] = useState('60');
  const [professorId, setProfessorId] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      let ativo = true;

      async function carregarDados() {
        try {
          setCarregando(true);

          const [dadosDisciplinas, dadosProfessores] = await Promise.all([
            buscarDisciplinas(),
            buscarProfessores(),
          ]);

          if (ativo) {
            setDisciplinas(dadosDisciplinas);
            setProfessores(dadosProfessores);

            if (
              !dadosProfessores.some(p => p.id === professorId) &&
              dadosProfessores.length > 0
            ) {
              setProfessorId(dadosProfessores[0].id);
            }
          }
        } catch (error) {
          console.error('Erro ao carregar disciplinas:', error);

          if (ativo) {
            Alert.alert('Erro', 'Não foi possível carregar as disciplinas.');
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarDados();

      return () => {
        ativo = false;
      };
    }, [professorId])
  );

  function limparFormulario() {
    setNome('');
    setCodigo('');
    setSala('');
    setCor('#4F46E5');
    setCargaHoraria('60');
    setEditandoId(null);
  }

  async function salvarDisciplina() {
    if (!nome.trim() || !codigo.trim() || !professorId) {
      Alert.alert('Atenção', 'Preencha o nome, código e professor.');
      return;
    }

    const carga = Number(cargaHoraria);

    if (!Number.isInteger(carga) || carga <= 0) {
      Alert.alert('Atenção', 'Informe uma carga horária válida.');
      return;
    }

    try {
      const disciplina = {
        id: editandoId ?? Date.now().toString(),
        nome: nome.trim(),
        codigo: codigo.trim(),
        professorId,
        sala: sala.trim(),
        cor: cor.trim(),
        cargaHoraria: carga,
      };

      if (editandoId) {
        await atualizarDisciplina(disciplina);
        Alert.alert('Sucesso', 'Disciplina atualizada!');
      } else {
        await cadastrarDisciplina(disciplina);
        Alert.alert('Sucesso', 'Disciplina cadastrada!');
      }

      limparFormulario();

      const [dadosDisciplinas, dadosProfessores] = await Promise.all([
        buscarDisciplinas(),
        buscarProfessores(),
      ]);

      setDisciplinas(dadosDisciplinas);
      setProfessores(dadosProfessores);
    } catch (error) {
      console.error('Erro ao salvar disciplina:', error);
      Alert.alert('Erro', 'Não foi possível salvar a disciplina.');
    }
  }

  function editarDisciplina(disciplina: (typeof disciplinasMock)[number]) {
    setEditandoId(disciplina.id);
    setNome(disciplina.nome);
    setCodigo(disciplina.codigo);
    setSala(disciplina.sala);
    setCor(disciplina.cor);
    setCargaHoraria(String(disciplina.cargaHoraria));
    setProfessorId(disciplina.professorId);
  }

  function confirmarExclusao(id: string) {
    Alert.alert(
      'Excluir disciplina',
      'Deseja realmente excluir esta disciplina?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirDisciplina(id);

              const dados = await buscarDisciplinas();
              setDisciplinas(dados);

              if (editandoId === id) {
                limparFormulario();
              }
            } catch (error) {
              console.error('Erro ao excluir disciplina:', error);
              Alert.alert('Erro', 'Não foi possível excluir a disciplina.');
            }
          },
        },
      ]
    );
  }

  return (
    <Container>
      <Title>Disciplinas</Title>

      <Card>
        <Text style={styles.cardTitle}>
          {editandoId ? 'Editar disciplina' : 'Nova disciplina'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Nome da disciplina"
          value={nome}
          onChangeText={setNome}
        />

        <TextInput
          style={styles.input}
          placeholder="Código"
          value={codigo}
          onChangeText={setCodigo}
        />

        <TextInput
          style={styles.input}
          placeholder="Sala"
          value={sala}
          onChangeText={setSala}
        />

        <TextInput
          style={styles.input}
          placeholder="Cor (ex.: #4F46E5)"
          value={cor}
          onChangeText={setCor}
        />

        <TextInput
          style={styles.input}
          placeholder="Carga horária"
          value={cargaHoraria}
          onChangeText={setCargaHoraria}
          keyboardType="numeric"
        />

        <Text style={styles.cardText}>Professor responsável:</Text>

        {professores.map(professor => (
          <Button
            key={professor.id}
            title={
              professorId === professor.id
                ? `✓ ${professor.nome}`
                : professor.nome
            }
            onPress={() => setProfessorId(professor.id)}
          />
        ))}

        <Button
          title={editandoId ? 'Salvar alterações' : 'Cadastrar disciplina'}
          onPress={salvarDisciplina}
        />

        {editandoId && (
          <Button
            title="Cancelar edição"
            onPress={limparFormulario}
          />
        )}
      </Card>

      <Title>Disciplinas cadastradas</Title>

      {carregando ? (
        <Text>Carregando disciplinas...</Text>
      ) : disciplinas.length === 0 ? (
        <Text>Nenhuma disciplina cadastrada.</Text>
      ) : (
        disciplinas.map(item => {
          const professor = professores.find(
            p => p.id === item.professorId
          );

          return (
            <Card key={item.id}>
              <View
                style={[
                  styles.subjectColor,
                  { backgroundColor: item.cor },
                ]}
              />

              <Text style={styles.cardTitle}>{item.nome}</Text>
              <Text style={styles.cardText}>{item.codigo}</Text>

              <Text style={styles.cardText}>
                Professor: {professor?.nome ?? 'Não informado'}
              </Text>

              <Text style={styles.cardText}>
                Sala: {item.sala || 'Não informada'}
              </Text>

              <Text style={styles.cardText}>
                Carga horária: {item.cargaHoraria}h
              </Text>

              <Button
                title="Editar"
                onPress={() => editarDisciplina(item)}
              />

              <Button
                title="Excluir"
                color="#D32F2F"
                onPress={() => confirmarExclusao(item.id)}
              />
            </Card>
          );
        })
      )}
    </Container>
  );
}


// TELA DE PERFIL
export function ProfileScreen() {
  const [usuario, setUsuario] = useState<typeof usuarioMock | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const dados = await buscarUsuario();
        setUsuario(dados);
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
        Alert.alert('Erro', 'Não foi possível carregar o perfil.');
      } finally {
        setCarregando(false);
      }
    }

    carregarUsuario();
  }, []);

  if (carregando) {
    return (
      <Container>
        <Text>Carregando perfil...</Text>
      </Container>
    );
  }

  if (!usuario) {
    return (
      <Container>
        <Title>Meu perfil</Title>
        <Text>Nenhum usuário cadastrado.</Text>
      </Container>
    );
  }

  return (
    <Container>
      <Title>Meu perfil</Title>

      <Card>
        <Text style={styles.cardTitle}>{usuario.nome}</Text>
        <Text style={styles.cardText}>{usuario.email}</Text>
        <Text style={styles.cardText}>{usuario.instituicao}</Text>
        <Text style={styles.cardText}>{usuario.curso}</Text>

        <Text style={styles.cardText}>
          Período: {usuario.periodo}
        </Text>
      </Card>
    </Container>
  );
}

// ESTILOS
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    color: colors.text,
    backgroundColor: colors.background,
  },
});
