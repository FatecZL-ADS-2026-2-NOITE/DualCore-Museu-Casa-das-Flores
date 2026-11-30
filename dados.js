/* =========================================================================
   dados.js · Vitrine Interativa · Casa das Rosas
   Cada objeto do array vira: card da grade, item da busca/filtro, ficha no
   modal e item da linha do tempo. Para incluir uma obra nova, basta copiar
   um objeto e colar no FIM do array (lembre da vírgula entre eles).

   Campos:
   - id                 identificador único (obra-01, obra-02...)
   - categoria          filtro: "concreta", "acervo", "casarao" ou "saraus"
   - categoriaLabel     nome da categoria que aparece na tela
   - codigo             selo curto do card (período, local ou status)
   - data               OPCIONAL, usada na linha do tempo: "2026-11-12", "1935-05" ou "1952"
                        (sem ela o script tenta ler o ano do campo codigo)
   - titulo, resumo     texto do card
   - imagem, alt        arquivo da imagem e descrição para leitores de tela
   - credito, direitos  crédito da foto e nota de direitos do card
   - visita             informação prática exibida na exposição/mapa
   - destaqueHome       true = aparece nos 3 cards da home
   - destaqueSpotlight  true = aparece no destaque do topo de exposicoes.html
   - ficha              conteúdo do modal (tag, descricao, audio, direitosCompletos)
   ========================================================================= */
window.OBRAS_VITRINE = [
  {
    id: "obra-01",
    categoria: "concreta",
    categoriaLabel: "Exposição Atual",
    codigo: "EM CARTAZ • 12/11 A 13/12/2026",
    data: "2026-11-12",
    titulo: "20 Mil Léguas Submarinas e outras viagens extraordinárias",
    resumo: "Mostra temporária e interativa em cartaz no museu, aberta gratuitamente ao público.",
    imagem: "assets/images/oficial/cr-exposicao-atual.webp",
    alt: "Cartaz oficial da exposição 20 Mil Léguas Submarinas na Casa das Rosas",
    credito: "casadasrosas.org.br • Em Cartaz",
    direitos: "Divulgação institucional autorizada",
    visita: "Salas expositivas • Ter a sáb, 10h às 22h; dom. e feriados, 10h às 18h • Entrada gratuita",
    destaqueHome: true,
    destaqueSpotlight: true,
    ficha: {
      tag: "Em Cartaz • 12/11 a 13/12/2026",
      descricao: "Exposição temporária e interativa em cartaz de 12/11 a 13/12/2026, com entrada gratuita, nas salas expositivas da Casa das Rosas, na Avenida Paulista.",
      audio: "Audiodescrição de abertura da exposição.",
      direitosCompletos: "Material oficial da Casa das Rosas. Uso institucional autorizado."
    }
  },
  {
    id: "obra-02",
    categoria: "acervo",
    categoriaLabel: "Acervo Haroldo",
    codigo: "ACERVO • BIBLIOTECA HAROLDO",
    titulo: "Biblioteca Haroldo de Campos",
    resumo: "O acervo bibliográfico do poeta e tradutor, hoje em reserva técnica em Barueri, com acesso presencial limitado.",
    imagem: "assets/images/oficial/cr-biblioteca-haroldo.webp",
    alt: "Estantes com livros da Biblioteca Haroldo de Campos na Casa das Rosas",
    credito: "Acervo Casa das Rosas",
    direitos: "Imagem institucional",
    visita: "Acervo em reserva técnica (Barueri) • Acesso presencial limitado",
    destaqueHome: true,
    ficha: {
      tag: "Acervo • Biblioteca Haroldo",
      descricao: "A Casa das Rosas é dedicada à poesia, à literatura e à memória cultural e difunde o acervo bibliográfico de Haroldo de Campos: livros, periódicos, documentos e objetos. O acervo está em reserva técnica em Barueri, o que limita o acesso presencial; parte dele já foi digitalizada.",
      audio: "Audiodescrição da biblioteca e de suas estantes.",
      direitosCompletos: "Imagem do acervo da Casa das Rosas. Uso institucional."
    }
  },
  {
    id: "obra-03",
    categoria: "acervo",
    categoriaLabel: "Acervo Haroldo",
    codigo: "ANOS 1950 • POESIA CONCRETA",
    data: "1952",
    titulo: "Eclosão da Poesia Concreta em São Paulo",
    resumo: "Haroldo de Campos, Augusto de Campos e Décio Pignatari fundam o movimento concretista.",
    imagem: "assets/images/oficial/cr-poesia-concreta.webp",
    alt: "Poema concreto impresso em página de revista dos anos 1950",
    credito: "Acervo Casa das Rosas",
    direitos: "Imagem institucional",
    visita: "Espaço Haroldo de Campos • Entrada gratuita",
    ficha: {
      tag: "Acervo • Anos 1950",
      descricao: "Nos anos 1950, em São Paulo, Haroldo de Campos, Augusto de Campos e Décio Pignatari fundam o movimento concretista, que renova a poesia brasileira.",
      audio: "Audiodescrição do poema visual exibido.",
      direitosCompletos: "Reprodução de acervo. Uso educacional e institucional."
    }
  },
  {
    id: "obra-04",
    categoria: "casarao",
    categoriaLabel: "Casarão & Jardim",
    codigo: "CASARÃO • 1927–1935",
    data: "1935",
    titulo: "Casarão eclético na Paulista",
    resumo: "Construído entre 1927 e 1935 pelo Escritório Ramos de Azevedo, em estilo eclético.",
    imagem: "assets/images/oficial/cr-casarao-1940.webp",
    alt: "Fachada do casarão eclético da Casa das Rosas, na Avenida Paulista",
    credito: "Acervo Casa das Rosas",
    direitos: "Imagem histórica institucional",
    visita: "Av. Paulista, 37 • Metrô Brigadeiro",
    destaqueHome: true,
    ficha: {
      tag: "Casarão • 1927–1935",
      descricao: "Construído entre 1927 e 1935 pelo Escritório Ramos de Azevedo (Severo & Villares), em estilo eclético, para Ernesto Dias de Castro e Lúcia Lacaze Ramos de Azevedo.",
      audio: "Audiodescrição da fachada do casarão.",
      direitosCompletos: "Imagem histórica do acervo da Casa das Rosas."
    }
  },
  {
    id: "obra-05",
    categoria: "casarao",
    categoriaLabel: "Casarão & Jardim",
    codigo: "CASARÃO • 1927",
    data: "1927",
    titulo: "Construção do Casarão na Avenida Paulista",
    resumo: "Registro do período de obras do casarão, iniciado em 1927.",
    imagem: "assets/images/oficial/cr-construcao-1927.webp",
    alt: "Fotografia antiga da construção do casarão na Avenida Paulista",
    credito: "Acervo Casa das Rosas",
    direitos: "Imagem histórica institucional",
    visita: "Av. Paulista, 37 • Metrô Brigadeiro",
    ficha: {
      tag: "Casarão • Construção",
      descricao: "As obras do casarão, projetado pelo Escritório Ramos de Azevedo, ocorreram entre 1927 e 1935 na Avenida Paulista.",
      audio: "Audiodescrição da fotografia de época.",
      direitosCompletos: "Imagem histórica do acervo da Casa das Rosas."
    }
  },
  {
    id: "obra-06",
    categoria: "casarao",
    categoriaLabel: "Casarão & Jardim",
    codigo: "JARDIM • ABERTO TODOS OS DIAS",
    titulo: "Jardim & Roseiral",
    resumo: "Jardim aberto diariamente das 7h às 22h, com acesso livre e Caffè Ristoro na edícula.",
    imagem: "assets/images/oficial/cr-jardim.webp",
    alt: "Jardim e roseiral da Casa das Rosas ao lado do casarão",
    credito: "Acervo Casa das Rosas",
    direitos: "Imagem institucional",
    visita: "Jardim • Aberto das 7h às 22h",
    ficha: {
      tag: "Jardim • 7h às 22h",
      descricao: "Aberto diariamente das 7h às 22h com acesso livre, o jardim convive com o Caffè Ristoro na edícula.",
      audio: "Audiodescrição do jardim e do roseiral.",
      direitosCompletos: "Imagem do acervo da Casa das Rosas. Uso institucional."
    }
  },
  {
    id: "obra-07",
    categoria: "saraus",
    categoriaLabel: "Saraus & Áudio",
    codigo: "SARAUS • PROGRAMAÇÃO",
    titulo: "Saraus e leituras em áudio",
    resumo: "Gravações de saraus, palestras e leituras da Casa das Rosas, hoje espalhadas pelas redes sociais do museu.",
    imagem: "assets/images/oficial/cr-saraus.webp",
    alt: "Pessoas reunidas em um sarau de poesia no jardim da Casa das Rosas",
    credito: "Acervo Casa das Rosas",
    direitos: "Imagem institucional",
    visita: "Consulte a programação • Entrada gratuita",
    ficha: {
      tag: "Saraus & Áudio",
      descricao: "A Casa das Rosas tem gravações de saraus, palestras e leituras, hoje espalhadas pelas redes sociais. Reunir esse material em um ponto único é uma das propostas do projeto.",
      audio: "Audiodescrição a definir.",
      direitosCompletos: "Direitos a confirmar com a instituição."
    }
  }
];
