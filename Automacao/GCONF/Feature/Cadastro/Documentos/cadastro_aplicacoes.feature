# language: pt
Funcionalidade: Cadastro de Documentos

  Cenário: CT03 - Cadastro de Aplicativo/Documento
    Dado que estou logado no GCONF e abro o cadastro de documentos
    Quando cadastro três documentos seguidos com nomes e preços dinâmicos
    E excluo os dois primeiros documentos criados nesta execução
    Então somente o terceiro documento criado deve permanecer na listagem
