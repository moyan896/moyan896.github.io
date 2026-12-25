// 零第三方依赖：基于浏览器原生 DecompressionStream 与 IndexedDB 的纯前端本地 EPUB 解析与暂存
import type { BookChapter, BookPayload } from './types';

interface ZipEntry {
  name: string;
  compression: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
}

const DB_NAME = 'violet-local-novels-db';
const STORE_NAME = 'books';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slug' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalBook(book: BookPayload): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(book);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getLocalBook(slug: string): Promise<BookPayload | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(slug);
    req.onsuccess = () => resolve((req.result as BookPayload) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function listLocalBooks(): Promise<BookPayload[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as BookPayload[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteLocalBook(slug: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(slug);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** 解析 ZIP 中央目录 */
function parseZipDirectory(buf: ArrayBuffer): Map<string, ZipEntry> {
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const decoder = new TextDecoder('utf-8');

  // 从末尾向前查找 End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('无法识别的 EPUB/ZIP 文件结构');

  const cdEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const entries = new Map<string, ZipEntry>();

  let ptr = cdOffset;
  for (let i = 0; i < cdEntries; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const compression = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const uncompressedSize = view.getUint32(ptr + 24, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);
    const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    entries.set(name, {
      name,
      compression,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
    });
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

async function readZipEntryText(buf: ArrayBuffer, entry: ZipEntry): Promise<string> {
  const view = new DataView(buf);
  const base = entry.localHeaderOffset;
  const nameLen = view.getUint16(base + 26, true);
  const extraLen = view.getUint16(base + 28, true);
  const dataStart = base + 30 + nameLen + extraLen;
  const slice = new Uint8Array(buf, dataStart, entry.compressedSize);

  let rawBytes: Uint8Array;
  if (entry.compression === 0) {
    rawBytes = slice;
  } else if (entry.compression === 8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('当前浏览器版本不支持原生解压，请使用新版 Chrome / Edge / Safari');
    }
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([slice]).stream().pipeThrough(ds);
    const outBuf = await new Response(stream).arrayBuffer();
    rawBytes = new Uint8Array(outBuf);
  } else {
    throw new Error(`不支持的 EPUB 压缩方式 (${entry.compression})`);
  }

  return new TextDecoder('utf-8').decode(rawBytes);
}

function resolveRelativePath(baseDir: string, href: string): string {
  const cleanHref = decodeURIComponent(href.split('#')[0]);
  if (!baseDir) return cleanHref.replace(/^\/+/, '');
  const parts = `${baseDir}/${cleanHref}`.split('/');
  const out: string[] = [];
  for (const p of parts) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop();
    else out.push(p);
  }
  return out.join('/');
}

/** 解析用户拖入的本地 .epub 文件为 BookPayload */
export async function parseLocalEpubFile(file: File): Promise<BookPayload> {
  const buf = await file.arrayBuffer();
  const entries = parseZipDirectory(buf);
  const parser = new DOMParser();

  const containerEntry = entries.get('META-INF/container.xml');
  if (!containerEntry) throw new Error('该文件缺少 META-INF/container.xml，不是标准 EPUB');
  const containerXml = parser.parseFromString(
    await readZipEntryText(buf, containerEntry),
    'application/xml'
  );
  const opfPath = containerXml.querySelector('rootfile')?.getAttribute('full-path');
  if (!opfPath) throw new Error('无法定位 EPUB 书籍目录清单 (.opf)');

  const opfEntry = entries.get(opfPath);
  if (!opfEntry) throw new Error(`找不到清单文件：${opfPath}`);
  const opfDoc = parser.parseFromString(await readZipEntryText(buf, opfEntry), 'application/xml');
  const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';

  const getMeta = (localName: string) => {
    const all = Array.from(opfDoc.getElementsByTagName('*'));
    const found = all.find((el) => el.localName === localName && el.textContent?.trim());
    return found?.textContent?.trim() || '';
  };

  const title = getMeta('title') || file.name.replace(/\.epub$/i, '');
  const author = getMeta('creator') || '本地导入';
  const desc = getMeta('description');

  const manifest = new Map<string, { href: string; mediaType: string }>();
  Array.from(opfDoc.querySelectorAll('manifest > item')).forEach((it) => {
    const id = it.getAttribute('id') || '';
    const href = it.getAttribute('href') || '';
    const mediaType = it.getAttribute('media-type') || '';
    if (id && href) manifest.set(id, { href, mediaType });
  });

  const spineIds = Array.from(opfDoc.querySelectorAll('spine > itemref'))
    .map((it) => it.getAttribute('idref') || '')
    .filter(Boolean);

  const chapters: BookChapter[] = [];
  let totalWords = 0;

  for (const idref of spineIds) {
    const item = manifest.get(idref);
    if (!item || !item.mediaType.includes('html')) continue;
    const fullPath = resolveRelativePath(opfDir, item.href);
    const zipEntry = entries.get(fullPath);
    if (!zipEntry) continue;

    const htmlStr = await readZipEntryText(buf, zipEntry);
    const doc = parser.parseFromString(htmlStr, 'text/html');
    const heading =
      doc.querySelector('h1, h2, h3, title')?.textContent?.trim() || `第 ${chapters.length + 1} 节`;

    // 跳过纯目录导航页
    if (doc.querySelector('nav[epub\\:type="toc"], nav#toc') && !doc.querySelector('p')) {
      continue;
    }

    const paras = Array.from(doc.querySelectorAll('p, div.p'))
      .map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 0);

    if (paras.length === 0) continue;

    const wordCount = paras.reduce((acc, p) => acc + p.replace(/\s+/g, '').length, 0);
    if (wordCount < 15 && chapters.length === 0 && /扉页|目录/.test(heading)) continue;

    totalWords += wordCount;
    chapters.push({
      id: `local-ch-${chapters.length + 1}`,
      index: chapters.length + 1,
      title: heading,
      wordCount,
      readMinutes: Math.max(1, Math.round(wordCount / 420)),
      paragraphs: paras,
    });
  }

  if (chapters.length === 0) {
    throw new Error('未能从该 EPUB 中提取到正文段落（可能是纯图片扫描版）');
  }

  const slug = `local-${Date.now().toString(36)}`;
  const book: BookPayload = {
    slug,
    title,
    author,
    category: 'novels',
    edition: '本地导入 EPUB',
    synopsis: desc
      ? desc
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [chapters[0].paragraphs[0]?.slice(0, 110) + '…'],
    totalWords,
    chapterCount: chapters.length,
    fileSizeBytes: file.size,
    downloadFileName: file.name,
    isLocal: true,
    chapters,
  };

  await saveLocalBook(book);
  return book;
}
