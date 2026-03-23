/**
 * SCSS ファイル解析・書き換えユーティリティ
 * セレクタ＋プロパティからSCSSファイル内の該当行を特定し、値を書き換える
 */
import fs from "node:fs";
import { resolve } from "node:path";
import { globSync } from "glob";

let STYLES_DIR = "";

/**
 * SCSSディレクトリを設定
 * @param {string} dir - SCSSソースディレクトリの絶対パス
 */
export function setStylesDir(dir) {
  STYLES_DIR = dir;
}

/**
 * セレクタ＋プロパティでSCSSファイル内の該当箇所を検索
 * @param {string} selector - CSSセレクタ (例: ".p-numbers__content")
 * @param {string} property - CSSプロパティ (例: "width")
 * @param {string|null} mediaQuery - メディアクエリ名 (例: "md") or null
 * @returns {{ file: string, line: number, value: string, raw: string } | null}
 */
export function resolveProperty(selector, property, mediaQuery) {
  const files = globSync("**/*.scss", { cwd: STYLES_DIR });

  for (const relPath of files) {
    const filePath = resolve(STYLES_DIR, relPath);
    const content = fs.readFileSync(filePath, "utf8");
    const result = findPropertyInFile(content, selector, property, mediaQuery);
    if (result) {
      return { file: filePath, ...result };
    }
  }
  return null;
}

/**
 * SCSS ファイル内でセレクタブロック→プロパティ行を特定
 */
function findPropertyInFile(content, selector, property, mediaQuery) {
  const lines = content.split("\n");
  let inSelector = false;
  let braceDepth = 0;
  let inMq = false;
  let mqBraceDepth = 0;

  // セレクタの正規表現（行頭のセレクタにマッチ）
  const selectorEscaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const selectorRe = new RegExp(`^\\s*${selectorEscaped}\\s*\\{?\\s*$`);

  // プロパティの正規表現
  const propertyRe = new RegExp(`^\\s*${property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:`);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // セレクタブロック検出
    if (!inSelector) {
      if (selectorRe.test(line) || trimmed === `${selector} {` || trimmed === `${selector}{`) {
        inSelector = true;
        braceDepth = 0;
        inMq = false;
        // この行の { をカウント
        for (const ch of line) {
          if (ch === "{") braceDepth++;
          if (ch === "}") braceDepth--;
        }
        continue;
      }
      continue;
    }

    // セレクタブロック内
    // まず { } をカウントする前にプロパティチェック
    const prevDepth = braceDepth;

    // @include mq() ブロック検出
    const mqMatch = trimmed.match(/@include\s+mq\((\w+)\)/);
    if (mqMatch && trimmed.includes("{")) {
      inMq = true;
      mqBraceDepth = braceDepth + 1; // このブロックの深さ
    }

    // プロパティマッチ
    if (propertyRe.test(trimmed)) {
      const isInsideMq = inMq && braceDepth >= mqBraceDepth;
      const wantMq = !!mediaQuery;

      if (wantMq === isInsideMq) {
        // メディアクエリの種類もチェック
        if (wantMq && mqMatch === null) {
          // 現在のmqコンテキストが正しいか確認
          // mqBraceDepthの判定で良い
        }
        const value = extractValue(trimmed, property);
        return { line: i, value, raw: line };
      }
    }

    // { } カウント
    for (const ch of line) {
      if (ch === "{") braceDepth++;
      if (ch === "}") braceDepth--;
    }

    // mqブロック終了判定
    if (inMq && braceDepth < mqBraceDepth) {
      inMq = false;
    }

    // セレクタブロック終了
    if (braceDepth <= 0) {
      inSelector = false;
      inMq = false;
    }
  }

  return null;
}

/**
 * プロパティ行から値を抽出
 */
function extractValue(line, property) {
  const re = new RegExp(`${property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:\\s*(.+?)\\s*;?\\s*$`);
  const m = line.match(re);
  return m ? m[1].trim() : line;
}

/**
 * セレクタに一致するSCSSルールの全プロパティを返す
 * @param {string} selector - CSSセレクタ (例: ".p-numbers__content")
 * @returns {Array<{ selector: string, prop: string, value: string, file: string, line: number, mediaQuery: string|null }>}
 */
export function resolveAllProperties(selector) {
  const files = globSync("**/*.scss", { cwd: STYLES_DIR });
  const results = [];

  for (const relPath of files) {
    const filePath = resolve(STYLES_DIR, relPath);
    const content = fs.readFileSync(filePath, "utf8");
    const props = findAllPropertiesInFile(content, selector);
    for (const p of props) {
      results.push({ selector, file: filePath, ...p });
    }
  }
  return results;
}

/**
 * SCSSファイル内でセレクタブロックの全プロパティを抽出
 */
function findAllPropertiesInFile(content, selector) {
  const lines = content.split("\n");
  const results = [];
  let inSelector = false;
  let braceDepth = 0;
  let inMq = false;
  let mqName = null;
  let mqBraceDepth = 0;

  const selectorEscaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const selectorRe = new RegExp(`^\\s*${selectorEscaped}\\s*\\{?\\s*$`);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!inSelector) {
      if (selectorRe.test(line) || trimmed === `${selector} {` || trimmed === `${selector}{`) {
        inSelector = true;
        braceDepth = 0;
        inMq = false;
        mqName = null;
        for (const ch of line) {
          if (ch === "{") braceDepth++;
          if (ch === "}") braceDepth--;
        }
        continue;
      }
      continue;
    }

    // @include mq() 検出
    const mqMatch = trimmed.match(/@include\s+mq\((\w+)\)/);
    if (mqMatch && trimmed.includes("{")) {
      inMq = true;
      mqName = mqMatch[1];
      mqBraceDepth = braceDepth + 1;
    }

    // プロパティ行を検出（ : を含み、@やコメントでない行）
    const propMatch = trimmed.match(/^([\w-]+)\s*:\s*(.+?)\s*;?\s*$/);
    if (propMatch && !trimmed.startsWith("//") && !trimmed.startsWith("@") && !trimmed.startsWith("/*")) {
      const prop = propMatch[1];
      const value = propMatch[2].replace(/;$/, "").trim();
      const mediaQuery = (inMq && braceDepth >= mqBraceDepth) ? mqName : null;
      results.push({ prop, value, line: i, mediaQuery });
    }

    // { } カウント
    for (const ch of line) {
      if (ch === "{") braceDepth++;
      if (ch === "}") braceDepth--;
    }

    if (inMq && braceDepth < mqBraceDepth) {
      inMq = false;
      mqName = null;
    }

    if (braceDepth <= 0) {
      inSelector = false;
      inMq = false;
      mqName = null;
    }
  }

  return results;
}

/**
 * calc(X * var(--to-rem)) パターンから数値Xを抽出
 * @param {string} value - CSS値
 * @returns {{ isCalc: boolean, number?: number, full?: string }}
 */
export function parseCalcToRem(value) {
  const m = value.match(/calc\(\s*(-?\d+(?:\.\d+)?)\s*\*\s*var\(--to-rem\)\s*\)/);
  if (m) {
    return { isCalc: true, number: parseFloat(m[1]) };
  }
  return { isCalc: false, full: value };
}

/**
 * SCSSファイルの指定行の値を書き換え
 * @param {string} filePath - SCSSファイルパス
 * @param {number} lineNumber - 行番号（0始まり）
 * @param {string} property - プロパティ名
 * @param {string} newValue - 新しい値（calc数値の場合は数値文字列、それ以外はCSS値全体）
 * @param {boolean} isCalcMode - calc(X * var(--to-rem)) の数値だけ書き換えるか
 * @returns {{ success: boolean, oldLine: string, newLine: string }}
 */
export function writeProperty(filePath, lineNumber, property, newValue, isCalcMode) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  const oldLine = lines[lineNumber];

  let newLine;
  if (isCalcMode) {
    // calc(X * var(--to-rem)) の数値だけ差し替え
    newLine = oldLine.replace(
      /calc\(\s*-?\d+(?:\.\d+)?\s*\*\s*var\(--to-rem\)\s*\)/,
      `calc(${newValue} * var(--to-rem))`,
    );
  } else {
    // プロパティ値全体を差し替え
    const propEscaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(${propEscaped}\\s*:\\s*).+?(\\s*;)`);
    newLine = oldLine.replace(re, `$1${newValue}$2`);
  }

  if (newLine === oldLine) {
    return { success: false, oldLine, newLine: oldLine };
  }

  lines[lineNumber] = newLine;
  fs.writeFileSync(filePath, lines.join("\n"), "utf8");
  return { success: true, oldLine, newLine };
}

/**
 * SCSSファイルからプロパティ行を削除
 * @param {string} selector - CSSセレクタ
 * @param {string} property - 削除するプロパティ名
 * @param {string|null} mediaQuery - メディアクエリ名 or null
 * @returns {{ success: boolean, file?: string, line?: number, error?: string }}
 */
export function deleteProperty(selector, property, mediaQuery) {
  const result = resolveProperty(selector, property, mediaQuery);
  if (!result) {
    return { success: false, error: `${selector} の ${property} が見つかりません` };
  }
  const content = fs.readFileSync(result.file, "utf8");
  const lines = content.split("\n");
  const removed = lines[result.line];
  lines.splice(result.line, 1);
  fs.writeFileSync(result.file, lines.join("\n"), "utf8");
  return { success: true, file: result.file, line: result.line, removed };
}

/**
 * 既存セレクタの直後にモディファイア（新しいセレクタブロック）を追加
 * @param {string} baseSelector - 元のセレクタ (例: ".p-numbers-card")
 * @param {string} modifier - モディファイア名 (例: "large")
 * @param {Array<{prop: string, value: string}>} properties - 初期プロパティ
 * @returns {{ success: boolean, file?: string, selector?: string, error?: string }}
 */
export function addModifier(baseSelector, modifier, properties) {
  const files = globSync("**/*.scss", { cwd: STYLES_DIR });
  const modifierSelector = `${baseSelector}--${modifier}`;

  for (const relPath of files) {
    const filePath = resolve(STYLES_DIR, relPath);
    const content = fs.readFileSync(filePath, "utf8");
    const insertLine = findBlockEnd(content, baseSelector);
    if (insertLine !== null) {
      // 既存チェック
      if (content.includes(modifierSelector)) {
        return { success: true, file: filePath, selector: modifierSelector, existed: true };
      }
      const lines = content.split("\n");
      const newBlock = [
        "",
        `${modifierSelector} {`,
        ...properties.map(p => `  ${p.prop}: ${p.value};`),
        "}",
      ];
      lines.splice(insertLine, 0, ...newBlock);
      fs.writeFileSync(filePath, lines.join("\n"), "utf8");
      return { success: true, file: filePath, selector: modifierSelector };
    }
  }
  return { success: false, error: `セレクタ "${baseSelector}" がSCSSファイル内に見つかりません` };
}

/**
 * セレクタブロックの閉じ } の次の行番号を返す
 */
function findBlockEnd(content, selector) {
  const lines = content.split("\n");
  let inSelector = false;
  let braceDepth = 0;

  const selectorEscaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const selectorRe = new RegExp(`^\\s*${selectorEscaped}\\s*\\{?\\s*$`);

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    if (!inSelector) {
      if (selectorRe.test(lines[i]) || trimmed === `${selector} {` || trimmed === `${selector}{`) {
        inSelector = true;
        braceDepth = 0;
        for (const ch of lines[i]) {
          if (ch === "{") braceDepth++;
          if (ch === "}") braceDepth--;
        }
        continue;
      }
      continue;
    }

    for (const ch of lines[i]) {
      if (ch === "{") braceDepth++;
      if (ch === "}") braceDepth--;
    }

    if (braceDepth <= 0) {
      return i + 1; // 閉じ } の次の行
    }
  }
  return null;
}

/**
 * セレクタブロック内にプロパティを追加
 * @param {string} selector - CSSセレクタ
 * @param {string} property - 追加するプロパティ名
 * @param {string} value - 値
 * @param {string|null} mediaQuery - メディアクエリ名 or null
 * @returns {{ success: boolean, file?: string, line?: number, error?: string }}
 */
export function addProperty(selector, property, value, mediaQuery) {
  const files = globSync("**/*.scss", { cwd: STYLES_DIR });

  for (const relPath of files) {
    const filePath = resolve(STYLES_DIR, relPath);
    const content = fs.readFileSync(filePath, "utf8");
    const insertLine = findInsertionPoint(content, selector, mediaQuery);
    if (insertLine !== null) {
      const lines = content.split("\n");
      const refLine = lines[insertLine - 1] || "";
      const indent = refLine.match(/^(\s*)/)[1] || "  ";
      const newPropLine = `${indent}${property}: ${value};`;
      lines.splice(insertLine, 0, newPropLine);
      fs.writeFileSync(filePath, lines.join("\n"), "utf8");
      return { success: true, file: filePath, line: insertLine };
    }

    // mqブロックが存在しないが、セレクタ自体は存在する場合 → mqブロックを新規作成
    if (mediaQuery) {
      const closingLine = findClosingBrace(content, selector);
      if (closingLine !== null) {
        const lines = content.split("\n");
        // 閉じ } のインデントからセレクタ内のインデントを推定
        const closingIndent = lines[closingLine].match(/^(\s*)/)[1];
        const innerIndent = closingIndent + "  ";
        const propIndent = innerIndent + "  ";
        const newBlock = [
          "",
          `${innerIndent}@include mq(${mediaQuery}) {`,
          `${propIndent}${property}: ${value};`,
          `${innerIndent}}`,
        ];
        lines.splice(closingLine, 0, ...newBlock);
        fs.writeFileSync(filePath, lines.join("\n"), "utf8");
        return { success: true, file: filePath, line: closingLine + 2, createdMq: true };
      }
    }
  }
  return { success: false, error: `セレクタ "${selector}" がSCSSファイル内に見つかりません` };
}

/**
 * セレクタブロックの閉じ } の行番号を返す（blockEndの1つ前）
 */
function findClosingBrace(content, selector) {
  const lines = content.split("\n");
  let inSelector = false;
  let braceDepth = 0;

  const selectorEscaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const selectorRe = new RegExp(`^\\s*${selectorEscaped}\\s*\\{?\\s*$`);

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!inSelector) {
      if (selectorRe.test(lines[i]) || trimmed === `${selector} {` || trimmed === `${selector}{`) {
        inSelector = true;
        braceDepth = 0;
        for (const ch of lines[i]) {
          if (ch === "{") braceDepth++;
          if (ch === "}") braceDepth--;
        }
        continue;
      }
      continue;
    }
    for (const ch of lines[i]) {
      if (ch === "{") braceDepth++;
      if (ch === "}") braceDepth--;
    }
    if (braceDepth <= 0) return i; // 閉じ } の行
  }
  return null;
}

/**
 * セレクタブロック（またはmqブロック）の最後のプロパティ行の次を返す
 */
function findInsertionPoint(content, selector, mediaQuery) {
  const lines = content.split("\n");
  let inSelector = false;
  let braceDepth = 0;
  let inMq = false;
  let mqBraceDepth = 0;
  let lastPropLine = -1;

  const selectorEscaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const selectorRe = new RegExp(`^\\s*${selectorEscaped}\\s*\\{?\\s*$`);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!inSelector) {
      if (selectorRe.test(line) || trimmed === `${selector} {` || trimmed === `${selector}{`) {
        inSelector = true;
        braceDepth = 0;
        inMq = false;
        if (!mediaQuery) lastPropLine = i + 1; // PC用の時だけ初期値セット
        for (const ch of line) {
          if (ch === "{") braceDepth++;
          if (ch === "}") braceDepth--;
        }
        continue;
      }
      continue;
    }

    const mqMatch = trimmed.match(/@include\s+mq\((\w+)\)/);
    if (mqMatch && trimmed.includes("{")) {
      inMq = true;
      mqBraceDepth = braceDepth + 1;
      if (mediaQuery && mqMatch[1] === mediaQuery) {
        lastPropLine = i + 1;
      }
    }

    // プロパティ行
    const propMatch = trimmed.match(/^[\w-]+\s*:/);
    if (propMatch && !trimmed.startsWith("//") && !trimmed.startsWith("@")) {
      const isInsideMq = inMq && braceDepth >= mqBraceDepth;
      if (mediaQuery ? (isInsideMq) : (!isInsideMq)) {
        lastPropLine = i + 1;
      }
    }

    for (const ch of line) {
      if (ch === "{") braceDepth++;
      if (ch === "}") braceDepth--;
    }

    if (inMq && braceDepth < mqBraceDepth) {
      inMq = false;
    }

    if (braceDepth <= 0) {
      if (lastPropLine > 0) return lastPropLine;
      inSelector = false;
    }
  }
  return null;
}
