import { ItemAcervo } from '../domain/ItemAcervo';
import { Livro } from '../domain/Livro';
import { Revista } from '../domain/Revista';
import { LocalStorageRepository } from './LocalStorageRepository';

type ItemJSON = ReturnType<ItemAcervo['toJSON']> & Record<string, unknown>;

export class ItemAcervoRepository extends LocalStorageRepository<ItemAcervo, ItemJSON> {
  constructor() {
    super('biblioteca:itens');
  }

  protected paraJSON(item: ItemAcervo): ItemJSON {
    return item.toJSON() as ItemJSON;
  }

  protected deJSON(dado: ItemJSON): ItemAcervo {
    if (dado.tipo === 'Livro') {
      return Livro.fromJSON(dado as never);
    }
    if (dado.tipo === 'Revista') {
      return Revista.fromJSON(dado as never);
    }
    throw new Error(`Tipo de item desconhecido: ${dado.tipo}`);
  }
}
