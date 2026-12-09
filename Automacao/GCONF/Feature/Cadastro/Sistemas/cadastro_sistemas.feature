# language: pt
Funcionalidade: Cadastro de Sistemas

  Cenário: CT04 - Cadastrar um sistema e editar seu executável
    Dado que estou logado no GCONF e abro o cadastro de sistemas
    Quando cadastro um sistema com dados dinâmicos
    E adiciono um executável ao sistema cadastrado
    E edito a descrição e as opções do executável
    Então o executável deve manter as alterações ao reabrir o sistema
