
export interface Feriado {
  date: string;
  name: string;
  type: string;
}

export async function buscarFeriados(
  ano: number
): Promise<Feriado[]> {
  const resposta = await fetch(
    `https://brasilapi.com.br/api/feriados/v1/${ano}`
  );

  if (!resposta.ok) {
    throw new Error('Não foi possível buscar os feriados.');
  }

  const dados: Feriado[] = await resposta.json();

  return dados;
}
