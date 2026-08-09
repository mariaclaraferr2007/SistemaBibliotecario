import { Usuario } from './Usuario';

/**
 * Professor: prazo mais longo, mais itens simultâneos, e sem multa
 * (na vida real, cada instituição decide essas regras — aqui é só
 * um exemplo pra mostrar polimorfismo de verdade, não decorativo).
 */
export class Professor extends Usuario {
  private _departamento: string;

  constructor(nome: string, email: string, matricula: string, departamento: string) {
    super(nome, email, matricula);
    this._departamento = departamento.trim();
  }

  get departamento(): string {
    return this._departamento;
  }

  getTipo(): string {
    return 'Professor';
  }

  getPrazoEmprestimoDias(): number {
    return 30;
  }

  getLimiteEmprestimos(): number {
    return 8;
  }

  getMultaPorDiaAtraso(): number {
    return 0;
  }

  static fromJSON(data: {
    id: number;
    nome: string;
    email: string;
    matricula: string;
    ativo: boolean;
    departamento: string;
  }): Professor {
    const professor = new Professor(data.nome, data.email, data.matricula, data.departamento);
    professor.restaurarId(data.id);
    if (!data.ativo) professor.desativar();
    return professor;
  }

  toJSON() {
    return { ...super.toJSON(), departamento: this._departamento };
  }
}
