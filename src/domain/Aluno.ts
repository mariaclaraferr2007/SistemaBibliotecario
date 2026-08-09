import { Usuario } from './Usuario';

/**
 * Aluno: prazo mais curto, limite menor de empréstimos simultâneos,
 * e multa por atraso.
 */
export class Aluno extends Usuario {
  private _curso: string;

  constructor(nome: string, email: string, matricula: string, curso: string) {
    super(nome, email, matricula);
    this._curso = curso.trim();
  }

  get curso(): string {
    return this._curso;
  }

  getTipo(): string {
    return 'Aluno';
  }

  getPrazoEmprestimoDias(): number {
    return 7;
  }

  getLimiteEmprestimos(): number {
    return 3;
  }

  getMultaPorDiaAtraso(): number {
    return 0.5;
  }

  static fromJSON(data: {
    id: number;
    nome: string;
    email: string;
    matricula: string;
    ativo: boolean;
    curso: string;
  }): Aluno {
    const aluno = new Aluno(data.nome, data.email, data.matricula, data.curso);
    aluno.restaurarId(data.id);
    if (!data.ativo) aluno.desativar();
    return aluno;
  }

  toJSON() {
    return { ...super.toJSON(), curso: this._curso };
  }
}
