# Acervo — Sistema de Biblioteca

Projeto de portfólio: sistema de cadastro, empréstimo e devolução de itens de
biblioteca, feito para demonstrar **POO** e **arquitetura em camadas**, não
só "saber React".

## Como rodar

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`. Os dados ficam salvos no `localStorage` do
navegador — não precisa de backend.

## Por que esse projeto

A proposta era mostrar, num projeto pequeno, três coisas que costumam faltar
em projetos de portfólio de quem está começando:

1. Classes com **encapsulamento de verdade** (campos privados, invariantes
   protegidas por métodos, não só `public` em tudo).
2. **Herança e polimorfismo** que resolvem um problema real, não decoração.
3. **Camadas separadas**, cada uma com uma responsabilidade clara.

## Arquitetura

```
src/
├── domain/         # Regras e dados que definem "o que é" cada coisa
│   ├── Usuario.ts        (abstrata) → Aluno.ts, Professor.ts
│   ├── ItemAcervo.ts     (abstrata) → Livro.ts, Revista.ts
│   └── Emprestimo.ts
│
├── repository/      # Onde e como os dados são persistidos
│   ├── LocalStorageRepository.ts   (genérica, base de tudo)
│   ├── UsuarioRepository.ts
│   ├── ItemAcervoRepository.ts
│   └── EmprestimoRepository.ts
│
├── services/        # Regras de negócio (a "orquestra" do sistema)
│   ├── UsuarioService.ts
│   ├── ItemAcervoService.ts
│   ├── EmprestimoService.ts
│   └── container.ts              (composição das dependências)
│
└── components/       # Interface (React) — só consome os services
    ├── usuarios/
    ├── itens/
    └── emprestimos/
```

A regra de dependência é sempre numa direção só:

```
components  →  services  →  repository  →  domain
```

`domain/` não importa nada de fora dele. `services/` não sabe que existe
React. `components/` nunca fala com `localStorage` diretamente — sempre
passa pelos services. Isso significa, por exemplo, que dá pra trocar
`LocalStorageRepository` por uma versão que fala com uma API REST sem
tocar em uma linha sequer da UI ou das regras de negócio.

### Domínio (`domain/`)

- **`Usuario`** é abstrata e define dois pontos que variam por tipo:
  `getPrazoEmprestimoDias()`, `getLimiteEmprestimos()` e
  `getMultaPorDiaAtraso()`. `Aluno` e `Professor` implementam cada um do
  seu jeito — prazo mais curto e multa pro aluno, prazo mais longo e sem
  multa pro professor. O `EmprestimoService` nunca faz `if (tipo ===
  'Aluno')`; ele só chama esses métodos e deixa o polimorfismo decidir.
- **`ItemAcervo`** segue a mesma ideia para `Livro` e `Revista`, cada um
  com seu prazo padrão de empréstimo.
- **`Emprestimo`** guarda só o estado (datas, status) e sabe calcular
  dias de atraso — mas não decide multa, porque multa depende do
  *usuário*, não do empréstimo em si. Essa separação é proposital.

### Persistência (`repository/`)

`LocalStorageRepository<T, TJson>` é genérica: implementa
`listarTodos`, `buscarPorId`, `salvar`, `remover` uma única vez, e cada
repositório concreto só precisa dizer como serializar/desserializar seu
tipo específico (`paraJSON`/`deJSON`). É o mesmo padrão que se usaria
com um ORM ou uma API — a troca de tecnologia de persistência fica
isolada aqui.

### Serviços (`services/`)

Onde moram as regras que não pertencem nem ao domínio puro, nem à UI:

- `EmprestimoService.emprestar()` valida usuário ativo, item disponível,
  limite de empréstimos simultâneos e bloqueio por atraso — tudo antes
  de criar o empréstimo.
- `EmprestimoService.devolver()` calcula dias de atraso e multa
  consultando o próprio usuário (`usuario.getMultaPorDiaAtraso()`).
- `container.ts` é o único lugar do projeto que instancia repositórios
  concretos e os injeta nos services (composition root).

### Interface (`components/`)

Só três páginas (Usuários, Acervo, Empréstimos), cada uma chamando os
services já prontos em `container.ts`. Nenhum componente cria
repositório, valida regra de negócio ou mexe em `localStorage`
diretamente.

## Possíveis evoluções

- Trocar `LocalStorageRepository` por uma API real (backend próprio).
- Adicionar testes unitários nos services (é exatamente pra isso que a
  separação de camadas ajuda: dá pra testar regra de negócio sem
  precisar de tela).
- Histórico de multas pagas, renovação de empréstimo, reserva de item.
