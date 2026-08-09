import { Usuario } from '../domain/Usuario';
import { Aluno } from '../domain/Aluno';
import { Professor } from '../domain/Professor';
import { LocalStorageRepository } from './LocalStorageRepository';

type UsuarioJSON = ReturnType<Usuario['toJSON']> & Record<string, unknown>;

export class UsuarioRepository extends LocalStorageRepository<Usuario, UsuarioJSON> {
  constructor() {
    super('biblioteca:usuarios');
  }

  protected paraJSON(item: Usuario): UsuarioJSON {
    return item.toJSON() as UsuarioJSON;
  }

  // Aqui a fábrica decide, com base no campo "tipo", qual subclasse
  // concreta reconstruir. É o repositório "traduzindo" dados crus
  // de volta para objetos de domínio ricos (com comportamento).
  protected deJSON(dado: UsuarioJSON): Usuario {
    if (dado.tipo === 'Aluno') {
      return Aluno.fromJSON(dado as never);
    }
    if (dado.tipo === 'Professor') {
      return Professor.fromJSON(dado as never);
    }
    throw new Error(`Tipo de usuário desconhecido: ${dado.tipo}`);
  }
}
