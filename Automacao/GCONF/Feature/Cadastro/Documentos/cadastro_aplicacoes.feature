# language: pt
Funcionalidade: Cadastro de Documentos

  Cenário: Cadastro de Documento
    Dado que estou logado no GCONF e acesso a tela de "Aplicações/Documentos"
    Quando abro o modal de novo cadastro
    E preencho os dados do documento com descrição "DOCUMENTO REGRESSÃO", sigla "TESTE" e preço "999,99"
    E clico em salvar
    Então o registro "DOCUMENTO REGRESSÃO" deve ser exibido na listagem

Cenário: Edição de Documento
    Dado pesquiso pela descrição "DOCUMENTO REGRESSÃO"
    E clico em editar o registro "DOCUMENTO REGRESSÃO"
    E altero a descrição para "DOCUMENTO REGRESSÃO"
    E clico em salvar
    E pesquiso pela descrição "DOCUMENTO REGRESSÃO"
    Então o registro "DOCUMENTO REGRESSÃO" deve ser exibido na listagem