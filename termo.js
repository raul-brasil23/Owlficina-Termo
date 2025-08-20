// O estado de cada tentativa (6 tentativas no total)
const estadoDoJogo = [
  ['', '', '', '', ''],
  ['', '', '', '', ''],
  ['', '', '', '', ''],
  ['', '', '', '', ''],
  ['', '', '', '', ''],
  ['', '', '', '', '']
];

// Palavra que o jogador precisa acertar
const palavraSecreta = ['V', 'A', 'S', 'C', 'O'];

// Controle da tentativa atual e posição da letra
let tentativaAtual = 0; 
let letraAtual = 0;    

// Função que desabilita inputs que já foram verificados
function bloquearInputsClassificados() {
    const todasAsLetras = document.querySelectorAll('.letra');
    todasAsLetras.forEach(input => {
        if (
            input.classList.contains('correta') ||
            input.classList.contains('espera') ||
            input.classList.contains('presente') ||
            input.classList.contains('ausente')
        ) {
            input.disabled = true; // bloqueia se já foi classificado
        } else {
            input.disabled = false; // deixa ativo se ainda tá jogando
        }
    });
}

// Função que verifica a tentativa do jogador
function verificarStatus() {
    const inputs = document.querySelectorAll(`#L${tentativaAtual} .letra`);
    let status = [];
    let status_do_jogo = true;

    // Conta quantas vezes cada letra aparece na palavra secreta
    let contagem = {};
    palavraSecreta.forEach(letra => {
        contagem[letra] = (contagem[letra] || 0) + 1;
    });

    // Primeiro - marca as letras que estão corretas
    inputs.forEach((input, i) => {
        const letraDigitada = input.value.toUpperCase();
        if (letraDigitada === palavraSecreta[i]) {
            input.classList.add('correta');
            status.push('correta');
            contagem[letraDigitada]--;
        } else {
            status.push(null); 
            status_do_jogo = false;
        }
    });

    // Depois - marca as que estão presentes ou ausentes
    inputs.forEach((input, i) => {
        if (status[i] === null) {
            const letraDigitada = input.value.toUpperCase();
            if (contagem[letraDigitada] > 0) {
                input.classList.add('presente');
                status[i] = 'presente';
                contagem[letraDigitada]--;
            } else {
                input.classList.add('ausente');
                status[i] = 'ausente';
            }
        }
    });

    if(!status_do_jogo){
        estadoDoJogo[tentativaAtual] = status;
    }

    return status_do_jogo;
}

// Ativa a linha seguinte (tirando a classe "espera")
function reinicializarLinha(tentativaAtual) {
    const inputs = document.querySelectorAll(`#L${tentativaAtual} .letra`);
    inputs.forEach(input => input.classList.remove('espera'));
}

// Controle do Enter e setas do teclado físico
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const inputs = document.querySelectorAll(`#L${tentativaAtual} .letra`);
        
        // Só verifica se a palavra estiver completa
        if ([...inputs].every(inp => inp.value !== '')) {
            let status_do_jogo = verificarStatus();

            if(status_do_jogo){
                // Vitória com delay de 200ms para mostrar a cor das letras antes do allert
                setTimeout(() => {
                    alert("Parabéns, você acertou a palavra secreta!");
                    document.querySelectorAll('.letra').forEach(el => el.disabled = true);
                }, 200);
                return;
            }

            if (tentativaAtual < 5) {
                // Vai para a próxima linha
                tentativaAtual++;
                letraAtual = 0;
                reinicializarLinha(tentativaAtual);
                bloquearInputsClassificados();
                document.querySelector(`#L${tentativaAtual} .letra`).focus();
            } else {
                // Derrota com delay de 200ms para mostrar a cor das letras antes do allert
                setTimeout(() => {
                    alert("Poxa, não foi dessa vez! A palavra era: " + palavraSecreta.join(''));
                    document.querySelectorAll('.letra').forEach(el => el.disabled = true);
                }, 200);
            }
        }
    }

    // Navegar com as setinhas do teclado ← →
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const active = document.activeElement;
        if (active && active.classList.contains('letra')) {
            const inputs = document.querySelectorAll(`#L${tentativaAtual} .letra`);
            const currentIndex = Array.from(inputs).indexOf(active);
            
            if (e.key === 'ArrowLeft' && currentIndex > 0) {
                inputs[currentIndex - 1].focus();
            } else if (e.key === 'ArrowRight' && currentIndex < inputs.length - 1) {
                inputs[currentIndex + 1].focus();
            }
        }
    }
});

// DOM
document.addEventListener('DOMContentLoaded', () => {
    bloquearInputsClassificados();

    // Quando digitar uma letra dar Tab e pular para o próximo quadrado
    document.querySelectorAll('.letra').forEach((input, index, all) => {
        input.addEventListener('input', () => {
            const valor = input.value.toUpperCase();
            input.value = valor;
            if (valor && index < all.length - 1) {
                const linhaAtual = Math.floor(index / 5);
                const linhaProx = Math.floor((index + 1) / 5);
                if (linhaAtual === linhaProx) {
                    all[index + 1].focus();
                }
            }
        });

        // Apaga e volta uma letra
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace') {
                if (input.value === '' && index > 0) {
                    const anterior = all[index - 1];
                    anterior.focus();
                    anterior.value = '';
                    e.preventDefault();
                }
            }
        });
    });

    // Espaço funciona como Tab
    document.addEventListener("keydown", (e) => {
        if (e.code === "Space") {
            e.preventDefault();
            const active = document.activeElement;
            if (active && active.classList.contains("letra")) {
                const linha = active.parentElement.querySelectorAll(".letra");
                const idx = Array.from(linha).indexOf(active);
                if (idx < linha.length - 1) {
                    linha[idx + 1].focus();
                }
            }
        }
    });

    // Só aceita letras de A-Z
    document.addEventListener("beforeinput", (e) => {
        if (e.inputType === "insertText") {
            const val = e.data.toUpperCase();
            if (!/^[A-Z]$/.test(val)) {
                e.preventDefault();
            }
        }
    });

    // Funcionamento do teclado virtual
    document.querySelectorAll('.teclado').forEach(botao =>{
        botao.addEventListener('click', () => {
            const letra = botao.textContent.trim().toUpperCase();
            const inputs = document.querySelectorAll(`#L${tentativaAtual} .letra`);
            for (let i = 0; i < inputs.length; i++) {
                if (inputs[i].value === '' && !inputs[i].disabled) {
                    inputs[i].value = letra;
                    if (i < inputs.length - 1) inputs[i + 1].focus();
                    break;
                }
            }
        });
    });

    // Botão Enter do teclado virtual
    const enter = document.querySelector('#teclado-do-jogo .enter');
    if (enter) enter.addEventListener('click', () => {
        const eventoEnter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
        document.dispatchEvent(eventoEnter);        
    });

    // Botão Delete do teclado virtual
    const deletar = document.querySelector('#teclado-do-jogo .backspace');
    if (deletar) deletar.addEventListener('click', () => {
        const inputs = document.querySelectorAll(`#L${tentativaAtual} .letra`);
        for (let i = inputs.length - 1; i >= 0; i--) {
            if (inputs[i].disabled) continue;
            if (inputs[i].value !== '') {
                inputs[i].value = '';
                inputs[i].focus();
                break;
            } else if (i > 0 && inputs[i - 1].value !== '') {
                inputs[i - 1].value = '';
                inputs[i - 1].focus();
                break;
            }
        }
    });
});