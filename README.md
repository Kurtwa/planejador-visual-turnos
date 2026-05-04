# Planejador Visual de Turnos

App web local para montar escalas em uma linha do tempo de 24 horas. Cada funcionario fica em uma linha propria, com blocos coloridos para representar os turnos do dia.

## Recursos

- Cadastro de funcionarios em ficha popup com nome, categoria, cor, contato, matricula, jornada inicial e observacoes.
- Cadastro de categorias em ficha popup.
- Menu de configuracoes para nome da empresa, horario de funcionamento, jornada padrao, cobertura minima e particularidades.
- Cadastro proprio de categorias.
- Agrupamento visual por categoria, separando coberturas que nao se substituem.
- Linha do tempo de 24 horas com escala por funcionario.
- Blocos de turno arrastaveis e redimensionaveis.
- Criacao de turno por jornada em horas.
- Pausa de almoco visual dentro do bloco do turno, com ajuste por arrasto.
- Granularidade de 15, 30 ou 60 minutos.
- Indicadores de pico de cobertura por categoria, lacunas no horario critico e horas totais.
- Exportacao da escala em JSON.
- Persistencia local via `chrome.storage.local` na extensao ou `localStorage` ao abrir como pagina.

## Como usar como extensao

1. Abra `chrome://extensions/` ou `edge://extensions/`.
2. Ative o modo de desenvolvedor.
3. Clique em `Carregar sem compactacao`.
4. Selecione esta pasta: `C:\Users\kurtw\OneDrive\Documentos\New project`.
5. Clique no icone da extensao para abrir o planejador.

## Como usar como pagina local

Abra `popup.html` no navegador. A escala tambem sera salva localmente no navegador.

## Como publicar no GitHub Pages

1. Crie um repositorio no GitHub.
2. Envie estes arquivos para o repositorio.
3. Abra `Settings` > `Pages`.
4. Em `Build and deployment`, selecione `Deploy from a branch`.
5. Escolha a branch `main` e a pasta `/root`.
6. Acesse a URL gerada pelo GitHub Pages.

Observacao: esta versao de demonstracao salva os dados no navegador de cada pessoa. Para uso real com varias pessoas compartilhando a mesma escala, sera necessario banco de dados e login.

## Interacoes

- Use `Categorias` para cadastrar cargos/setores antes de adicionar funcionarios.
- Use `Configuracoes` para ajustar as regras gerais da empresa.
- Clique em `Novo funcionario` para abrir a ficha de cadastro.
- Clique em `Editar` na linha para reabrir a ficha do funcionario.
- Ajuste `Jornada`, depois clique em `+` para criar outro turno ou de duplo clique na linha do tempo para criar no horario escolhido.
- Arraste um bloco para mover o horario.
- Arraste as bordas do bloco para ajustar entrada ou saida.
- Arraste a faixa `Almoco` dentro do turno para mover a pausa.
- Arraste as bordas da faixa `Almoco` para ajustar a duracao da pausa.
- Duplo clique no bloco do turno adiciona/remove almoco; Shift + duplo clique remove o turno.
- Duplicar clique na regua de uma linha cria um turno naquele horario.
