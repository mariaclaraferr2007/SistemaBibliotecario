/**
 * Representa qualquer item que pode ser emprestado pela biblioteca.
 *
 * A disponibilidade é controlada aqui dentro (encapsulamento):
 * ninguém fora da classe pode simplesmente "marcar como emprestado".
 * Isso só acontece através de emprestar()/devolver(), que existem
 * justamente para proteger a invariante "um item emprestado não
 * pode ser emprestado de novo".
 */
export abstract class ItemAcervo {
  private static proximoId = 1;

  private _id: number;
  private _titulo: string;
  private _autor: string;
  private _codigo: string; // ISBN para livro, código de edição para revista, etc.
  private _disponivel: boolean;

  constructor(titulo: string, autor: string, codigo: string) {
    if (!titulo.trim()) {
      throw new Error('Título não pode ser vazio.');
    }
    this._id = ItemAcervo.proximoId++;
    this._titulo = titulo.trim();
    this._autor = autor.trim();
    this._codigo = codigo.trim();
    this._disponivel = true;
  }

  get id(): number {
    return this._id;
  }

  get titulo(): string {
    return this._titulo;
  }

  get autor(): string {
    return this._autor;
  }

  get codigo(): string {
    return this._codigo;
  }

  get disponivel(): boolean {
    return this._disponivel;
  }

  /** Chamado pelo EmprestimoService ao efetivar um empréstimo. */
  marcarComoEmprestado(): void {
    if (!this._disponivel) {
      throw new Error(`Item "${this._titulo}" já está emprestado.`);
    }
    this._disponivel = false;
  }

  /** Chamado pelo EmprestimoService ao registrar a devolução. */
  marcarComoDisponivel(): void {
    this._disponivel = true;
  }

  protected restaurarId(id: number): void {
    this._id = id;
    if (id >= ItemAcervo.proximoId) {
      ItemAcervo.proximoId = id + 1;
    }
  }

  protected restaurarDisponibilidade(disponivel: boolean): void {
    this._disponivel = disponivel;
  }

  /** Tipo do item para exibição (ex: "Livro", "Revista"). */
  abstract getTipo(): string;

  /** Prazo padrão de empréstimo em dias, específico do tipo de item. */
  abstract getPrazoPadraoDias(): number;

  toJSON() {
    return {
      id: this._id,
      tipo: this.getTipo(),
      titulo: this._titulo,
      autor: this._autor,
      codigo: this._codigo,
      disponivel: this._disponivel,
    };
  }
}
