import { Usuario } from '../domain/Usuario';
import { Aluno } from '../domain/Aluno';
import { Professor } from '../domain/Professor';
import { UsuarioRepository } from '../repository/UsuarioRepository';
import { EmprestimoRepository } from '../repository/EmprestimoRepository';

export class UsuarioService {
  constructor(
    private readonly usuarioRepo: UsuarioRepository,
    private readonly emprestimoRepo: EmprestimoRepository,
  ) {}

  cadastrarAluno(nome: string, email: string, matricula: string, curso: string): Aluno {
    this.validarMatriculaUnica(matricula);
    const aluno = new Aluno(nome, email, matricula, curso);
    this.usuarioRepo.salvar(aluno);
    return aluno;
  }

  cadastrarProfessor(nome: string, email: string, matricula: string, departamento: string): Professor {
    this.validarMatriculaUnica(matricula);
    const professor = new Professor(nome, email, matricula, departamento);
    this.usuarioRepo.salvar(professor);
    return professor;
  }

  private validarMatriculaUnica(matricula: string): void {
    const existente = this.usuarioRepo.listarTodos().find((u) => u.matricula === matricula);
    if (existente) {
      throw new Error(`Já existe um usuário com a matrícula "${matricula}".`);
    }
  }

  listarTodos(): Usuario[] {
    return this.usuarioRepo.listarTodos().sort((a, b) => a.nome.localeCompare(b.nome));
  }

  /**
   * Impede desativar usuário com empréstimo ativo — regra de negócio
   * que só faz sentido nesta camada, não no domínio nem na UI.
   */
  desativar(usuarioId: number): void {
    const usuario = this.usuarioRepo.buscarPorId(usuarioId);
    if (!usuario) throw new Error('Usuário não encontrado.');

    const temEmprestimoAtivo = this.emprestimoRepo
      .listarPorUsuario(usuarioId)
      .some((e) => e.status !== 'DEVOLVIDO');

    if (temEmprestimoAtivo) {
      throw new Error('Não é possível desativar um usuário com empréstimos ativos.');
    }

    usuario.desativar();
    this.usuarioRepo.salvar(usuario);
  }

  ativar(usuarioId: number): void {
    const usuario = this.usuarioRepo.buscarPorId(usuarioId);
    if (!usuario) throw new Error('Usuário não encontrado.');
    usuario.ativar();
    this.usuarioRepo.salvar(usuario);
  }
}
