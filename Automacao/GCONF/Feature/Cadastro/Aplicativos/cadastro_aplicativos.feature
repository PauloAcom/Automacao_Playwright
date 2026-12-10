# language: pt
@aplicativos
Funcionalidade: Cadastro de aplicativos no GCONF

  Contexto:
    Dado que estou logado no GCONF e abro o cadastro de aplicativos

  Esquema do Cenário: <caso> - Cadastrar <tipo> com situação <situacao> e publicação <publicacao>
    Quando cadastro um aplicativo de tipo "<tipo>", situação "<situacao>" e publicação "<publicacao>" no perfil "<perfil>"
    Então o aplicativo deve manter os dados gerais e os preços informados

    Exemplos:
      | caso | tipo                 | situacao  | publicacao | perfil    |
      | CT05 | Aplicativo           | Ativo     | Público    | catálogo  |
      | CT06 | Aplicativo           | Ativo     | Privado    | ads       |
      | CT07 | Aplicativo           | Cancelado | Público    | datacenter |
      | CT08 | Aplicativo Adicional | Ativo     | Público    | licença   |
      | CT09 | Relatório            | Ativo     | Público    | listagem  |

  Cenário: CT10 - Editar a descrição e os preços de um aplicativo
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "comercial"
    E altero a descrição e os preços do aplicativo
    Então o aplicativo deve manter os dados gerais e os preços informados

  Cenário: CT11 - Alterar as opções de catálogo, ADS e licença
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "opções"
    E altero as opções do aplicativo mantendo apenas Listar marcada
    Então o aplicativo deve manter os dados gerais e os preços informados

  Cenário: CT12 - Salvar os textos de apresentação da EVEREST Store
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "store"
    E salvo os textos de apresentação na EVEREST Store
    Então os textos da EVEREST Store devem permanecer após reabrir o aplicativo

  Cenário: CT13 - Voltar da confirmação de descarte e salvar a edição
    Quando cadastro um aplicativo de tipo "Aplicativo", situação "Ativo" e publicação "Público" no perfil "retorno"
    E altero a descrição e volto da confirmação de descarte
    Então o aplicativo deve manter os dados gerais e os preços informados

  Esquema do Cenário: <caso> - Impedir cadastro sem <campo>
    Quando tento cadastrar um aplicativo sem preencher "<campo>"
    Então o formulário deve indicar que "<campo>" é obrigatória

    Exemplos:
      | caso | campo     |
      | CT14 | descrição |
      | CT15 | sigla     |
