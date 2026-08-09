/**
 * Repositório genérico sobre localStorage.
 *
 * A ideia central da camada de persistência: o resto do app (services,
 * componentes) não sabe e não precisa saber que os dados estão em
 * localStorage. Se um dia você quiser trocar por uma API REST, só
 * precisa reescrever esta classe (ou criar uma nova que implemente
 * a mesma interface) — nada acima dela muda.
 *
 * T = tipo do objeto de domínio (ex: Livro, Aluno)
 * TJson = formato serializado desse objeto
 */
export abstract class LocalStorageRepository<T extends { id: number }, TJson> {
  protected constructor(private readonly chave: string) {}

  /** Cada subclasse sabe como transformar o objeto de domínio em JSON e vice-versa. */
  protected abstract paraJSON(item: T): TJson;
  protected abstract deJSON(dado: TJson): T;

  private carregarTudo(): TJson[] {
    const bruto = localStorage.getItem(this.chave);
    if (!bruto) return [];
    try {
      return JSON.parse(bruto) as TJson[];
    } catch {
      return [];
    }
  }

  private salvarTudo(itens: TJson[]): void {
    localStorage.setItem(this.chave, JSON.stringify(itens));
  }

  listarTodos(): T[] {
    return this.carregarTudo().map((d) => this.deJSON(d));
  }

  buscarPorId(id: number): T | undefined {
    return this.listarTodos().find((item) => item.id === id);
  }

  salvar(item: T): void {
    const todos = this.carregarTudo();
    const jsonItem = this.paraJSON(item);
    const indice = todos.findIndex((d) => (d as unknown as { id: number }).id === item.id);
    if (indice >= 0) {
      todos[indice] = jsonItem;
    } else {
      todos.push(jsonItem);
    }
    this.salvarTudo(todos);
  }

  remover(id: number): void {
    const todos = this.carregarTudo().filter((d) => (d as unknown as { id: number }).id !== id);
    this.salvarTudo(todos);
  }
}
