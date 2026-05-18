/**
 * API Client — comunica com o proxy Node.js que encaminha para o FastAPI.
 * Base: /api → http://localhost:3001/api → http://localhost:8080
 */

import {Editor} from 'tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Mention from '@tiptap/extension-mention'

const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const json = await res.json();
      detail = json.detail || json.error || detail;
    } catch {}
    throw new Error(detail);
  }
  return res.json();
}

export async function healthCheck() {
  return request("/health");
}

export async function uploadFile(file, sourceName = null) {
  const form = new FormData();
  form.append("file", file);
  if (sourceName) form.append("source_name", sourceName);

  return request("/documents/upload", {
    method: "POST",
    body: form,
  });
}

export async function ingestText(text, sourceName = "texto-direto") {
  const form = new FormData();
  form.append("text", text);
  form.append("source_name", sourceName);

  return request("/documents/text", {
    method: "POST",
    body: form,
  });
}

export async function searchDocuments(query, nResults = 5) {
  const params = new URLSearchParams({ q: query, n_results: nResults });
  return request(`/documents/search?${params}`);
}
const encontrarTextoNoDocumento = (editor, textoParaBuscar) => {
  if (!textoParaBuscar) return null;

  let posicoesEncontradas = [];

  // Percorre todo o documento do TipTap para encontrar o texto
  editor.state.doc.descendants((node, pos) => {
    // Verifica se o nó atual contém texto
    if (node.isText) {
      const textoDoNo = node.text;
      let index = textoDoNo.indexOf(textoParaBuscar);

      // Procura todas as ocorrências do texto dentro deste nó
      while (index !== -1) {
        const inicioPos = pos + index;
        const fimPos = inicioPos + textoParaBuscar.length;

        posicoesEncontradas.push({
          inicio: inicioPos,
          fim: fimPos,
          texto: textoParaBuscar
        });

        // Avança o index para continuar procurando no mesmo nó se houver mais de uma ocorrência
        index = textoDoNo.indexOf(textoParaBuscar, index + 1);
      }
    }
  });

  return posicoesEncontradas; // Retorna um array com { inicio, fim, texto }
};
// Exemplo: Integrando a busca em um botão de "Buscar Próximo" ou disparado por outro comando
function executarMinhaBusca(editor, termoDaBusca) {
  const resultados = encontrarTextoNoDocumento(editor, termoDaBusca);

  if (resultados.length > 0) {
    // Pega a primeira ocorrência encontrada (você pode fazer um loop para as próximas)
    const primeiraOcorrencia = resultados[0];

    // Comando do TipTap para selecionar o texto encontrado e focar o editor nele
    editor.chain()
      .focus()
      .setTextSelection({ 
        from: primeiraOcorrencia.inicio, 
        to: primeiraOcorrencia.fim 
      })
      .run();

    console.log('Texto encontrado e selecionado nas posições:' + primeiraOcorrencia.inicio + 'a' +primeiraOcorrencia.fim);
  } else {
    console.log("Nenhum texto correspondente foi encontrado no documento.");
  }
}