// Configuração
const COLS = 5;              // cada palavra tem 5 letras (colunas)
const MAX_TENTATIVAS = 6;    // até 6 linhas para tentar

// Palavras secretas das duas grades
const palavraSecretaGrade1 = ['P', 'A', 'N', 'O', 'S'];
const palavraSecretaGrade2 = ['C', 'L', 'A', 'V', 'A'];

// Estado do jogo
let tentativaAtual = 0;
let grade1Resolvida = false;
let grade2Resolvida = false;

// Pega todos os inputs de uma linha específica
function rowInputs(gradeId, tentativa) {
  return Array.from(
    document.querySelectorAll(`#${gradeId} .linha:nth-child(${tentativa + 1}) .letra`)
  );
}
function linhaG1() { return rowInputs('grade1', tentativaAtual); }
function linhaG2() { return rowInputs('grade2', tentativaAtual); }

// Desabilita totalmente uma grade (quando já foi resolvida)
function desabilitarGrade(gradeId) {
  document.querySelectorAll(`#${gradeId} .letra`).forEach(inp => inp.disabled = true);
  document.querySelectorAll(`#${gradeId} .linha`).forEach(l => l.classList.add('linha-inativa'));
}

function atualizarHabilitacao() {
  // por padrão, deixa todas as linhas inativas
  document.querySelectorAll('.linha').forEach(l => l.classList.add('linha-inativa'));
  document.querySelectorAll('.letra').forEach(inp => inp.disabled = true);

  if (tentativaAtual < MAX_TENTATIVAS) {
    const g1 = linhaG1();
    const g2 = linhaG2();

    // Se a grade 1 ainda não foi resolvida, habilita sua linha atual
    if (!grade1Resolvida) {
      g1.forEach(inp => inp.disabled = false);
      g1[0].parentElement.classList.remove('linha-inativa');
    } else {
      desabilitarGrade("grade1");
    }

    // Se grade 2 ainda não foi resolvida, habilita sua linha atual
    if (!grade2Resolvida) {
      g2.forEach(inp => inp.disabled = false);
      g2[0].parentElement.classList.remove('linha-inativa');
    } else {
      desabilitarGrade("grade2");
    }
  }
}

// Inserção de letras
function insertLetter(letter) {
  const g1 = linhaG1();
  const g2 = linhaG2();
  const active = document.activeElement;

  if (active && active.classList.contains('letra') && !active.disabled) {
    active.value = letter;

    // Se está na grade 1
    let idx = g1.indexOf(active);
    if (idx !== -1 && !grade1Resolvida) {
      if (!grade2Resolvida) g2[idx].value = letter; // sincroniza com grade2
      if (idx < COLS - 1) g1[idx + 1].focus();      // pula pro próximo
      return;
    }

    // Se está na grade 2
    idx = g2.indexOf(active);
    if (idx !== -1 && !grade2Resolvida) {
      if (!grade1Resolvida) g1[idx].value = letter;
      if (idx < COLS - 1) g2[idx + 1].focus();
      return;
    }
  }
}

// Deleta letra atual e volta uma casa
function deleteLetter() {
  const g1 = linhaG1();
  const g2 = linhaG2();
  const active = document.activeElement;

  if (active && active.classList.contains('letra') && !active.disabled) {
    let idx = g1.indexOf(active);
    if (idx !== -1 && !grade1Resolvida) {
      g1[idx].value = '';
      if (!grade2Resolvida) g2[idx].value = '';
      if (idx > 0) g1[idx - 1].focus();
      return;
    }

    idx = g2.indexOf(active);
    if (idx !== -1 && !grade2Resolvida) {
      g2[idx].value = '';
      if (!grade1Resolvida) g1[idx].value = '';
      if (idx > 0) g2[idx - 1].focus();
      return;
    }
  }
}

// Verificação de letras
function verificarGrade(inputs, palavraSecreta) {
  let venceu = true;
  const cont = {};
  palavraSecreta.forEach(l => cont[l] = (cont[l] || 0) + 1);

  // Primeiro - marca as letras que estão corretas
  inputs.forEach((inp, i) => {
    const L = (inp.value || '').toUpperCase();
    if (L === palavraSecreta[i]) {
      inp.classList.add('correta');
      cont[L]--;
    } else {
      venceu = false;
    }
  });

  // Depois - marca as que estão presentes ou ausentes
  inputs.forEach((inp, i) => {
    if (!inp.classList.contains('correta')) {
      const L = (inp.value || '').toUpperCase();
      if (cont[L] > 0) {
        inp.classList.add('presente');
        cont[L]--;
      } else {
        inp.classList.add('ausente');
      }
    }
  });

  return venceu;
}

// Verifica as duas grades e retorna se ambas foram resolvidas
function verificarStatus() {
  if (!grade1Resolvida) {
    if (verificarGrade(linhaG1(), palavraSecretaGrade1)) {
      grade1Resolvida = true;
      desabilitarGrade("grade1");
    }
  }
  if (!grade2Resolvida) {
    if (verificarGrade(linhaG2(), palavraSecretaGrade2)) {
      grade2Resolvida = true;
      desabilitarGrade("grade2");
    }
  }
  return grade1Resolvida && grade2Resolvida;
}

// Passa para a próxima linha
function avancarTentativa() {
  if (tentativaAtual < MAX_TENTATIVAS - 1) {
    tentativaAtual++;
    atualizarHabilitacao();
    if (!grade1Resolvida) linhaG1()[0].focus();
    else if (!grade2Resolvida) linhaG2()[0].focus();
  } else {
    // Derrota
    setTimeout(() => {
      alert("Poxa, não foi dessa vez!\nAs palavras eram:\n" +
        palavraSecretaGrade1.join('') + " e " + palavraSecretaGrade2.join(''));
      document.querySelectorAll('.letra').forEach(i => i.disabled = true);
    }, 200);
  }
}

// Teclado físico
document.addEventListener('keydown', (e) => {
  const key = e.key;

  if (/^[a-z]$/i.test(key)) {
    e.preventDefault();
    insertLetter(key.toUpperCase());
    return;
  }

  if (key === 'Backspace') {
    e.preventDefault();
    deleteLetter();
    return;
  }

  if (key === 'Enter') {
    e.preventDefault();
    const g1 = linhaG1();
    const g2 = linhaG2();
    const completas1 = grade1Resolvida || g1.every(i => i.value !== '');
    const completas2 = grade2Resolvida || g2.every(i => i.value !== '');

    if (!(completas1 && completas2)) return;

    if (verificarStatus()) {
      setTimeout(() => {
        alert("Parabéns, você acertou as duas palavras!");
        document.querySelectorAll('.letra').forEach(i => i.disabled = true);
      }, 200);
      return;
    }
    avancarTentativa();
  }

  // Navegar com as setinhas do teclado ← →
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const active = document.activeElement;
    if (active && active.classList.contains('letra') && !active.disabled) {
      const gradeId = active.closest('.grade-do-jogo').id;
      const inputs = rowInputs(gradeId, tentativaAtual);
      const currentIndex = inputs.indexOf(active);

      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        inputs[currentIndex - 1].focus();
      } else if (e.key === 'ArrowRight' && currentIndex < inputs.length - 1) {
        inputs[currentIndex + 1].focus();
      }
    }
  }
});

// Teclado virtual
document.addEventListener('DOMContentLoaded', () => {
  atualizarHabilitacao();
  if (!grade1Resolvida) linhaG1()[0].focus();
  else if (!grade2Resolvida) linhaG2()[0].focus();

  // Clique nas letras do teclado
  document.querySelectorAll('.teclado').forEach(btn => {
    btn.addEventListener('click', () => {
      const L = btn.textContent.trim().toUpperCase();
      let active = document.activeElement;
      if (!(active && active.classList.contains('letra') && !active.disabled)) {
        let linhaAtiva = !grade1Resolvida ? linhaG1() : (!grade2Resolvida ? linhaG2() : null);
        if (linhaAtiva) {
          const alvo = linhaAtiva.find(inp => inp.value === '') || linhaAtiva[COLS - 1];
          alvo.focus();
        }
      }

      insertLetter(L);
    });
  });

  // Espaço funciona como Tab
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      const active = document.activeElement;
      if (active && active.classList.contains("letra") && !active.disabled) {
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

  // Enter do teclado virtual
  const enter = document.querySelector('.enter');
  if (enter) enter.addEventListener('click', () => {
    const evento = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    document.dispatchEvent(evento);
  });

  // Delete do teclado virtual
  const back = document.querySelector('.backspace');
  if (back) back.addEventListener('click', () => {
    let active = document.activeElement;
    if (!(active && active.classList.contains('letra') && !active.disabled)) {
      let linhaAtiva = !grade1Resolvida ? linhaG1() : (!grade2Resolvida ? linhaG2() : null);
      if (linhaAtiva) {
        const alvo = linhaAtiva.findLast(inp => inp.value !== '') || linhaAtiva[0];
        alvo.focus();
      }
    }
    const evento = new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true });
    document.dispatchEvent(evento);
  });
});