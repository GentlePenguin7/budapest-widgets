// Pack data into a link: JSON -> deflate -> base64url, stored after "#share=".
// The part after # is never sent to any server (not even GitHub Pages); it only
// travels inside the chat message you send it in.

const PREFIX = '#share=';

const toB64url = (bytes) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = (s) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

const canCompress = 'CompressionStream' in window;

export async function encodeShare(obj) {
  const json = new TextEncoder().encode(JSON.stringify(obj));
  // "z" = compressed, "j" = plain JSON (older browsers)
  if (canCompress) return 'z' + toB64url(await pipe(json, new CompressionStream('deflate-raw')));
  return 'j' + toB64url(json);
}

export async function decodeShare(code) {
  if (code.length > 400_000) throw new Error('Link too long');
  const kind = code[0];
  const bytes = fromB64url(code.slice(1));
  let json;
  if (kind === 'z') {
    if (!('DecompressionStream' in window)) throw new Error('This browser is too old to open the link.');
    json = await pipe(bytes, new DecompressionStream('deflate-raw'));
  } else if (kind === 'j') json = bytes;
  else throw new Error('Unknown link format');
  const obj = JSON.parse(new TextDecoder().decode(json));
  if (obj?.type !== 'bbd-share') throw new Error('Not a trip link');
  return obj;
}

export const shareLink = (code) => location.origin + location.pathname + PREFIX + code;
export const shareCodeFromHash = () => (location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : null);
