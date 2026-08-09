import { UsuarioRepository } from '../repository/UsuarioRepository';
import { ItemAcervoRepository } from '../repository/ItemAcervoRepository';
import { EmprestimoRepository } from '../repository/EmprestimoRepository';
import { UsuarioService } from './UsuarioService';
import { ItemAcervoService } from './ItemAcervoService';
import { EmprestimoService } from './EmprestimoService';

/**
 * Composition root: o único lugar do projeto onde instanciamos
 * concretamente os repositórios e injetamos eles nos services.
 *
 * Os componentes React nunca criam repositórios ou services diretamente
 * — eles só consomem o que está aqui. Se um dia você trocar
 * LocalStorageRepository por uma versão que fala com uma API, só
 * muda aqui dentro.
 */
const usuarioRepo = new UsuarioRepository();
const itemRepo = new ItemAcervoRepository();
const emprestimoRepo = new EmprestimoRepository();

export const usuarioService = new UsuarioService(usuarioRepo, emprestimoRepo);
export const itemAcervoService = new ItemAcervoService(itemRepo);
export const emprestimoService = new EmprestimoService(emprestimoRepo, usuarioRepo, itemRepo);
