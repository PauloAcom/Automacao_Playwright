# language: pt
Funcionalidade: Cadastro de Documentos

  Cenário: CT03 - Cadastro de Aplicativo/Documento
    Dado que estou logado no GCONF e acesso a tela de "Aplicações/Documentos"
    Quando cadastro um novo documento com numeração e preço dinâmicos
    Então o documento criado deve aparecer na listagem com o preço informado
