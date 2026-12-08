# language: pt
Funcionalidade: Cadastro de Documentos

  Cenário: CT03 - Cadastro de Aplicativo/Documento
    Dado que estou logado no GCONF e abro o cadastro de documentos
    Quando cadastro um novo documento com numeração e preço dinâmicos
    Então o documento criado deve aparecer na listagem com o preço informado
