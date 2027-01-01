/* Metade da Laranja · o que os dois celulares dividem.
   Um documento por desafio, laranja/<sala>, no Firestore. O segredo do convite nunca sai do link: dele saem o endereço da
   sala e a chave, e cada campo vai criptografado (AES-GCM). Quem não tem o link não acha a sala nem lê o que está nela.
   A configuração web do Firebase é pública por natureza; quem protege é a regra do banco e o App Check. */
'use strict';
const NUVEM = (() => {
  const FB = { projeto: 'conta-facil-2c1f9', chave: 'AIzaSyDKdtdRernEqoaC0BQdMW8P7KiZ-UNcEN0', app: '1:862201011516:web:ce36fbe3494eabff045239', site: '6LfLExcuAAAAAFzn0nPzTgN8K7aJoALdTKvVDDqM', v: '10.12.2' };
  const erro = c => Object.assign(new Error(c), { code: c });
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const url64 = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const txt = s => new TextEncoder().encode(s);
  const novoSegredo = () => url64(crypto.getRandomValues(new Uint8Array(32)));

  let cofre = null; // { seg, sala, chave }
  async function abrirCofre(seg) {
    if (cofre && cofre.seg === seg) return cofre;
    const h = async p => new Uint8Array(await crypto.subtle.digest('SHA-256', txt(p + ':' + seg)));
    const [s, k] = await Promise.all([h('sala'), h('chave')]);
    return cofre = { seg, sala: url64(s), chave: await crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']) };
  }
  async function fechar(c, campo, o) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: txt(campo) }, c.chave, txt(JSON.stringify(o))));
    const u = new Uint8Array(12 + d.length); u.set(iv); u.set(d, 12); return b64(u);
  }
  async function abrir(c, campo, s) {
    const u = de64(s);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12), additionalData: txt(campo) }, c.chave, u.slice(12))));
  }

  let sdk = null;
  async function cracha() {
    try {
      sdk ||= (async () => {
        const b = `https://www.gstatic.com/firebasejs/${FB.v}`;
        const [fa, ac] = await Promise.all([import(`${b}/firebase-app.js`), import(`${b}/firebase-app-check.js`)]);
        const app = fa.initializeApp({ apiKey: FB.chave, projectId: FB.projeto, appId: FB.app }, 'laranja');
        return { ac, i: ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(FB.site), isTokenAutoRefreshEnabled: false }) };
      })();
      const { ac, i } = await sdk; return (await ac.getToken(i, false)).token || '';
    } catch { sdk = null; return ''; }
  }
  async function pedir(metodo, sala, query = '', corpo) {
    const headers = corpo ? { 'Content-Type': 'application/json' } : {}, c = await cracha(); if (c) headers['X-Firebase-AppCheck'] = c;
    let r; try { r = await fetch(`https://firestore.googleapis.com/v1/projects/${FB.projeto}/databases/(default)/documents/laranja/${sala}?key=${FB.chave}${query}`, { method: metodo, headers, body: corpo && JSON.stringify(corpo), cache: 'no-store' }); } catch { throw erro('offline'); }
    if (r.ok) return r.json(); if (r.status === 404) return null;
    throw erro(r.status !== 403 ? 'http' : c ? 'recusado' : 'cracha'); /* sem o crachá do App Check o banco recusa antes de olhar a regra */
  }
  const CAMPOS = ['com', 'a', 'b', 'ma', 'mb'];
  let visto = { sala: '', ut: '', o: null };
  /* devolve null quando a sala não existe; pergunta primeiro só se algo mudou, para não baixar um ano de lembranças a cada olhada */
  async function ler(seg) {
    const c = await abrirCofre(seg), so = await pedir('GET', c.sala, '&mask.fieldPaths=em'); if (!so) return null;
    if (visto.sala === c.sala && visto.ut === so.updateTime) return visto.o;
    const d = await pedir('GET', c.sala); if (!d) return null;
    const o = {}; for (const k of CAMPOS) if (d.fields[k]) try { o[k] = await abrir(c, k, d.fields[k].bytesValue); } catch { throw erro('formato'); }
    visto = { sala: c.sala, ut: d.updateTime, o }; return o;
  }
  /* grava só os campos que mudaram: um celular nunca passa por cima da metade do outro */
  async function gravar(seg, partes, criar) {
    const c = await abrirCofre(seg), fields = { esquema: { integerValue: '1' }, em: { timestampValue: new Date().toISOString() } };
    for (const k of Object.keys(partes)) fields[k] = { bytesValue: await fechar(c, k, partes[k]) };
    const mask = Object.keys(fields).map(k => '&updateMask.fieldPaths=' + k).join('');
    return !!await pedir('PATCH', c.sala, mask + (criar ? '' : '&currentDocument.exists=true'), { fields });
  }
  async function apagar(seg) { const c = await abrirCofre(seg); await pedir('DELETE', c.sala); }
  return { novoSegredo, ler, gravar, apagar };
})();
