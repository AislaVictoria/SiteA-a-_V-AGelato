document.addEventListener('DOMContentLoaded', () => {

  // Modal final de dados do cliente
  const modal = document.getElementById('modal-finalizacao');

  // Modal de resumo do pedido
  const modalResumo = document.getElementById('modal-resumo');

  // Caixa fixa do resumo (carrinho)
  const resumo = document.getElementById('resumo-pedido');

  // Elementos internos do resumo
  const resumoItens = document.getElementById('resumo-itens');
  const resumoTotal = document.getElementById('resumo-total');
  const resumoFinalizar = document.getElementById('resumo-finalizar');

  // Elementos do resumo detalhado
  const resumoDetalhado = document.getElementById('resumo-detalhado');
  const resumoDetalhadoTotal = document.getElementById('resumo-detalhado-total');

  // Botões de fechar e continuar
  const fecharResumo = document.getElementById('fechar-resumo');
  const resumoContinuar = document.getElementById('resumo-continuar');
  const btnFecharModal = document.getElementById('fechar-modal');

  // Campos de entrega
  const tipoEntrega = document.getElementById('tipo-entrega');
  const campoEndereco = document.getElementById('campo-endereco');

 
  // Preço fixo por complemento
  const PRECO_COMPLEMENTO = 3;

  // Taxa fixa de entrega
  const TAXA_ENTREGA = 5;


  function calcularTotalPedido() {
    let total = 0;

    // Percorre todos os cards de açaí
    document.querySelectorAll('.card').forEach(card => {

      // Preço base do açaí
      const precoBase = Number(
        card.querySelector('.preco').textContent
          .replace('R$', '')
          .replace(',', '.')
      );

      // Percorre cada açaí montado dentro do card
      card.querySelectorAll('.acai-bloco').forEach(acai => {
        total += precoBase;
        total += acai.querySelectorAll('.item-escolhido').length * PRECO_COMPLEMENTO;
      });
    });

    // Adiciona taxa de entrega se necessário
    if (tipoEntrega.value === 'Entrega') {
      total += TAXA_ENTREGA;
    }

    return total;
  }


  function atualizarTotalModal() {
    const total = calcularTotalPedido();

    document.getElementById('total-pedido').textContent =
      `💰 Total: R$ ${total.toFixed(2).replace('.', ',')}`;
  }


  document.querySelectorAll('.card').forEach(card => {

    // Botões e áreas do card
    const btnMontar = card.querySelector('.btn-montar');
    const montagem = card.querySelector('.montagem');
    const listaEscolhidos = montagem.querySelector('.lista-escolhidos');
    const btnAddMais = montagem.querySelector('.btn-add-mais');
    const btnsAdd = montagem.querySelectorAll('.btn-add');

    // Controle interno
    let contador = 0;
    let acaiAtual = null;

    // Abrir/fechar área de montagem
    btnMontar.onclick = () => {
      montagem.classList.toggle('hidden');
      if (!acaiAtual) criarAcai();
      atualizarResumo();
    };

    // Criar novo açaí
    btnAddMais.onclick = criarAcai;

    // Adicionar complemento
    btnsAdd.forEach(btn => {
      btn.onclick = () => {
        if (!acaiAtual) return;

        const li = document.createElement('li');
        li.className = 'item-escolhido';
        li.innerHTML = `
          <span>${btn.dataset.nome} (+ R$ 3,00)</span>
          <button class="btn-remover-item">−</button>
        `;

        // Remover complemento
        li.querySelector('button').onclick = () => {
          li.remove();
          atualizarResumo();
        };

        acaiAtual.querySelector('.itens-acai').appendChild(li);
        atualizarResumo();
      };
    });

    // Criar bloco de açaí
    function criarAcai() {
      contador++;

      const bloco = document.createElement('li');
      bloco.className = 'acai-bloco';
      bloco.innerHTML = `
        <div class="titulo-acai">
          <span>🍧 Açaí ${contador}</span>
        </div>
        <ul class="itens-acai"></ul>
      `;

      listaEscolhidos.appendChild(bloco);
      acaiAtual = bloco;
    }
  });

  function atualizarResumo() {
    let qtd = 0;
    let total = 0;

    document.querySelectorAll('.card').forEach(card => {

      const precoBase = Number(
        card.querySelector('.preco').textContent
          .replace('R$', '')
          .replace(',', '.')
      );

      card.querySelectorAll('.acai-bloco').forEach(acai => {
        qtd++;
        total += precoBase;
        total += acai.querySelectorAll('.item-escolhido').length * PRECO_COMPLEMENTO;
      });
    });

    if (tipoEntrega.value === 'Entrega') {
      total += TAXA_ENTREGA;
    }

    // Se não houver itens, esconde o resumo
    if (qtd === 0) {
      resumo.classList.add('hidden');
      return;
    }

    // Atualiza visual do resumo
    resumo.classList.remove('hidden');
    resumoItens.textContent = `🛒 ${qtd} açaí(s)`;
    resumoTotal.textContent = `Total: R$ ${total.toFixed(2).replace('.', ',')}`;

    atualizarTotalModal();
  }

  resumoFinalizar.onclick = () => {
    modalResumo.classList.remove('hidden');
    renderizarResumoDetalhado();
  };

  fecharResumo.onclick = () => modalResumo.classList.add('hidden');

  resumoContinuar.onclick = () => {
    modalResumo.classList.add('hidden');
    modal.classList.remove('hidden');
    atualizarTotalModal();
  };

  btnFecharModal.onclick = () => modal.classList.add('hidden');

  // Mostrar ou ocultar campo de endereço
  tipoEntrega.onchange = () => {
    campoEndereco.classList.toggle('hidden', tipoEntrega.value !== 'Entrega');
    atualizarResumo();
  };

  function renderizarResumoDetalhado() {
    resumoDetalhado.innerHTML = '';
    let total = 0;

    document.querySelectorAll('.card').forEach(card => {

      const tamanho = card.querySelector('h3').textContent;
      const precoBase = Number(
        card.querySelector('.preco').textContent
          .replace('R$', '')
          .replace(',', '.')
      );

      card.querySelectorAll('.acai-bloco').forEach((acai, index) => {

        const bloco = document.createElement('div');
        bloco.classList.add('resumo-acai');

        const header = document.createElement('div');
        header.classList.add('resumo-acai-header');
        header.innerHTML = `
          <strong>${tamanho} — Açaí ${index + 1}</strong>
          <button class="btn-remover-acai">X</button>
        `;

        // Remover açaí inteiro
        header.querySelector('button').onclick = () => {
          acai.remove();
          atualizarResumo();
          renderizarResumoDetalhado();
        };

        bloco.appendChild(header);

        const ul = document.createElement('ul');
        ul.classList.add('resumo-complementos');

        total += precoBase;

        acai.querySelectorAll('.item-escolhido').forEach(item => {
          const li = document.createElement('li');
          li.innerHTML = `
            <span>${item.querySelector('span').textContent}</span>
            <button class="btn-remover-item">−</button>
          `;

          li.querySelector('button').onclick = () => {
            item.remove();
            atualizarResumo();
            renderizarResumoDetalhado();
          };

          ul.appendChild(li);
          total += PRECO_COMPLEMENTO;
        });

        bloco.appendChild(ul);
        resumoDetalhado.appendChild(bloco);
      });
    });

    if (tipoEntrega.value === 'Entrega') {
      total += TAXA_ENTREGA;
    }

    resumoDetalhadoTotal.textContent =
      `💰 Total: R$ ${total.toFixed(2).replace('.', ',')}`;
  }

  const btnConfirmarPedido = document.getElementById('confirmar-pedido');

  if (btnConfirmarPedido) {
    btnConfirmarPedido.onclick = () => {

      const nome = document.getElementById('cliente-nome').value.trim();
      const pagamento = document.getElementById('forma-pagamento').value;
      const entrega = tipoEntrega.value;
      const endereco = document.getElementById('endereco').value.trim();

      if (!nome || !pagamento || !entrega) {
        alert('Preencha todos os campos.');
        return;
      }

      if (entrega === 'Entrega' && !endereco) {
        alert('Informe o endereço de entrega.');
        return;
      }

      let mensagem = `*Novo pedido*%0A%0A`;
      mensagem += ` Nome: *${nome}*%0A`;
      mensagem += ` Pagamento: *${pagamento}*%0A`;
      mensagem += ` Tipo: *${entrega}*%0A`;

      if (entrega === 'Entrega') {
        mensagem += ` Endereço: *${endereco}*%0A`;
        mensagem += ` Taxa de entrega: R$ 5,00%0A`;
      }

      mensagem += `%0A*Pedido:*%0A`;

      document.querySelectorAll('.card').forEach(card => {
        const titulo = card.querySelector('h3').textContent;

        card.querySelectorAll('.acai-bloco').forEach((acai, index) => {
          mensagem += `%0A*${titulo} — Açaí ${index + 1}*%0A`;

          acai.querySelectorAll('.item-escolhido span').forEach(item => {
            mensagem += `- ${item.textContent}%0A`;
          });
        });
      });

      const total = calcularTotalPedido();
      mensagem += `%0A *Total:* R$ ${total.toFixed(2).replace('.', ',')}`;

      const telefone = '5562996159460';
      const url = `https://wa.me/${telefone}?text=${mensagem}`;

      window.open(url, '_blank');
    };
  }

});
