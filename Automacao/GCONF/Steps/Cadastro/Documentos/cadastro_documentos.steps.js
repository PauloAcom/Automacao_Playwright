const { randomInt } = require('node:crypto');
const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login.js');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores.js');

const { Given, When, Then } = createBdd();

Given('que estou logado no GCONF e abro o cadastro de documentos', async ({ page }) => {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/login/);
    await page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro).click();
    await page.locator(elementos_cadastro_aplicacoes.menu.submenu_cadastro_documentos).click();
    await expect(page.locator(elementos_cadastro_aplicacoes.pesquisa.campo_codigo)).toBeVisible();
});

const documentos = new WeakMap();
const { pesquisa, cadastro } = elementos_cadastro_aplicacoes;

When('cadastro um novo documento com numeração e preço dinâmicos', async ({ page }) => {
    // A grade completa permite conferir se o nome sorteado já existe.
    const total = page.getByText(/^\d+ Registros?$/i);
    await expect(total).toBeVisible();
    const quantidade = Number.parseInt(await total.innerText(), 10);
    const linhas = page.getByRole('grid').getByRole('row').filter({ has: page.getByRole('gridcell') });
    await expect(linhas, 'A listagem precisa mostrar todos os registros para verificar se o nome já existe').toHaveCount(quantidade);

    const nomes = await linhas.getByRole('gridcell', { name: /^NOVO DOCUMENTO \d{1,6}$/ }).allTextContents();
    const nomesExistentes = new Set(nomes.map(nome => nome.trim()));
    let numero;
    let descricao;
    do {
        numero = randomInt(1, 1_000_000);
        descricao = `NOVO DOCUMENTO ${numero}`;
    } while (nomesExistentes.has(descricao));
    // Calcula em centavos e formata com vírgula para a máscara do GCONF.
    const preco = ((10000 + (numero % 1000) * 37) / 100).toFixed(2).replace('.', ',');

    await page.locator(pesquisa.botao_novo).click();
    const campoDescricao = page.locator(cadastro.campo_descricao);
    await expect(campoDescricao).toBeVisible();
    await campoDescricao.fill(descricao);
    await page.locator(cadastro.campo_sigla).fill('TESTE');
    await page.locator(cadastro.campo_preco).fill(preco);
    await page.locator(cadastro.botao_salvar).click();
    await expect(campoDescricao).toBeHidden();
    documentos.set(page, { descricao, preco });
});

Then('o documento criado deve aparecer na listagem com o preço informado', async ({ page }) => {
    const { descricao, preco } = documentos.get(page);
    await page.locator(pesquisa.campo_descricao).fill(descricao);
    await page.locator(pesquisa.botao_buscar).click();

    const linha = page.getByRole('grid').getByRole('row').filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
    await expect(linha).toHaveCount(1);
    await expect(linha.getByRole('gridcell', { name: preco, exact: true })).toBeVisible();
});
