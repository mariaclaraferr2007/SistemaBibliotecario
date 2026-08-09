/**
 * Classe abstrata que representa um usuário da biblioteca.
 *
 * Encapsula os dados comuns a qualquer usuário e define, via métodos
 * abstratos, os pontos que variam de acordo com o tipo de usuário
 * (regra de negócio diferente para Aluno e Professor).
 *
 * Isso é o clássico uso de herança + polimorfismo: o EmprestimoService
 * não precisa saber se está lidando com um Aluno ou um Professor,
 * ele só chama usuario.getPrazoEmprestimoDias() e usuario.getLimiteEmprestimos().
 */
export abstract class Usuario {
  private static proximoId = 1;

  private _id: number;
  private _nome: string;
  private _email: string;
  private _matricula: string;
  private _ativo: boolean;

  constructor(nome: string, email: string, matricula: string) {
    if (!nome.trim()) {
      throw new Error('Nome do usuário não pode ser vazio.');
    }
    if (!Usuario.validarEmail(email)) {
      throw new Error(`Email inválido: ${email}`);
    }

    this._id = Usuario.proximoId++;
    this._nome = nome.trim();
    this._email = email.trim().toLowerCase();
    this._matricula = matricula.trim();
    this._ativo = true;
  }

  private static validarEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // --- Getters (encapsulamento: campos privados, acesso controlado) ---
  get id(): number {
    return this._id;
  }

  get nome(): string {
    return this._nome;
  }

  get email(): string {
    return this._email;
  }

  get matricula(): string {
    return this._matricula;
  }

  get ativo(): boolean {
    return this._ativo;
  }

  desativar(): void {
    this._ativo = false;
  }

  ativar(): void {
    this._ativo = true;
  }

  /**
   * Permite reatribuir o id ao reconstruir um usuário vindo do
   * armazenamento (localStorage). Protegido: só subclasses e a
   * própria classe usam isso, nunca o código de UI diretamente.
   */
  protected restaurarId(id: number): void {
    this._id = id;
    if (id >= Usuario.proximoId) {
      Usuario.proximoId = id + 1;
    }
  }

  renomear(novoNome: string): void {
    if (!novoNome.trim()) {
      throw new Error('Nome não pode ser vazio.');
    }
    this._nome = novoNome.trim();
  }

  /** Tipo do usuário para exibição (ex: "Aluno", "Professor"). */
  abstract getTipo(): string;

  /** Quantos dias o usuário pode ficar com um item emprestado. */
  abstract getPrazoEmprestimoDias(): number;

  /** Quantos itens o usuário pode ter emprestados simultaneamente. */
  abstract getLimiteEmprestimos(): number;

  /** Valor da multa por dia de atraso, em reais. */
  abstract getMultaPorDiaAtraso(): number;

  /** Serialização simples para persistência (localStorage). */
  toJSON() {
    return {
      id: this._id,
      tipo: this.getTipo(),
      nome: this._nome,
      email: this._email,
      matricula: this._matricula,
      ativo: this._ativo,
    };
  }
}
