const container = document.querySelector(".cards-container");
const botao = document.querySelector("#botao-noticias");

if (container && botao) {

    const totalCards = container.children.length;

    if (totalCards <= 3) {
        botao.hidden = true;
    } else {
        botao.hidden = false;

        botao.addEventListener("click", function() {

            container.classList.toggle("mostrar-todos");

            if (container.classList.contains("mostrar-todos")) {
                botao.textContent = "Ocultar notícias antigas";
            } else {
                botao.textContent = "Notícias antigas";
            }

        });
    }
}

const botaoModo = document.querySelector("#alternar-modo");

if (botaoModo) {

    const modoSalvo = localStorage.getItem("modo-serio");

    if (modoSalvo === "ativado") {
        document.body.classList.add("modo-serio");
        botaoModo.textContent = "Ativar modo atual";
    }

    botaoModo.addEventListener("click", function() {

        document.body.classList.toggle("modo-serio");

        const modoSerioAtivo = document.body.classList.contains("modo-serio");

        if (modoSerioAtivo) {
            localStorage.setItem("modo-serio", "ativado");
            botaoModo.textContent = "Ativar modo atual";
        } else {
            localStorage.setItem("modo-serio", "desativado");
            botaoModo.textContent = "Ativar modo sério";
        }

    });
}

const limitesEnergia = {
    facil: 5,
    medio: 10,
    dificil: 15,
    entusiasta: Infinity
};

const limitesPorNoticia = {
    facil: 1,
    medio: 2,
    dificil: 3,
    entusiasta: 3
};

const seletorDificuldadeQuiz = document.querySelector("#dificuldade");
const contadorEnergiasRestantes = document.querySelector("#energias-disponiveis");
const botaoAbandonar = document.querySelector("#abandonar-partida");

function atualizarEnergiasRestantes() {

    if (!contadorEnergiasRestantes) {
        return;
    }

    const dificuldadeAtual = localStorage.getItem("dificuldade");

    if (!dificuldadeAtual || limitesEnergia[dificuldadeAtual] === undefined) {
        contadorEnergiasRestantes.textContent = "0";
        return;
    }

    if (dificuldadeAtual === "entusiasta") {
        contadorEnergiasRestantes.textContent = "Ilimitadas";
        return;
    }

    const partida = JSON.parse(localStorage.getItem("partida-quiz")) || {
        dificuldade: dificuldadeAtual,
        depositos: {}
    };

    const totalDepositado = Object.values(partida.depositos)
        .reduce(function(total, quantidade) {
            return total + quantidade;
        }, 0);

    contadorEnergiasRestantes.textContent =
        limitesEnergia[dificuldadeAtual] - totalDepositado;
}

if (seletorDificuldadeQuiz) {

    const dificuldadeSalva = localStorage.getItem("dificuldade");

    if (dificuldadeSalva) {
        seletorDificuldadeQuiz.value = dificuldadeSalva;
    }

    const partidaEmAndamento =
        localStorage.getItem("partida-em-andamento") === "true";

    if (partidaEmAndamento) {
        seletorDificuldadeQuiz.disabled = true;
    }

    seletorDificuldadeQuiz.addEventListener("change", function() {

        if (localStorage.getItem("partida-em-andamento") === "true") {
            return;
        }

        const dificuldadeEscolhida = seletorDificuldadeQuiz.value;

        localStorage.setItem("dificuldade", dificuldadeEscolhida);

        console.log("Dificuldade salva:", dificuldadeEscolhida);

        atualizarEnergiasRestantes();

    });

}

const botoesEnergia = document.querySelectorAll("[data-depositar-energia]");

botoesEnergia.forEach(function(botaoEnergia) {

    const noticia = botaoEnergia.closest("[data-noticia]");

    if (!noticia) {
        return;
    }

    const idNoticia = noticia.dataset.noticia;
    const contador = noticia.querySelector("[data-contador-energia]");

    const dificuldadeSalva = localStorage.getItem("dificuldade");

    const partidaInicial = JSON.parse(localStorage.getItem("partida-quiz")) || {
        dificuldade: dificuldadeSalva,
        depositos: {}
    };

    const quantidadeInicial = partidaInicial.depositos[idNoticia] || 0;

    if (contador) {
        contador.textContent = quantidadeInicial;
    }

    if (!dificuldadeSalva) {
        botaoEnergia.disabled = true;
        botaoEnergia.textContent = "Escolha uma dificuldade primeiro";
    } else {
        botaoEnergia.disabled = false;
        botaoEnergia.textContent = "Depositar energia";
    }

    botaoEnergia.addEventListener("click", function() {

        const dificuldadeAtual = localStorage.getItem("dificuldade");

        if (!dificuldadeAtual || limitesEnergia[dificuldadeAtual] === undefined) {
            return;
        }

        let partidaAtual = JSON.parse(localStorage.getItem("partida-quiz")) || {
            dificuldade: dificuldadeAtual,
            depositos: {}
        };

        const totalAtual = Object.values(partidaAtual.depositos)
            .reduce(function(total, quantidade) {
                return total + quantidade;
            }, 0);

        const quantidadeAtual = partidaAtual.depositos[idNoticia] || 0;

        const limiteAtual = limitesEnergia[dificuldadeAtual];

        if (quantidadeAtual >= limitesPorNoticia[dificuldadeAtual]) {
            return;
        }

        if (totalAtual >= limiteAtual) {
            return;
        }

        partidaAtual.dificuldade = dificuldadeAtual;

        partidaAtual.depositos[idNoticia] = quantidadeAtual + 1;

        const partidaJaIniciada =
            localStorage.getItem("partida-em-andamento") === "true";

        localStorage.setItem("partida-quiz", JSON.stringify(partidaAtual));

        localStorage.setItem("partida-em-andamento", "true");

        if (contador) {
            contador.textContent = partidaAtual.depositos[idNoticia];
        }

        console.log("Energia depositada:", idNoticia);

        if (!partidaJaIniciada) {
            console.log("Partida iniciada!");
        }

    });

});

if (botaoAbandonar) {

    botaoAbandonar.addEventListener("click", function() {

        localStorage.removeItem("partida-quiz");
        localStorage.removeItem("partida-em-andamento");
        localStorage.removeItem("dificuldade");

        if (seletorDificuldadeQuiz) {
            seletorDificuldadeQuiz.disabled = false;
            seletorDificuldadeQuiz.value = "";
        }

        atualizarEnergiasRestantes();

        console.log("Partida abandonada!");

    });

}

atualizarEnergiasRestantes();

console.log("Sistema carregado com sucesso!");

const perguntas = {

    SB1: [
        {
            pergunta: "Segundo a pesquisa da METR, o que foi identificado sobre a evolução dos modelos de IA da Anthropic?",
            alternativas: {
                A: "Estão evoluindo aproximadamente duas vezes mais rápido em tarefas específicas.",
                B: "Pararam de apresentar melhorias.",
                C: "Estão sendo desenvolvidos sem participação humana.",
                D: "Estão deixando de ser utilizados em pesquisas."
            },
            correta: "A"
        },
        {
            pergunta: "Qual é uma das principais razões apontadas para a aceleração no desenvolvimento dos modelos?",
            alternativas: {
                A: "A substituição completa dos pesquisadores por máquinas.",
                B: "O uso da própria IA em atividades como programação, experimentos e pesquisas técnicas.",
                C: "A redução das avaliações de desempenho.",
                D: "A interrupção das pesquisas realizadas pelas equipes."
            },
            correta: "B"
        },
        {
            pergunta: "Por que a participação crescente da IA no próprio desenvolvimento tecnológico pode gerar preocupações?",
            alternativas: {
                A: "Porque impede que novos modelos sejam criados.",
                B: "Porque elimina a necessidade de avaliar os sistemas.",
                C: "Porque pode dificultar o acompanhamento das capacidades, a avaliação dos riscos e o controle humano.",
                D: "Porque torna impossível utilizar IA em pesquisas científicas."
            },
            correta: "C"
        }
    ],

    SB2: [
        {
            pergunta: "Qual é o tema principal da notícia sobre o Brasil?",
            alternativas: {
                A: "Ataques hackers contra instituições brasileiras.",
                B: "Criação de novos computadores.",
                C: "Expansão das redes sociais.",
                D: "Desenvolvimento de jogos digitais."
            },
            correta: "A"
        },
        {
            pergunta: "Quais instituições foram mencionadas entre os alvos dos ataques?",
            alternativas: {
                A: "Escolas e universidades.",
                B: "Tesouro, Porto de Santos e Caixa Vida e Previdência.",
                C: "Hospitais e bibliotecas.",
                D: "Empresas de entretenimento."
            },
            correta: "B"
        },
        {
            pergunta: "Qual é uma das principais consequências possíveis de ataques hackers contra instituições?",
            alternativas: {
                A: "Melhoria automática dos sistemas.",
                B: "Aumento da velocidade da internet.",
                C: "Comprometimento de dados e interrupção de serviços.",
                D: "Eliminação de todas as vulnerabilidades."
            },
            correta: "C"
        }
    ],

    SB3: [
        {
            pergunta: "Qual tecnologia é utilizada na bateria apresentada na notícia?",
            alternativas: {
                A: "Íons de sódio.",
                B: "Combustível nuclear.",
                C: "Hidrogênio líquido.",
                D: "Carvão mineral."
            },
            correta: "A"
        },
        {
            pergunta: "Em qual país fica a universidade relacionada à invenção?",
            alternativas: {
                A: "Brasil.",
                B: "Reino Unido.",
                C: "Japão.",
                D: "Canadá."
            },
            correta: "B"
        },
        {
            pergunta: "Qual é uma das características que torna as baterias de íons de sódio interessantes para pesquisas?",
            alternativas: {
                A: "Dependem exclusivamente de petróleo.",
                B: "Não armazenam energia.",
                C: "Utilizam sódio, um elemento mais abundante que o lítio.",
                D: "Funcionam sem qualquer reação química."
            },
            correta: "C"
        }
    ],

    SB4: [
        {
            pergunta: "Qual é a principal área de atuação da Cloudflare?",
            alternativas: {
                A: "Proteção e infraestrutura de serviços na internet.",
                B: "Fabricação de automóveis.",
                C: "Produção de alimentos.",
                D: "Desenvolvimento de satélites."
            },
            correta: "A"
        },
        {
            pergunta: "Qual é uma das funções dos serviços da Cloudflare?",
            alternativas: {
                A: "Substituir todos os computadores.",
                B: "Ajudar a proteger e monitorar conexões e aplicações.",
                C: "Fabricar processadores.",
                D: "Controlar o fornecimento de energia elétrica."
            },
            correta: "B"
        },
        {
            pergunta: "Por que o monitoramento de desempenho é importante em serviços de rede?",
            alternativas: {
                A: "Porque elimina a necessidade de segurança.",
                B: "Porque impede qualquer acesso à internet.",
                C: "Porque ajuda a identificar problemas e melhorar a disponibilidade dos serviços.",
                D: "Porque substitui os servidores."
            },
            correta: "C"
        }
    ],

    SB5: [
        {
            pergunta: "Qual é uma das principais preocupações relacionadas à expansão dos data centers?",
            alternativas: {
                A: "Consumo elevado de energia elétrica.",
                B: "Falta de jogos digitais.",
                C: "Redução do uso de computadores.",
                D: "Desaparecimento das redes de internet."
            },
            correta: "A"
        },
        {
            pergunta: "Por que os data centers precisam de tanta energia?",
            alternativas: {
                A: "Porque funcionam apenas durante o dia.",
                B: "Porque mantêm servidores e sistemas de refrigeração funcionando.",
                C: "Porque produzem combustíveis.",
                D: "Porque substituem usinas elétricas."
            },
            correta: "B"
        },
        {
            pergunta: "Qual pode ser uma consequência ambiental do crescimento descontrolado do consumo energético?",
            alternativas: {
                A: "Redução automática da poluição.",
                B: "Fim da necessidade de eletricidade.",
                C: "Aumento da pressão sobre a geração e a distribuição de energia.",
                D: "Desaparecimento dos impactos ambientais."
            },
            correta: "C"
        }
    ],

    SB6: [
        {
            pergunta: "Qual assunto está relacionado à notícia?",
            alternativas: {
                A: "Protestos e discussões sobre a expansão de data centers.",
                B: "Competições de robótica.",
                C: "Novas redes sociais.",
                D: "Produção de celulares."
            },
            correta: "A"
        },
        {
            pergunta: "Em qual país acontecem as discussões mencionadas?",
            alternativas: {
                A: "Brasil.",
                B: "Estados Unidos.",
                C: "China.",
                D: "Alemanha."
            },
            correta: "B"
        },
        {
            pergunta: "Por que a expansão dos data centers pode gerar conflitos com comunidades locais?",
            alternativas: {
                A: "Porque elimina todos os serviços digitais.",
                B: "Porque impede a construção de estradas.",
                C: "Porque pode aumentar a demanda por energia, água e infraestrutura.",
                D: "Porque proíbe o uso de computadores."
            },
            correta: "C"
        }
    ],

    SB7: [
        {
            pergunta: "Qual é o assunto central desta notícia?",
            alternativas: {
                A: "Mudanças nas jurisdições dos Estados Unidos relacionadas aos data centers.",
                B: "Criação de uma nova rede social.",
                C: "Lançamento de um videogame.",
                D: "Desenvolvimento de baterias."
            },
            correta: "A"
        },
        {
            pergunta: "O que uma jurisdição determina?",
            alternativas: {
                A: "A velocidade de um computador.",
                B: "A autoridade legal de uma região ou órgão sobre determinados assuntos.",
                C: "A capacidade de armazenamento de um servidor.",
                D: "O consumo de energia de um processador."
            },
            correta: "B"
        },
        {
            pergunta: "Por que questões de jurisdição são importantes para data centers?",
            alternativas: {
                A: "Porque determinam a cor dos servidores.",
                B: "Porque definem a velocidade da internet mundial.",
                C: "Porque podem influenciar regras legais, responsabilidades e fiscalização.",
                D: "Porque eliminam a necessidade de legislação."
            },
            correta: "C"
        }
    ],

    SB8: [
        {
            pergunta: "Qual empresa desenvolveu a IA mencionada na notícia?",
            alternativas: {
                A: "Google.",
                B: "Microsoft.",
                C: "Apple.",
                D: "Samsung."
            },
            correta: "A"
        },
        {
            pergunta: "Qual é o objetivo da tecnologia apresentada?",
            alternativas: {
                A: "Substituir todos os trabalhadores.",
                B: "Ensinar robôs a realizar tarefas mais complexas.",
                C: "Criar exclusivamente jogos.",
                D: "Controlar redes elétricas."
            },
            correta: "B"
        },
        {
            pergunta: "Como a inteligência artificial pode ajudar robôs a executar tarefas complexas?",
            alternativas: {
                A: "Eliminando todos os sensores.",
                B: "Impedindo que aprendam com dados.",
                C: "Ajudando a interpretar informações e planejar ações.",
                D: "Retirando a necessidade de programação e treinamento."
            },
            correta: "C"
        }
    ],

    SB9: [
        {
            pergunta: "Qual empresa está relacionada à notícia sobre o gerenciador de senhas?",
            alternativas: {
                A: "mSecure.",
                B: "Google.",
                C: "NVIDIA.",
                D: "Cloudflare."
            },
            correta: "A"
        },
        {
            pergunta: "Qual é a principal finalidade de um gerenciador de senhas?",
            alternativas: {
                A: "Criar redes sociais.",
                B: "Armazenar e organizar senhas com segurança.",
                C: "Aumentar a velocidade do computador.",
                D: "Substituir sistemas operacionais."
            },
            correta: "B"
        },
        {
            pergunta: "Por que um ataque contra um gerenciador de senhas pode ser preocupante?",
            alternativas: {
                A: "Porque impede a fabricação de computadores.",
                B: "Porque afeta somente a aparência do aplicativo.",
                C: "Porque pode colocar informações de acesso dos usuários em risco.",
                D: "Porque elimina a necessidade de autenticação."
            },
            correta: "C"
        }
    ],

    SB10: [
        {
            pergunta: "Qual empresa anunciou que começou a negociar suas ações na Nasdaq?",
            alternativas: {
                A: "Agility Robotics.",
                B: "PrimeBOT.",
                C: "Cloudflare.",
                D: "Anthropic."
            },
            correta: "A"
        },
        {
            pergunta: "Em qual setor a Agility Robotics atua?",
            alternativas: {
                A: "Agricultura.",
                B: "Robótica.",
                C: "Produção de alimentos.",
                D: "Telecomunicações."
            },
            correta: "B"
        },
        {
            pergunta: "O que significa uma empresa negociar suas ações em uma bolsa de valores?",
            alternativas: {
                A: "Que deixou de produzir seus produtos.",
                B: "Que passou a pertencer ao governo.",
                C: "Que suas ações podem ser compradas e vendidas por investidores.",
                D: "Que não precisa mais prestar contas."
            },
            correta: "C"
        }
    ],

    SB11: [
        {
            pergunta: "Qual empresa chinesa está relacionada à notícia?",
            alternativas: {
                A: "PrimeBOT.",
                B: "Agility Robotics.",
                C: "Cloudflare.",
                D: "Anthropic."
            },
            correta: "A"
        },
        {
            pergunta: "Qual marca de produção a empresa anunciou ter alcançado?",
            alternativas: {
                A: "Mil robôs industriais.",
                B: "10 mil robôs pessoais produzidos.",
                C: "100 mil computadores.",
                D: "Um milhão de celulares."
            },
            correta: "B"
        },
        {
            pergunta: "O que o aumento da produção de robôs pessoais pode indicar?",
            alternativas: {
                A: "O fim da pesquisa em robótica.",
                B: "A redução da automação.",
                C: "O crescimento da capacidade industrial e do mercado de robôs.",
                D: "A substituição de todos os equipamentos eletrônicos."
            },
            correta: "C"
        }
    ],

    "monitoramento-ambiental-inteligente": [
        {
            pergunta: "Qual é o tema principal do projeto apresentado?",
            alternativas: {
                A: "Monitoramento ambiental inteligente.",
                B: "Produção de videogames.",
                C: "Criação de redes sociais.",
                D: "Comércio eletrônico."
            },
            correta: "A"
        },
        {
            pergunta: "Quais tecnologias podem ajudar no monitoramento ambiental?",
            alternativas: {
                A: "Impressoras e teclados.",
                B: "Inteligência artificial, drones e satélites.",
                C: "Televisores e videogames.",
                D: "Calculadoras e projetores."
            },
            correta: "B"
        },
        {
            pergunta: "Qual é uma vantagem de utilizar tecnologias inteligentes na fiscalização ambiental?",
            alternativas: {
                A: "Impedir a coleta de informações.",
                B: "Eliminar a necessidade de observação.",
                C: "Identificar alterações ambientais e auxiliar na tomada de decisões.",
                D: "Substituir completamente a preservação ambiental."
            },
            correta: "C"
        }
    ],

    SB12: [
        {
            pergunta: "Quais pioneiros da computação foram relacionados ao conteúdo histórico?",
            alternativas: {
                A: "John Mauchly e J. Presper Eckert.",
                B: "Bill Gates e Steve Jobs.",
                C: "Larry Page e Sergey Brin.",
                D: "Dennis Ritchie e Linus Torvalds."
            },
            correta: "A"
        },
        {
            pergunta: "Qual computador ficou associado ao trabalho de Mauchly e Eckert?",
            alternativas: {
                A: "Apple I.",
                B: "ENIAC.",
                C: "IBM PC.",
                D: "Macintosh."
            },
            correta: "B"
        },
        {
            pergunta: "Qual foi a importância histórica do ENIAC?",
            alternativas: {
                A: "Foi o primeiro smartphone comercial.",
                B: "Foi criado para substituir a internet.",
                C: "Representou um marco no desenvolvimento dos computadores eletrônicos.",
                D: "Foi o primeiro robô humanoide."
            },
            correta: "C"
        }
    ],

    SB13: [
        {
            pergunta: "O que é um data center?",
            alternativas: {
                A: "Uma instalação que reúne servidores e equipamentos de tecnologia.",
                B: "Uma loja de computadores.",
                C: "Um aplicativo de mensagens.",
                D: "Uma estação de rádio."
            },
            correta: "A"
        },
        {
            pergunta: "Qual equipamento é fundamental em um data center?",
            alternativas: {
                A: "Máquina de lavar.",
                B: "Servidor.",
                C: "Televisão doméstica.",
                D: "Impressora fotográfica."
            },
            correta: "B"
        },
        {
            pergunta: "Por que os sistemas de refrigeração são importantes nesses ambientes?",
            alternativas: {
                A: "Para aumentar a umidade dos servidores.",
                B: "Para substituir os sistemas de armazenamento.",
                C: "Para controlar a temperatura dos equipamentos e evitar superaquecimento.",
                D: "Para gerar dados automaticamente."
            },
            correta: "C"
        }
    ],

    SB14: [
        {
            pergunta: "Qual pesquisador é conhecido por ter criado o termo inteligência artificial?",
            alternativas: {
                A: "John McCarthy.",
                B: "Alan Turing.",
                C: "Charles Babbage.",
                D: "Tim Berners-Lee."
            },
            correta: "A"
        },
        {
            pergunta: "Em qual década o termo inteligência artificial ganhou destaque?",
            alternativas: {
                A: "Década de 1920.",
                B: "Década de 1950.",
                C: "Década de 1980.",
                D: "Década de 2010."
            },
            correta: "B"
        },
        {
            pergunta: "Qual evento histórico é associado ao início formal da área de inteligência artificial?",
            alternativas: {
                A: "Criação da internet comercial.",
                B: "Lançamento do primeiro smartphone.",
                C: "Conferência de Dartmouth, em 1956.",
                D: "Criação das redes sociais."
            },
            correta: "C"
        }
    ],

    SB15: [
        {
            pergunta: "O que é inteligência artificial?",
            alternativas: {
                A: "Uma área da computação que desenvolve sistemas capazes de realizar tarefas associadas à inteligência.",
                B: "Um tipo de bateria.",
                C: "Um equipamento de refrigeração.",
                D: "Uma linguagem exclusiva de programação."
            },
            correta: "A"
        },
        {
            pergunta: "Qual é um exemplo de aplicação da inteligência artificial?",
            alternativas: {
                A: "Uma cadeira comum.",
                B: "Um sistema que reconhece imagens.",
                C: "Uma lâmpada sem componentes eletrônicos.",
                D: "Um cabo de energia."
            },
            correta: "B"
        },
        {
            pergunta: "Como sistemas de IA geralmente melhoram seu desempenho?",
            alternativas: {
                A: "Ignorando os dados disponíveis.",
                B: "Eliminando os algoritmos.",
                C: "Utilizando dados, treinamento e métodos computacionais.",
                D: "Funcionando sem qualquer processamento."
            },
            correta: "C"
        }
    ],

    SB16: [
        {
            pergunta: "Qual é o assunto central deste conteúdo histórico?",
            alternativas: {
                A: "A história dos criadores e pioneiros da robótica.",
                B: "A história dos navegadores de internet.",
                C: "A criação das redes sociais.",
                D: "A fabricação de baterias."
            },
            correta: "A"
        },
        {
            pergunta: "Qual pioneiro é frequentemente associado à criação do primeiro robô industrial programável?",
            alternativas: {
                A: "John McCarthy.",
                B: "George Devol.",
                C: "Steve Jobs.",
                D: "Willis Ware."
            },
            correta: "B"
        },
        {
            pergunta: "Qual foi a importância da criação dos primeiros robôs industriais?",
            alternativas: {
                A: "Eliminar todos os computadores.",
                B: "Substituir a eletricidade.",
                C: "Permitir a automação de tarefas em processos industriais.",
                D: "Impedir a evolução das fábricas."
            },
            correta: "C"
        }
    ],

    SB17: [
        {
            pergunta: "O que é robótica?",
            alternativas: {
                A: "Área que envolve a criação e o desenvolvimento de robôs.",
                B: "Estudo exclusivo de plantas.",
                C: "Área dedicada somente à produção de alimentos.",
                D: "Um tipo de rede social."
            },
            correta: "A"
        },
        {
            pergunta: "Qual componente permite que um robô perceba informações do ambiente?",
            alternativas: {
                A: "Alto-falante.",
                B: "Sensor.",
                C: "Monitor.",
                D: "Impressora."
            },
            correta: "B"
        },
        {
            pergunta: "Como a inteligência artificial pode contribuir para a robótica?",
            alternativas: {
                A: "Impedindo a realização de tarefas.",
                B: "Eliminando todos os componentes físicos.",
                C: "Permitindo interpretar informações e adaptar comportamentos.",
                D: "Substituindo todos os sensores por telas."
            },
            correta: "C"
        }
    ],

    SB18: [
        {
            pergunta: "Qual pesquisador foi relacionado à história da segurança da informação?",
            alternativas: {
                A: "Willis Ware.",
                B: "John McCarthy.",
                C: "George Devol.",
                D: "J. Presper Eckert."
            },
            correta: "A"
        },
        {
            pergunta: "Qual era uma das principais preocupações dos primeiros estudos de segurança computacional?",
            alternativas: {
                A: "Melhorar gráficos de videogames.",
                B: "Proteger informações e controlar o acesso aos computadores.",
                C: "Aumentar o tamanho dos monitores.",
                D: "Criar redes sociais."
            },
            correta: "B"
        },
        {
            pergunta: "Por que os trabalhos históricos de Willis Ware foram importantes?",
            alternativas: {
                A: "Porque inventaram os smartphones.",
                B: "Porque eliminaram todos os riscos digitais.",
                C: "Porque contribuíram para discussões sobre proteção e segurança de sistemas computacionais.",
                D: "Porque criaram os primeiros videogames."
            },
            correta: "C"
        }
    ],

    SB19: [
        {
            pergunta: "O que é segurança da informação?",
            alternativas: {
                A: "Proteção das informações contra acessos, alterações e perdas indevidas.",
                B: "Criação de conteúdos para redes sociais.",
                C: "Fabricação de computadores.",
                D: "Instalação de jogos."
            },
            correta: "A"
        },
        {
            pergunta: "Quais são os três princípios da tríade CIA?",
            alternativas: {
                A: "Controle, Internet e Automação.",
                B: "Confidencialidade, Integridade e Disponibilidade.",
                C: "Computação, Inteligência e Acesso.",
                D: "Conexão, Identidade e Armazenamento."
            },
            correta: "B"
        },
        {
            pergunta: "O que significa garantir a integridade de uma informação?",
            alternativas: {
                A: "Permitir que qualquer pessoa acesse os dados.",
                B: "Apagar os dados depois do uso.",
                C: "Garantir que a informação não seja alterada indevidamente.",
                D: "Impedir que a informação seja armazenada."
            },
            correta: "C"
        }
    ]

};

function obterPerguntasDesbloqueadas() {

    const partida = JSON.parse(localStorage.getItem("partida-quiz"));

    if (!partida) {
        return {};
    }

    const perguntasDesbloqueadas = {};

    for (const idNoticia in partida.depositos) {

        const quantidade = partida.depositos[idNoticia];
        const perguntasNoticia = perguntas[idNoticia];

        if (!perguntasNoticia) {
            continue;
        }

        perguntasDesbloqueadas[idNoticia] =
            perguntasNoticia.slice(0, quantidade);

    }

    return perguntasDesbloqueadas;
}

function exibirPerguntas() {

    const perguntasDesbloqueadas = obterPerguntasDesbloqueadas();
    const listaPerguntas = document.querySelector("#lista-perguntas");

    if (!listaPerguntas) {
        return;
    }

    listaPerguntas.innerHTML = "";

    let totalPerguntas = 0;

    for (const idNoticia in perguntasDesbloqueadas) {

        const titulo = document.createElement("h2");
        titulo.textContent = "Notícia " + idNoticia;

        listaPerguntas.appendChild(titulo);

        const perguntasNoticia = perguntasDesbloqueadas[idNoticia];

        perguntasNoticia.forEach(function(pergunta, indice) {

            totalPerguntas++;

            const containerPergunta = document.createElement("div");

            const enunciado = document.createElement("p");
            enunciado.textContent = (indice + 1) + ". " + pergunta.pergunta;

            containerPergunta.appendChild(enunciado);

            for (const letra in pergunta.alternativas) {

                const label = document.createElement("label");
                const radio = document.createElement("input");
                const texto = document.createElement("span");

                radio.type = "radio";
                radio.name = "resposta-" + idNoticia + "-" + indice;
                radio.value = letra;

                texto.textContent = " " + pergunta.alternativas[letra];

                label.appendChild(radio);
                label.appendChild(texto);

                containerPergunta.appendChild(label);
                containerPergunta.appendChild(document.createElement("br"));

            }

            listaPerguntas.appendChild(containerPergunta);

        });

    }

    if (totalPerguntas === 0) {
        listaPerguntas.textContent = "Deposite energias nas notícias para desbloquear perguntas.";
    }

}


if (document.querySelector("#area-perguntas")) {
    exibirPerguntas();
}

const botaoResponder = document.querySelector("#responder-pergunta");

if (botaoResponder) {

    botaoResponder.addEventListener("click", function() {

        const perguntasDesbloqueadas = obterPerguntasDesbloqueadas();

        let acertos = 0;
        let totalPerguntas = 0;
        let perguntasSemResposta = 0;

        for (const idNoticia in perguntasDesbloqueadas) {

            const perguntasNoticia = perguntasDesbloqueadas[idNoticia];

            perguntasNoticia.forEach(function(pergunta, indice) {

                totalPerguntas++;

                const respostaSelecionada = document.querySelector(
                    'input[name="resposta-' + idNoticia + '-' + indice + '"]:checked'
                );

                if (!respostaSelecionada) {
                    perguntasSemResposta++;
                    return;
                }

                if (respostaSelecionada.value === pergunta.correta) {
                    acertos++;
                }

            });

        }

        if (totalPerguntas === 0) {
            alert("Não existem perguntas disponíveis nesta partida.");
            return;
        }

        if (perguntasSemResposta > 0) {
            alert("Responda todas as perguntas antes de continuar!");
            return;
        }

        const resultado = document.createElement("p");

        resultado.id = "resultado-quiz";
        resultado.textContent =
            "Partida finalizada! Você acertou " + acertos +
            " de " + totalPerguntas + " perguntas!";

        botaoResponder.insertAdjacentElement("afterend", resultado);

        const alternativas = document.querySelectorAll(
            '#lista-perguntas input[type="radio"]'
        );

        alternativas.forEach(function(alternativa) {
            alternativa.disabled = true;
        });

        botaoResponder.disabled = true;

        localStorage.removeItem("partida-quiz");
        localStorage.removeItem("partida-em-andamento");
        localStorage.removeItem("dificuldade");

        if (seletorDificuldadeQuiz) {
            seletorDificuldadeQuiz.disabled = false;
            seletorDificuldadeQuiz.value = "";
        }

        atualizarEnergiasRestantes();

        console.log("Partida finalizada!");

    });

}

const botaoSecreto = document.querySelector("#botao-secreto");
const painelSecreto = document.querySelector("#painel-secreto");

if (botaoSecreto && painelSecreto) {

    botaoSecreto.addEventListener("click", function() {

        painelSecreto.hidden = !painelSecreto.hidden;

    });

}

const senhaSecreta = document.querySelector("#senha-secreta");
const entrarSecreto = document.querySelector("#entrar-secreto");
const mensagemSecreta = document.querySelector("#mensagem-secreta");

if (senhaSecreta && entrarSecreto && mensagemSecreta) {
    entrarSecreto.addEventListener("click", function() {

        if (senhaSecreta.value === "071111") {
            window.location.href = "Segredo.html";
        } else {
            mensagemSecreta.textContent = "Senha incorreta!";
            senhaSecreta.value = "";
        }

    });
}