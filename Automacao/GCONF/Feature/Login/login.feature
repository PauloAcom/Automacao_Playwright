# language: pt
Funcionalidade: Login no GCONF

  Cenário: CT01 - Acessar GCONF com credenciais válidas
    Quando entro no GCONF com credenciais válidas
    Então o menu Cadastros deve estar disponível

  Cenário: CT02 - Rejeitar um usuário inválido
    Quando tento entrar no GCONF com um usuário inválido
    Então devo permanecer na tela de login
