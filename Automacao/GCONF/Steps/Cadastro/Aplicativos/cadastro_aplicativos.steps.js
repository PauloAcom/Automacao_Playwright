const { randomInt, randomUUID } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores');

const { Given, When, Then } = createBdd();
const aplicativos = new WeakMap();

const opcoes = [
    'Participa do catálogo',
    'Listar aplicativo no ADS',
    'Data Center',
    'Validar licença',
    'Listar',
];

function valorMonetario(minimo, maximo) {
    return (randomInt(minimo, maximo) / 100).toFixed(2).replace('.', ',');
}

function linhaAplicativo(page, descricao) {
    return page.getByRole('grid').getByRole('row').filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
}

function dadosGerais(page) {
    return page.getByRole('tab', { name: 'Dados gerais', exact: true });
}

function tipoAplicativo(page) {
    return page.getByRole('combobox', { name: /^Tipo(?: de aplicativo)?\s*\*?$/i })
        .or(page.getByLabel(/^Tipo(?: de aplicativo)?\s*\*?$/i));
}

async function selecionar(page, campo, nome) {
    await expect(campo, `O campo da opção "${nome}" deve estar visível`).toBeVisible();
    await campo.click();
    await page.getByRole('option', { name: nome, exact: true }).click({ timeout: 5000 });
}

async function preencherPrecos(page, { preco, adicional }) {
    await page.locator('#vl_preco').fill(preco);
    await page.locator('#vl_adicional').fill(adicional);
    await page.locator('#vl_adicional').press('Tab');
}

async function definirOpcoes(page, marcadas) {
    for (const nome of opcoes) {
        await page.getByRole('checkbox', { name: nome, exact: true }).setChecked(marcadas.includes(nome));
    }
}

async function conferirOpcoes(page, marcadas) {
    for (const nome of opcoes) {
        await expect(page.getByRole('checkbox', { name: nome, exact: true })).toBeChecked({
            checked: marcadas.includes(nome),
        });
    }
}

async function abrirAplicativo(page, descricao) {
    const linha = linhaAplicativo(page, descricao);
    await expect(linha).toHaveCount(1);
    const menuEditar = linha.getByRole('menuitem', { name: 'Editar', exact: true });
    const botaoEditar = linha.getByRole('button', { name: 'Editar', exact: true });
    await menuEditar.or(botaoEditar).click({ timeout: 5000 });
    await expect(page.locator('#descricao')).toHaveValue(descricao);
}

async function salvar(page, mensagem) {
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByText(mensagem)).toBeVisible();
    await expect(page.locator('#descricao')).toBeHidden();
}

async function registrar(fase, dados) {
    console.log(`[${fase}] ${dados.descricao} (${dados.sigla}) | preço ${dados.preco} | adicional ${dados.adicional}`);
    await test.info().attach(fase, { body: JSON.stringify(dados, null, 2), contentType: 'application/json' });
}

Given('que estou logado no GCONF e abro o cadastro de aplicativos', async ({ page }) => {
    await loginGCONF(page);
    await page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro).click();
    await page.getByRole('button', { name: 'Aplicativos', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Novo aplicativo', exact: true })).toBeVisible();
});

async function prepararCadastro(page, tipo, situacao, publicacao) {
    // Mantém o mesmo identificador na descrição original e na descrição editada.
    const identificador = randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
    const dados = {
        identificador,
        descricao: `QA APP ${identificador}`,
        sigla: Array.from({ length: 4 }, () => String.fromCharCode(randomInt(65, 91))).join(''),
        preco: valorMonetario(10000, 15000),
        adicional: valorMonetario(2000, 5000),
        tipo,
        situacao,
        publicacao,
        marcadas: [...opcoes],
    };
    await expect(linhaAplicativo(page, dados.descricao)).toHaveCount(0);
    await registrar('Dados antes do cadastro', dados);
    await page.getByRole('button', { name: 'Novo aplicativo', exact: true }).click();
    await page.locator('#descricao').fill(dados.descricao);
    await page.locator('#sigla').fill(dados.sigla);
    await selecionar(page, tipoAplicativo(page), tipo);
    await selecionar(page, page.locator('#cd_sistema'), 'Everest Test');
    await page.getByLabel(/^\d+\s*-\s*Everest Test$/i).click({ timeout: 5000 });
    await selecionar(page, page.locator('#at_situacao'), situacao);
    await selecionar(page, page.locator('#tp_publicacao'), publicacao);
    await preencherPrecos(page, dados);
    await definirOpcoes(page, dados.marcadas);
    return dados;
}

When('cadastro um aplicativo de tipo {string}, situação {string} e publicação {string}', async ({ page }, tipo, situacao, publicacao) => {
    const dados = await prepararCadastro(page, tipo, situacao, publicacao);
    await salvar(page, /Aplicativo cadastrado com sucesso/i);
    await expect(linhaAplicativo(page, dados.descricao)).toHaveCount(1);
    aplicativos.set(page, dados);
});

When('altero a descrição e os preços do aplicativo', async ({ page }) => {
    const antes = aplicativos.get(page);
    await abrirAplicativo(page, antes.descricao);
    await registrar('Dados antes da edição', antes);

    const depois = {
        ...antes,
        descricaoAnterior: antes.descricao,
        descricao: `QA APP EDITADO ${antes.identificador}`,
        preco: valorMonetario(16000, 20000),
        adicional: valorMonetario(6000, 9000),
    };
    await page.locator('#descricao').fill(depois.descricao);
    await preencherPrecos(page, depois);
    await salvar(page, /Aplicativo editado com sucesso/i);
    aplicativos.set(page, depois);
});

When('altero as opções do aplicativo mantendo apenas Listar marcada', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    await conferirOpcoes(page, dados.marcadas);
    await registrar('Opções antes da edição', dados);
    const marcadas = ['Listar'];
    await definirOpcoes(page, marcadas);
    await salvar(page, /Aplicativo editado com sucesso/i);
    aplicativos.set(page, { ...dados, marcadas });
});

When('salvo os textos de apresentação na EVEREST Store', async ({ page }) => {
    const dados = aplicativos.get(page);
    const apresentacao = `Apresentação QA ${dados.identificador}`;
    const texto = `Descrição de homologação ${dados.identificador}`;
    await abrirAplicativo(page, dados.descricao);
    await page.getByRole('tab', { name: 'EVEREST Store', exact: true }).click();
    await page.locator('#nm_apresentacao').fill(apresentacao);
    await page.locator('#ds_apresentacao').fill(texto);
    await dadosGerais(page).click();
    await salvar(page, /Aplicativo editado com sucesso/i);
    aplicativos.set(page, { ...dados, apresentacao, texto });
});

When('altero a descrição e volto da confirmação de descarte', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    const descricao = `QA APP VOLTAR ${dados.identificador}`;
    await page.locator('#descricao').fill(descricao);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await expect(page.locator('#descricao')).toHaveValue(descricao);
    await salvar(page, /Aplicativo editado com sucesso/i);
    aplicativos.set(page, { ...dados, descricaoAnterior: dados.descricao, descricao });
});

Then('o aplicativo deve manter os dados gerais e os preços informados', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    await expect(page.locator('#sigla')).toHaveValue(dados.sigla);
    await expect(tipoAplicativo(page)).toHaveValue(dados.tipo);
    await expect(page.locator('#at_situacao')).toHaveValue(dados.situacao);
    await expect(page.locator('#tp_publicacao')).toHaveValue(dados.publicacao);
    await expect(page.locator('#vl_preco')).toHaveValue(dados.preco);
    await expect(page.locator('#vl_adicional')).toHaveValue(dados.adicional);
    await conferirOpcoes(page, dados.marcadas);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    if (dados.descricaoAnterior) {
        await expect(linhaAplicativo(page, dados.descricaoAnterior)).toHaveCount(0);
    }
    await registrar('Dados conferidos depois de salvar', dados);
});

Then('os textos da EVEREST Store devem permanecer após reabrir o aplicativo', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    await page.getByRole('tab', { name: 'EVEREST Store', exact: true }).click();
    await expect(page.locator('#nm_apresentacao')).toHaveValue(dados.apresentacao);
    await expect(page.locator('#ds_apresentacao')).toHaveValue(dados.texto);
    await registrar('Apresentação conferida depois de salvar', dados);
});

const camposObrigatorios = {
    descrição: '#descricao',
    sigla: '#sigla',
};

When('tento cadastrar um aplicativo sem preencher {string}', async ({ page }, campo) => {
    await prepararCadastro(page, 'Aplicativo', 'Ativo', 'Público');
    await page.locator(camposObrigatorios[campo]).clear();
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
});

Then('o formulário deve indicar que {string} é obrigatória', async ({ page }, campo) => {
    const seletor = camposObrigatorios[campo];
    const entrada = page.locator(seletor);
    const invalido = entrada.and(page.locator(':invalid, [aria-invalid="true"]'));
    await expect(invalido).toBeVisible();
    await expect(entrada).toHaveValue('');
    await expect(page.getByText(/Aplicativo cadastrado com sucesso/i)).toHaveCount(0);
});
