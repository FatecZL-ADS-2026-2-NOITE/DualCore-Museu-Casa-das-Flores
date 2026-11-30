/* =========================================================================
   script.js · Vitrine Interativa · Casa das Rosas
   VERSÃO COMPLETA (reescrita): obras + cadastro de visitantes que grava em dadoscl.js

   Regras do projeto respeitadas aqui:
   - JavaScript puro, sem biblioteca e sem módulos (abre com duplo clique)
   - obras lidas de window.OBRAS_VITRINE (dados.js), nunca escritas aqui
   - cadastros de visitantes vão para window.CLIENTES_VISITANTES (dadoscl.js)
   - nada de localStorage/sessionStorage e nenhum backend
   - texto entra sempre por textContent (nunca innerHTML com dado do array)
   ========================================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     0. CONFIGURAÇÃO (um lugar só para mexer em números e padrões)
     --------------------------------------------------------------------- */
  const CONFIG = {
    MAX_HOME: 3,          // quantos cards aparecem na home
    FONTE_MIN: 85,        // % mínimo do tamanho de fonte
    FONTE_MAX: 130,       // % máximo do tamanho de fonte
    FONTE_PASSO: 5,       // % por clique em A- / A+
    VISAO_INICIAL: 'grade' // 'grade' ou 'linha' (modo inicial das obras)
  };

  /* Ganchos: partes do código que só existem em etapas posteriores se
     "penduram" aqui, sem precisar mexer nas funções já escritas. */
  const ganchos = {
    aoAtualizarLista: [], // recebe a lista de obras já filtrada
    aoAbrirModal: [],
    aoFecharModal: []
  };

  const modulos = []; // funções iniciar...() registradas ao longo do arquivo
  const registrar = (fn) => modulos.push(fn);

  /* ---------------------------------------------------------------------
     1. UTILITÁRIOS
     --------------------------------------------------------------------- */
  const $ = (seletor, raiz) => (raiz || document).querySelector(seletor);
  const $$ = (seletor, raiz) => Array.from((raiz || document).querySelectorAll(seletor));

  /* Tratamento de texto da busca: minúsculas, sem acento, sem espaço nas
     pontas. Assim "Casarão", "casarao" e " CASARÃO " são a mesma coisa. */
  function normalizar(texto) {
    return String(texto == null ? '' : texto)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /* Lê o array do dados.js. Se o arquivo faltar, devolve lista vazia e a
     página continua viva (sem erro no console). */
  function obterObras() {
    return Array.isArray(window.OBRAS_VITRINE) ? window.OBRAS_VITRINE : [];
  }

  /* Lê "ficha.descricao" dentro de um objeto. */
  function valorCampo(dados, caminho) {
    return caminho.split('.').reduce(function (acc, chave) {
      return acc == null ? acc : acc[chave];
    }, dados);
  }

  /* Clona um <template> e preenche todo elemento [data-campo="..."].
     Imagem recebe src + alt; o resto recebe textContent. */
  function preencher(tpl, dados) {
    const raiz = tpl.content.cloneNode(true).firstElementChild;
    $$('[data-campo]', raiz).forEach(function (el) {
      const valor = valorCampo(dados, el.getAttribute('data-campo'));
      if (el.tagName === 'IMG') {
        if (valor) { el.src = valor; } else { el.removeAttribute('src'); }
        el.alt = dados.alt || dados.titulo || '';
      } else {
        el.textContent = valor == null ? '' : String(valor);
      }
    });
    return raiz;
  }

  function rolarPara(elemento) {
    if (elemento && typeof elemento.scrollIntoView === 'function') {
      elemento.scrollIntoView({ block: 'start' }); // o CSS já cuida do smooth
    }
  }

  function mensagemVazia(container, texto) {
    const p = document.createElement('p');
    p.className = 'sem-resultado';
    p.style.gridColumn = '1 / -1';
    p.textContent = texto;
    container.appendChild(p);
  }

  /* ---------------------------------------------------------------------
     2. ACESSIBILIDADE NO TOPO (todas as páginas)
     --------------------------------------------------------------------- */
  function iniciarAcessibilidade() {
    const raiz = document.documentElement;
    let tamanho = 100; // % do tamanho de fonte (não persiste: sem localStorage)

    function aplicarFonte() { raiz.style.fontSize = tamanho + '%'; }

    const menos = $('#fonte-diminuir');
    const mais = $('#fonte-aumentar');
    if (menos) {
      menos.addEventListener('click', function () {
        tamanho = Math.max(CONFIG.FONTE_MIN, tamanho - CONFIG.FONTE_PASSO);
        aplicarFonte();
      });
    }
    if (mais) {
      mais.addEventListener('click', function () {
        tamanho = Math.min(CONFIG.FONTE_MAX, tamanho + CONFIG.FONTE_PASSO);
        aplicarFonte();
      });
    }

    const contraste = $('#alto-contraste');
    if (contraste) {
      contraste.addEventListener('click', function () {
        const ligado = raiz.getAttribute('data-contrast') === 'high';
        if (ligado) { raiz.removeAttribute('data-contrast'); }
        else { raiz.setAttribute('data-contrast', 'high'); }
        contraste.setAttribute('aria-pressed', String(!ligado));
      });
    }
  }
  registrar(iniciarAcessibilidade);

  /* ---------------------------------------------------------------------
     3. MENU RESPONSIVO (.btn-menu abre #navegacao-principal)
     --------------------------------------------------------------------- */
  function iniciarMenu() {
    const botao = $('.btn-menu');
    const nav = $('#navegacao-principal');
    if (!botao || !nav) { return; }

    function definir(aberto) {
      nav.classList.toggle('is-open', aberto);
      botao.setAttribute('aria-expanded', String(aberto));
    }

    botao.addEventListener('click', function () {
      definir(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { definir(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        definir(false);
        botao.focus(); // teclado: devolve o foco ao botão que abriu
      }
    });
  }
  registrar(iniciarMenu);

  /* ---------------------------------------------------------------------
     4. HOME: cards em destaque vindos do dados.js
     --------------------------------------------------------------------- */
  function iniciarHome() {
    const grade = $('#vitrine-home-grade');
    const tpl = $('#tpl-obra-home');
    if (!grade || !tpl) { return; }

    const obras = obterObras();
    let lista = obras.filter(function (o) { return o.destaqueHome; });
    if (!lista.length) { lista = obras; } // sem nenhuma marcada: usa as primeiras

    grade.replaceChildren();
    if (!lista.length) {
      mensagemVazia(grade, 'Nenhuma obra cadastrada no momento.');
      return;
    }
    lista.slice(0, CONFIG.MAX_HOME).forEach(function (obra) {
      grade.appendChild(preencher(tpl, obra));
    });
  }
  registrar(iniciarHome);

  /* ---------------------------------------------------------------------
     5. HOME: abas da linha do tempo histórica (épocas)
        aba [data-epoca="X"]  <->  painel [data-painel-epoca="X"]
     --------------------------------------------------------------------- */
  function iniciarEpocas() {
    const abas = $$('[data-epoca]');
    const paineis = $$('[data-painel-epoca]');
    if (!abas.length) { return; }

    function ativar(epoca) {
      abas.forEach(function (aba) {
        const ativa = aba.getAttribute('data-epoca') === epoca;
        aba.classList.toggle('is-active', ativa);
        aba.setAttribute('aria-selected', String(ativa));
        aba.tabIndex = ativa ? 0 : -1; // só a aba ativa entra na ordem do Tab
      });
      paineis.forEach(function (painel) {
        painel.classList.toggle('is-hidden', painel.getAttribute('data-painel-epoca') !== epoca);
      });
    }

    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { ativar(aba.getAttribute('data-epoca')); });
      aba.addEventListener('keydown', function (e) {
        let alvo = null;
        if (e.key === 'ArrowRight') { alvo = abas[(i + 1) % abas.length]; }
        if (e.key === 'ArrowLeft') { alvo = abas[(i - 1 + abas.length) % abas.length]; }
        if (e.key === 'Home') { alvo = abas[0]; }
        if (e.key === 'End') { alvo = abas[abas.length - 1]; }
        if (alvo) {
          e.preventDefault();
          ativar(alvo.getAttribute('data-epoca'));
          alvo.focus();
        }
      });
    });

    const inicial = abas.find(function (a) { return a.classList.contains('is-active'); }) || abas[0];
    ativar(inicial.getAttribute('data-epoca'));
  }
  registrar(iniciarEpocas);

  /* ---------------------------------------------------------------------
     6. EXPOSIÇÕES: estado, exposições derivadas e destaque
     --------------------------------------------------------------------- */
  const estado = { filtro: 'todas', busca: '' };

  /* Uma exposição por categoria do dados.js. Representante: a obra marcada
     com destaqueSpotlight dentro da categoria (ou a primeira dela).
     Obra nova em categoria nova gera exposição nova, sem mexer no código. */
  function agruparExposicoes(obras) {
    const grupos = new Map();
    obras.forEach(function (obra) {
      if (!grupos.has(obra.categoria)) { grupos.set(obra.categoria, []); }
      grupos.get(obra.categoria).push(obra);
    });
    return Array.from(grupos).map(function (par) {
      const itens = par[1];
      const rep = itens.find(function (o) { return o.destaqueSpotlight; }) || itens[0];
      return {
        categoria: par[0],
        imagem: rep.imagem,
        alt: rep.alt,
        status: rep.categoriaLabel,
        periodo: rep.codigo,
        local: rep.visita,
        titulo: rep.titulo,
        resumo: rep.resumo,
        total: itens.length
      };
    });
  }

  function renderExposicoes() {
    const grade = $('#grade-exposicoes');
    const tpl = $('#tpl-exposicao');
    if (!grade || !tpl) { return; }
    grade.replaceChildren();
    const lista = agruparExposicoes(obterObras());
    if (!lista.length) {
      mensagemVazia(grade, 'Nenhuma exposição cadastrada no momento.');
      return;
    }
    lista.forEach(function (exp) {
      const card = preencher(tpl, exp);
      $$('[data-selecionar-exposicao]', card).forEach(function (el) {
        el.setAttribute('data-selecionar-exposicao', exp.categoria);
      });
      grade.appendChild(card);
    });
  }

  function renderDestaque() {
    const alvo = $('#vitrine-destaque');
    const tpl = $('#tpl-obra-destaque');
    if (!alvo || !tpl) { return; }
    alvo.replaceChildren();
    const obras = obterObras();
    const obra = obras.find(function (o) { return o.destaqueSpotlight; }) || obras[0];
    if (!obra) { return; }
    const no = preencher(tpl, obra);
    $$('[data-abrir-obra]', no).forEach(function (el) {
      el.setAttribute('data-abrir-obra', obra.id);
    });
    alvo.appendChild(no);
  }

  /* ---------------------------------------------------------------------
     7. BUSCA + FILTRO + CONTAGEM DAS OBRAS
        Busca: normaliza (sem acento/maiúscula) e exige TODAS as palavras
        digitadas em algum dos campos de texto da obra.
     --------------------------------------------------------------------- */
  function textoPesquisavel(obra) {
    const ficha = obra.ficha || {};
    return normalizar([
      obra.titulo, obra.resumo, obra.categoriaLabel, obra.codigo,
      obra.visita, obra.credito, ficha.tag, ficha.descricao
    ].join(' '));
  }

  function correspondeBusca(obra, termo) {
    const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
    if (!palavras.length) { return true; }
    const alvo = textoPesquisavel(obra);
    return palavras.every(function (p) { return alvo.indexOf(p) !== -1; });
  }

  function filtrarObras(obras) {
    return obras.filter(function (obra) {
      const categoriaOk = estado.filtro === 'todas' || obra.categoria === estado.filtro;
      return categoriaOk && correspondeBusca(obra, estado.busca);
    });
  }

  function renderObras() {
    const grade = $('#grade-obras');
    const tpl = $('#tpl-obra-vitrine');
    if (!grade || !tpl) { return; }

    const todas = obterObras();
    const lista = filtrarObras(todas);

    grade.replaceChildren();
    lista.forEach(function (obra) {
      const card = preencher(tpl, obra);
      card.setAttribute('data-categoria', obra.categoria);
      $$('[data-abrir-obra]', card).forEach(function (el) {
        el.setAttribute('data-abrir-obra', obra.id);
      });
      grade.appendChild(card);
    });
    if (!lista.length) {
      mensagemVazia(grade, 'Nenhuma obra encontrada. Tente outra palavra ou limpe os filtros.');
    }

    const contagem = $('#contagem-obras');
    if (contagem) {
      contagem.textContent = lista.length === 0
        ? 'Nenhuma obra encontrada'
        : 'Exibindo ' + lista.length + ' de ' + todas.length + (todas.length === 1 ? ' obra' : ' obras');
    }

    ganchos.aoAtualizarLista.forEach(function (fn) { fn(lista); });
  }

  function definirFiltro(valor) {
    const botoes = $$('[data-filtro]');
    const existe = botoes.some(function (b) { return b.getAttribute('data-filtro') === valor; });
    estado.filtro = existe ? valor : 'todas';
    botoes.forEach(function (b) {
      const ativo = b.getAttribute('data-filtro') === estado.filtro;
      b.classList.toggle('is-active', ativo);
      b.setAttribute('aria-pressed', String(ativo));
    });
    renderObras();
  }

  function limparBusca() {
    const campo = $('#busca-exposicoes');
    if (campo) { campo.value = ''; }
    estado.busca = '';
  }

  function selecionarExposicao(categoria) {
    limparBusca();
    definirFiltro(categoria);
    rolarPara($('#secao-obras-exposicao'));
  }

  function iniciarBuscaEFiltros() {
    const campo = $('#busca-exposicoes');
    if (campo) {
      campo.addEventListener('input', function () {
        estado.busca = campo.value;
        renderObras();
      });
    }
    const voltar = $('#btn-voltar-exposicoes');
    if (voltar) {
      voltar.addEventListener('click', function () {
        limparBusca();
        definirFiltro('todas'); // o link #secao-exposicoes faz a rolagem
      });
    }
  }

  /* ---------------------------------------------------------------------
     8. CLIQUES (um ouvinte só no document, vale para cards criados depois)
     --------------------------------------------------------------------- */
  function iniciarCliques() {
    document.addEventListener('click', function (e) {
      const selecionar = e.target.closest('[data-selecionar-exposicao]');
      if (selecionar) {
        e.preventDefault();
        selecionarExposicao(selecionar.getAttribute('data-selecionar-exposicao'));
        return;
      }

      const filtro = e.target.closest('[data-filtro]');
      if (filtro) {
        definirFiltro(filtro.getAttribute('data-filtro'));
        return;
      }

      // card inteiro clicável: repassa o clique para o link/botão de dentro
      const card = e.target.closest('.card-clicavel');
      if (card && !e.target.closest('a, button, input')) {
        const acao = card.querySelector('.card-acao-link');
        if (acao) { acao.click(); }
      }
    });
  }
  registrar(iniciarCliques);

  function iniciarExposicoes() {
    if (!$('#grade-obras') && !$('#grade-exposicoes')) { return; }
    renderExposicoes();
    renderDestaque();
    iniciarBuscaEFiltros();
    renderObras();
  }
  registrar(iniciarExposicoes);
  /* ---------------------------------------------------------------------
     9. MAPA INTERATIVO (zonas do SVG + botões usam [data-sala])
     --------------------------------------------------------------------- */
  function iniciarMapa() {
    const elementos = $$('[data-sala]');
    if (!elementos.length) { return; }
    const exposicoes = agruparExposicoes(obterObras());
    const salaDe = function (el) { return el.getAttribute('data-sala'); };

    function ativar(sala) {
      elementos.forEach(function (el) {
        const ativo = salaDe(el) === sala;
        el.classList.toggle('is-active', ativo);
        el.setAttribute('aria-pressed', String(ativo));
      });
      const exp = exposicoes.find(function (e) { return e.categoria === sala; });
      if (exp) {
        const etiqueta = $('#mapa-sala-etiqueta');
        const titulo = $('#mapa-sala-titulo');
        const descricao = $('#mapa-sala-descricao');
        if (etiqueta) { etiqueta.textContent = exp.local || exp.status || ''; }
        if (titulo) { titulo.textContent = exp.titulo || ''; }
        if (descricao) { descricao.textContent = exp.resumo || ''; }
      }
      const link = $('#mapa-sala-link');
      if (link) { link.setAttribute('data-selecionar-exposicao', sala); }
    }

    elementos.forEach(function (el) {
      el.addEventListener('click', function () { ativar(salaDe(el)); });
      if (el.tagName.toLowerCase() !== 'button') { // zonas do SVG: Enter/Espaço
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            ativar(salaDe(el));
          }
        });
      }
    });

    const inicial = elementos.find(function (el) { return el.classList.contains('is-active'); });
    if (inicial) { ativar(salaDe(inicial)); }
  }

  registrar(iniciarMapa);

  /* ---------------------------------------------------------------------
     10. MODAL CURATORIAL (<dialog id="modal-curatorial">)
     --------------------------------------------------------------------- */
  let gatilhoDoModal = null;

  function abrirObra(id, gatilho) {
    const obra = obterObras().find(function (o) { return String(o.id) === String(id); });
    const dialogo = $('#modal-curatorial');
    if (!obra || !dialogo) { return; }
    const ficha = obra.ficha || {};

    $('#modal-etiqueta').textContent = ficha.tag || obra.categoriaLabel || '';
    $('#modal-titulo').textContent = obra.titulo || '';
    const imagem = $('#modal-imagem');
    imagem.src = obra.imagem || '';
    imagem.alt = obra.alt || obra.titulo || '';
    $('#modal-descricao').textContent = ficha.descricao || obra.resumo || '';
    $('#modal-som').textContent = ficha.audio || '';
    $('#modal-direitos').textContent = ficha.direitosCompletos || obra.direitos || '';

    gatilhoDoModal = gatilho || document.activeElement;
    ganchos.aoAbrirModal.forEach(function (fn) { fn(); });
    if (typeof dialogo.showModal === 'function') { dialogo.showModal(); }
    else { dialogo.setAttribute('open', ''); }
  }

  function iniciarModal() {
    const dialogo = $('#modal-curatorial');
    if (!dialogo) { return; }

    const fechar = $('#modal-fechar');
    if (fechar) {
      fechar.addEventListener('click', function () {
        if (typeof dialogo.close === 'function') { dialogo.close(); }
        else { dialogo.removeAttribute('open'); }
      });
    }

    // clique fora da caixa (no fundo escurecido) também fecha
    dialogo.addEventListener('click', function (e) {
      const r = dialogo.getBoundingClientRect();
      const fora = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (fora && typeof dialogo.close === 'function') { dialogo.close(); }
    });

    // 'close' dispara com botão, Esc ou clique fora: um lugar só para limpar
    dialogo.addEventListener('close', function () {
      ganchos.aoFecharModal.forEach(function (fn) { fn(); });
      if (gatilhoDoModal && typeof gatilhoDoModal.focus === 'function') { gatilhoDoModal.focus(); }
    });
  }
  registrar(iniciarModal);

  // [data-abrir-obra] (cards, destaque, linha do tempo) abre a ficha
  function iniciarAberturaDaFicha() {
    document.addEventListener('click', function (e) {
      const abrir = e.target.closest('[data-abrir-obra]');
      if (abrir) { abrirObra(abrir.getAttribute('data-abrir-obra'), abrir); }
    });
  }
  registrar(iniciarAberturaDaFicha);

  /* ---------------------------------------------------------------------
     11. ÁUDIO-GUIA (speechSynthesis do navegador, sem arquivo de áudio)
     --------------------------------------------------------------------- */
  function iniciarAudioguia() {
    const botao = $('#btn-audioguia');
    const status = $('#audioguia-status');
    if (!botao || !status) { return; }

    const suportado = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    const ROTULO_OUVIR = '▶ Ouvir ficha da obra';
    const ROTULO_PARAR = '■ Parar áudio-guia';
    let falando = false;

    function atualizar(ativo, mensagem) {
      falando = ativo;
      botao.setAttribute('aria-pressed', String(ativo));
      botao.textContent = ativo ? ROTULO_PARAR : ROTULO_OUVIR;
      status.textContent = mensagem || '';
    }

    function parar(mensagem) {
      if (suportado) { window.speechSynthesis.cancel(); }
      atualizar(false, mensagem);
    }

    if (!suportado) {
      botao.disabled = true;
      status.textContent = 'Seu navegador não tem narração. Leia a ficha acima.';
      return;
    }

    botao.addEventListener('click', function () {
      if (falando) { parar('Narração interrompida.'); return; }

      const texto = [
        $('#modal-titulo').textContent,
        $('#modal-descricao').textContent,
        $('#modal-som').textContent
      ].filter(Boolean).join('. ');

      const fala = new SpeechSynthesisUtterance(texto);
      fala.lang = 'pt-BR';
      fala.rate = 0.95;
      fala.onend = function () { atualizar(false, 'Narração concluída.'); };
      fala.onerror = function (e) {
        // cancelar uma fala dispara "interrupted": não é erro de verdade
        if (e && (e.error === 'interrupted' || e.error === 'canceled')) { return; }
        atualizar(false, 'Não foi possível reproduzir a narração.');
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(fala);
      atualizar(true, 'Narrando a ficha da obra…');
    });

    // abrir ou fechar o modal sempre zera o áudio
    ganchos.aoAbrirModal.push(function () { parar(''); });
    ganchos.aoFecharModal.push(function () { parar(''); });
  }
  registrar(iniciarAudioguia);

  /* ---------------------------------------------------------------------
     12. CADASTRO DE VISITANTES (cadastro.html -> dadoscl.js)
         O navegador não consegue gravar dentro de um arquivo .js. Então:
         - enviarCadastro() simula um POST: valida e faz push no array
           window.CLIENTES_VISITANTES (declarado em dadoscl.js);
         - o array vive em memória até a página recarregar;
         - o botão "Baixar dadoscl.js atualizado" gera o arquivo com todos os
           cadastros para substituir o dadoscl.js do repositório.
         Sem localStorage e sem backend, como pede a prova.
     --------------------------------------------------------------------- */
  const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function listaClientes() {
    if (!Array.isArray(window.CLIENTES_VISITANTES)) { window.CLIENTES_VISITANTES = []; }
    return window.CLIENTES_VISITANTES;
  }

  /* "POST" simulado. Devolve { ok: true, cliente } ou { ok: false, campo, erro }. */
  function enviarCadastro(dados) {
    const lista = listaClientes();
    const nome = String(dados.nome || '').trim().replace(/\s+/g, ' ');
    const email = String(dados.email || '').trim().toLowerCase();

    if (!nome) { return { ok: false, campo: 'nome', erro: 'Informe seu nome.' }; }
    if (!EMAIL_VALIDO.test(email)) { return { ok: false, campo: 'email', erro: 'Informe um e-mail válido.' }; }
    if (lista.some(function (c) { return c.email === email; })) {
      return { ok: false, campo: 'email', erro: 'Este e-mail já está cadastrado.' };
    }

    const maior = lista.reduce(function (m, c) {
      return Math.max(m, parseInt(String(c.id).replace(/\D/g, ''), 10) || 0);
    }, 0);
    const cliente = {
      id: 'cl-' + String(maior + 1).padStart(3, '0'),
      nome: nome,
      email: email,
      aceitaNotificacoes: Boolean(dados.aceitaNotificacoes),
      cadastradoEm: new Date().toISOString()
    };
    lista.push(cliente);
    return { ok: true, cliente: cliente };
  }

  /* Texto completo de um dadoscl.js novo, com todos os cadastros atuais. */
  function textoArquivoClientes() {
    return '/* dadoscl.js · cadastros de visitantes da Casa das Rosas\n'
      + '   Gerado pelo site em ' + new Date().toISOString() + '.\n'
      + '   Campos: id, nome, email, aceitaNotificacoes, cadastradoEm.\n'
      + '   Contém dados pessoais: não publique cadastros reais em repositório aberto. */\n'
      + 'window.CLIENTES_VISITANTES = ' + JSON.stringify(listaClientes(), null, 2) + ';\n';
  }

  function baixarClientes() {
    const blob = new Blob([textoArquivoClientes()], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dadoscl.js';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function iniciarFormulario() {
    const form = $('#formulario-visitante');
    const retorno = $('#retorno-formulario');
    if (!form || !retorno) { return; }

    const campos = { nome: $('#nome-visitante'), email: $('#email-visitante') };
    const aceite = $('#aceita-notificacoes');
    let botaoBaixar = null;

    Object.keys(campos).forEach(function (chave) {
      campos[chave].addEventListener('input', function () { campos[chave].setCustomValidity(''); });
    });

    function atualizarBotaoBaixar() {
      if (!botaoBaixar) {
        botaoBaixar = criar('button', 'btn btn-secondary');
        botaoBaixar.type = 'button';
        botaoBaixar.style.marginTop = '1rem';
        botaoBaixar.addEventListener('click', baixarClientes);
        retorno.insertAdjacentElement('afterend', botaoBaixar);
      }
      const n = listaClientes().length;
      botaoBaixar.textContent = 'Baixar dadoscl.js atualizado (' + n + (n === 1 ? ' cadastro)' : ' cadastros)');
    }

    // o 'submit' só chega aqui se a validação nativa (required, type=email) passou
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const resposta = enviarCadastro({
        nome: campos.nome.value,
        email: campos.email.value,
        aceitaNotificacoes: aceite ? aceite.checked : false
      });

      if (!resposta.ok) {
        const campo = campos[resposta.campo];
        campo.setCustomValidity(resposta.erro);
        campo.reportValidity();
        return;
      }

      const primeiroNome = resposta.cliente.nome.split(' ')[0];
      retorno.textContent = 'Cadastro ' + resposta.cliente.id + ' recebido, ' + primeiroNome
        + '! Enviaremos novidades para ' + resposta.cliente.email + '. (Demonstração: sem back-end; '
        + 'o cadastro fica na memória até recarregar a página. Baixe o dadoscl.js para guardá-lo.)';
      retorno.classList.remove('is-hidden');
      atualizarBotaoBaixar();
      form.reset();
    });
  }
  registrar(iniciarFormulario);

  /* ---------------------------------------------------------------------
     13. LINHA DO TEMPO DAS OBRAS (ordenada por data)
         Data lida, nesta ordem, de:
           1) obra.data  -> "2026-11-12", "2026-11" ou "1940"
           2) obra.codigo -> "12/11 A 13/12/2026", "13/12/2026" ou um ano solto
         Sem nenhuma data: vai para o grupo "Sem data", no fim.
     --------------------------------------------------------------------- */
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  const doisDigitos = function (n) { return (n < 10 ? '0' : '') + n; };

  function montarData(ano, mes, dia, precisao) {
    if (mes < 1 || mes > 12 || dia < 1 || dia > 31) { return null; }
    let rotulo = String(ano);
    let iso = String(ano);
    if (precisao === 'mes') {
      rotulo = MESES[mes - 1] + ' de ' + ano;
      iso = ano + '-' + doisDigitos(mes);
    }
    if (precisao === 'dia') {
      rotulo = doisDigitos(dia) + '/' + doisDigitos(mes) + '/' + ano;
      iso = ano + '-' + doisDigitos(mes) + '-' + doisDigitos(dia);
    }
    return { ts: Date.UTC(ano, mes - 1, dia), ano: ano, rotulo: rotulo, iso: iso };
  }

  function extrairData(obra) {
    const campo = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(String(obra.data || '').trim());
    if (campo) {
      const mes = campo[2] ? Number(campo[2]) : 1;
      const dia = campo[3] ? Number(campo[3]) : 1;
      const precisao = campo[3] ? 'dia' : (campo[2] ? 'mes' : 'ano');
      return montarData(Number(campo[1]), mes, dia, precisao);
    }

    const codigo = String(obra.codigo || '');
    const anos = codigo.match(/\b(?:1[5-9]\d{2}|20\d{2})\b/g);
    const diaMes = /(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/.exec(codigo);
    if (diaMes) {
      const ano = diaMes[3] ? Number(diaMes[3]) : (anos ? Number(anos[anos.length - 1]) : null);
      if (ano) { return montarData(ano, Number(diaMes[2]), Number(diaMes[1]), 'dia'); }
    }
    if (anos) { return montarData(Number(anos[0]), 1, 1, 'ano'); }
    return null;
  }

  function ordenarPorData(obras) {
    return obras
      .map(function (obra) { return { obra: obra, data: extrairData(obra) }; })
      .sort(function (a, b) {
        if (a.data && b.data) {
          return a.data.ts - b.data.ts || String(a.obra.titulo).localeCompare(String(b.obra.titulo), 'pt-BR');
        }
        if (a.data) { return -1; }
        if (b.data) { return 1; }
        return String(a.obra.titulo).localeCompare(String(b.obra.titulo), 'pt-BR');
      });
  }

  function criar(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) { el.className = classe; }
    if (texto != null) { el.textContent = texto; }
    return el;
  }

  function criarCardCronologia(item) {
    const obra = item.obra;
    const card = criar('article', 'cronologia-card');

    const moldura = criar('div', 'cronologia-moldura');
    const img = document.createElement('img');
    if (obra.imagem) { img.src = obra.imagem; }
    img.alt = obra.alt || obra.titulo || '';
    img.loading = 'lazy';
    moldura.appendChild(img);

    const corpo = criar('div', 'cronologia-corpo');
    if (item.data) {
      const hora = criar('time', 'cronologia-data', item.data.rotulo);
      hora.setAttribute('datetime', item.data.iso);
      corpo.appendChild(hora);
    }
    corpo.appendChild(criar('h4', 'cronologia-titulo', obra.titulo));

    const extra = criar('div', 'cronologia-extra');
    extra.appendChild(criar('p', 'cronologia-resumo', obra.resumo));
    const botao = criar('button', 'card-acao-link', 'Ver ficha →');
    botao.type = 'button';
    botao.setAttribute('data-abrir-obra', obra.id);
    extra.appendChild(botao);
    corpo.appendChild(extra);

    card.appendChild(moldura);
    card.appendChild(corpo);
    return card;
  }

  function renderCronologia(lista) {
    const alvo = garantirCronologia();
    if (!alvo) { return; }
    alvo.replaceChildren();

    if (!lista.length) {
      alvo.appendChild(criar('p', 'sem-resultado', 'Nenhuma obra encontrada para a linha do tempo.'));
      return;
    }

    // agrupa por ano (ordem já cronológica); sem data cai em "Sem data"
    const grupos = new Map();
    ordenarPorData(lista).forEach(function (item) {
      const chave = item.data ? String(item.data.ano) : 'Sem data';
      if (!grupos.has(chave)) { grupos.set(chave, []); }
      grupos.get(chave).push(item);
    });

    const ol = criar('ol', 'cronologia-lista');
    ol.setAttribute('aria-label', 'Obras em ordem cronológica');
    grupos.forEach(function (itens, chave) {
      const grupo = criar('li', 'cronologia-grupo');
      grupo.appendChild(criar('h3', 'cronologia-ano', chave));
      const ul = criar('ul', 'cronologia-itens');
      itens.forEach(function (item) {
        const li = document.createElement('li');
        li.appendChild(criarCardCronologia(item));
        ul.appendChild(li);
      });
      grupo.appendChild(ul);
      ol.appendChild(grupo);
    });
    alvo.appendChild(ol);
  }

  /* Cria o container (e o seletor Grade | Linha do tempo) na primeira vez,
     logo antes de #grade-obras. Se o HTML já tiver #linha-tempo-obras,
     ele é reaproveitado. */
  function garantirCronologia() {
    let alvo = $('#linha-tempo-obras');
    const grade = $('#grade-obras');
    if (!grade) { return null; }
    if (alvo && $('[data-visao]')) { return alvo; }

    if (!alvo) {
      alvo = criar('div', 'cronologia');
      alvo.id = 'linha-tempo-obras';
      grade.parentNode.insertBefore(alvo, grade);
    }

    const seletor = criar('div', 'barra-filtros');
    seletor.setAttribute('role', 'group');
    seletor.setAttribute('aria-label', 'Modo de exibição das obras');
    [['grade', 'Grade'], ['linha', 'Linha do tempo']].forEach(function (par) {
      const b = criar('button', 'btn-filtro', par[1]);
      b.type = 'button';
      b.setAttribute('data-visao', par[0]);
      b.addEventListener('click', function () { aplicarVisao(par[0]); });
      seletor.appendChild(b);
    });
    alvo.parentNode.insertBefore(seletor, alvo);

    aplicarVisao(CONFIG.VISAO_INICIAL);
    return alvo;
  }

  function aplicarVisao(visao) {
    const grade = $('#grade-obras');
    const linha = $('#linha-tempo-obras');
    if (grade) { grade.classList.toggle('is-hidden', visao === 'linha'); }
    if (linha) { linha.classList.toggle('is-hidden', visao !== 'linha'); }
    $$('[data-visao]').forEach(function (b) {
      const ativo = b.getAttribute('data-visao') === visao;
      b.classList.toggle('is-active', ativo);
      b.setAttribute('aria-pressed', String(ativo));
    });
  }

  // a linha do tempo respeita a busca e o filtro: recebe a mesma lista da grade
  ganchos.aoAtualizarLista.push(renderCronologia);

  function iniciarCronologia() {
    const alvo = garantirCronologia();
    if (!alvo) { return; }

    // link externo (exposicoes.html#linha-tempo-obras) abre já na linha do tempo
    function seguirHash() {
      if (window.location.hash === '#linha-tempo-obras') {
        aplicarVisao('linha');
        rolarPara(alvo);
      }
    }
    seguirHash();
    window.addEventListener('hashchange', seguirHash);

    // card inteiro abre a ficha (o botão dentro dele já abre por conta própria)
    alvo.addEventListener('click', function (e) {
      const card = e.target.closest('.cronologia-card');
      if (card && !e.target.closest('button, a')) {
        const botao = card.querySelector('[data-abrir-obra]');
        if (botao) { botao.click(); }
      }
    });
  }
  registrar(iniciarCronologia);

  /* ---------------------------------------------------------------------
     FIM: roda cada módulo registrado. Um módulo com falha não derruba os
     outros (o erro aparece no console para ser corrigido).
     --------------------------------------------------------------------- */
  function iniciar() {
    modulos.forEach(function (fn) {
      try { fn(); } catch (erro) { console.error('[script.js] falha em ' + fn.name + ':', erro); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
