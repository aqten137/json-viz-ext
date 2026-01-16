
'use strict';

const THEMES = {
    light: {
        background: '#f8f9fa',
        cell: { fill: '#ffffff', stroke: '#dee2e6', key: '#495057', colon: '#adb5bd', value: '#1c7ed6',
            types: { number: '#f08c00', string: '#0ca678', array: '#f06595', object: '#ae3ec9', other: '#495057' }
        },
        arrow: '#adb5bd', shadow: { color: '#000', opacity: 0.1 },
        achromatic: { fill: '#ffffff', stroke: '#adb5bd' }
    },
    dark: {
        background: '#1a1b1e',
        cell: { fill: '#25262b', stroke: '#373a40', key: '#c1c2c5', colon: '#5c5f66', value: '#4dabf7',
            types: { number: '#fab005', string: '#38d9a9', array: '#ff8787', object: '#da77f2', other: '#adb5bd' }
        },
        arrow: '#5c5f66', shadow: { color: '#000', opacity: 0.3 },
        achromatic: { fill: '#2c2e33', stroke: '#5c5f66' }
    }
};

const CONFIG = {
    CELL_WIDTH: 20, CELL_HEIGHT: 30, PADDING: 4, FONT_SIZE: 14, CHAR_WIDTH_FACTOR: 8.5,
    MIN_CELL_WIDTH: 10, ROW_HEIGHT_BASE: 20, ROW_PADDING: 10, LINE_HEIGHT: 20, INDENT_STEP: 4
};

function getValueType(content) {
    if (!content) return null;
    const trimmed = content.trim();
    if (trimmed === 'true' || trimmed === 'false' || trimmed === 'null') return 'other';
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) return 'number';
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) return 'string';
    if (trimmed === '[]' || /^\[\d+ items\]$/.test(trimmed)) return 'array';
    if (trimmed === '{}' || /^\{\d+ keys\}$/.test(trimmed)) return 'object';
    return null;
}

let vizCounter = 0;

function jsonToSvg(jsonString, themeName = 'light', idSuffix = '0') {
    let data;
    try { data = JSON.parse(jsonString); }
    catch (e) { return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="50"><text x="10" y="30" fill="red" font-family="sans-serif">JSON Parse Error: ${e.message}</text></svg>`; }

    const theme = THEMES[themeName] || THEMES.light;
    const shadowId = `shadow_${idSuffix}`;
    const markerId = `arrowhead_${idSuffix}`;

    const grid = [];
    let maxRowIdx = -1;

    function getRow(rowIdx) {
        if (rowIdx > maxRowIdx) maxRowIdx = rowIdx;
        if (!grid[rowIdx]) grid[rowIdx] = [];
        return grid[rowIdx];
    }

    function traverse(obj, colOffset, rowStart) {
        const entries = Object.entries(obj || {});
        if (entries.length === 0) {
            const row = getRow(rowStart);
            row[colOffset] = Array.isArray(obj) ? "[]" : "{}";
            return rowStart;
        }
        const isArray = Array.isArray(obj);
        let nextChildRow = rowStart;
        let overallMaxRow = rowStart + entries.length - 1;
        entries.forEach(([key, value], index) => {
            const keyRow = rowStart + index;
            const formattedKey = isArray ? `[${key}]` : key;
            const row = getRow(keyRow);
            row[colOffset] = formattedKey;
            row[colOffset + 1] = ":";
            if (value !== null && typeof value === 'object') {
                const childEntries = Object.entries(value);
                const isChildArray = Array.isArray(value);
                if (childEntries.length > 0) {
                    row[colOffset + 2] = isChildArray ? `[${childEntries.length} items]` : `{${childEntries.length} keys}`;
                }
                const childRowStart = Math.max(keyRow, nextChildRow);
                const childMaxRow = traverse(value, colOffset + CONFIG.INDENT_STEP, childRowStart);
                nextChildRow = childMaxRow + 2;
                if (childMaxRow > overallMaxRow) overallMaxRow = childMaxRow;
            } else {
                let formattedValue = value === null ? "null" : (typeof value === 'string' ? `"${value}"` : String(value));
                row[colOffset + 2] = formattedValue;
                if (keyRow >= nextChildRow) nextChildRow = keyRow + 1;
            }
        });
        return overallMaxRow;
    }

    if (data !== null && typeof data === 'object') traverse(data, 0, 0);
    else { const row = getRow(0); row[0] = data === null ? "null" : (typeof data === 'string' ? `"${data}"` : String(data)); }

    const numRows = maxRowIdx + 1;
    let maxColIdx = 0;
    grid.forEach(row => { if (row && row.length > maxColIdx) maxColIdx = row.length; });
    const numCols = maxColIdx;
    const rowHeights = new Array(numRows).fill(CONFIG.CELL_HEIGHT);
    const colWidths = new Array(numCols).fill(CONFIG.MIN_CELL_WIDTH);

    for (let i = 0; i < numRows; i++) {
        let maxLinesInRow = 1;
        if (grid[i]) {
            for (let j = 0; j < numCols; j++) {
                const content = grid[i][j];
                if (content) {
                    const lines = String(content).split('\n');
                    if (lines.length > maxLinesInRow) maxLinesInRow = lines.length;
                    const longestLine = lines.reduce((a, b) => a.length > b.length ? a : b, "");
                    const width = longestLine.length * CONFIG.CHAR_WIDTH_FACTOR + 25;
                    if (width > colWidths[j]) colWidths[j] = width;
                }
            }
        }
        rowHeights[i] = maxLinesInRow * CONFIG.ROW_HEIGHT_BASE + CONFIG.ROW_PADDING;
    }

    const groups = [];
    for (let j = 0; j < numCols; j += 4) {
        let startRow = -1;
        for (let i = 0; i < numRows; i++) {
            if (grid[i] && grid[i][j] && String(grid[i][j]).trim() !== '') {
                if (startRow === -1) startRow = i;
            } else if (startRow !== -1) {
                groups.push({ col: j, rowStart: startRow, rowEnd: i - 1 });
                startRow = -1;
            }
        }
        if (startRow !== -1) groups.push({ col: j, rowStart: startRow, rowEnd: numRows - 1 });
    }

    for (let j = 4; j < numCols; j += 4) {
        const parentCol = j - 4;
        const parentKeys = [];
        for (let i = 0; i < numRows; i++) {
            if (grid[i] && grid[i][parentCol]) {
                const valueCell = grid[i][parentCol + 2] ? String(grid[i][parentCol + 2]).trim() : '';
                const isCountLabel = /^\[\d+ items\]$/.test(valueCell) || /^\{\d+ keys\}$/.test(valueCell);
                if (valueCell === '' || isCountLabel) parentKeys.push({ col: parentCol, row: i });
            }
        }
        const childGroups = groups.filter(g => g.col === j);
        const parentGroupsInPrevCol = groups.filter(g => g.col === parentCol);
        const clusters = [];
        let currentCluster = null;
        childGroups.forEach((group, index) => {
            const parentKey = parentKeys[index];
            if (parentKey) {
                const parentGroup = parentGroupsInPrevCol.find(pg => parentKey.row >= pg.rowStart && parentKey.row <= pg.rowEnd);
                if (!currentCluster || currentCluster.parentGroup !== parentGroup) {
                    currentCluster = { parentGroup, links: [] };
                    clusters.push(currentCluster);
                }
                currentCluster.links.push({ group, parentKey });
            }
        });
        let maxLanesInGap = 0;
        clusters.forEach(c => { if (c.links.length > maxLanesInGap) maxLanesInGap = c.links.length; });
        clusters.forEach(c => {
            const size = c.links.length;
            c.links.forEach((l, i) => {
                l.group.parent = l.parentKey;
                l.group.laneIndex = (size - 1) - i;
                l.group.totalLanes = maxLanesInGap;
            });
        });
    }

    const maxArrowsInColGap = {};
    groups.forEach(g => {
        if (g.parent) {
            const gapCol = g.col - 1;
            if (!maxArrowsInColGap[gapCol] || g.totalLanes > maxArrowsInColGap[gapCol]) maxArrowsInColGap[gapCol] = g.totalLanes;
        }
    });

    Object.keys(maxArrowsInColGap).forEach(gapCol => {
        const total = maxArrowsInColGap[gapCol];
        const requiredWidth = (total + 1) * 12;
        if (requiredWidth > colWidths[gapCol]) colWidths[gapCol] = requiredWidth;
    });

    const getX = col => { let x = CONFIG.PADDING; for (let j = 0; j < col; j++) x += colWidths[j]; return x; };
    const getY = row => { let y = CONFIG.PADDING; for (let i = 0; i < row; i++) y += rowHeights[i]; return y; };

    const totalWidth = colWidths.reduce((a, b) => a + b, 0);
    const totalHeight = rowHeights.reduce((a, b) => a + b, 0);
    const svgWidth = totalWidth + CONFIG.PADDING * 2;
    const svgHeight = totalHeight + CONFIG.PADDING * 2;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}">\n`;
    svg += `  <defs>\n    <filter id="${shadowId}" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="${theme.shadow.color}" flood-opacity="${theme.shadow.opacity}" /></filter>\n`;
    svg += `    <marker id="${markerId}" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="${theme.arrow}" /></marker>\n  </defs>\n`;
    svg += `  <style>\n    .cell-text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: ${CONFIG.FONT_SIZE}px; }\n`;
    svg += `    .key-text { font-weight: 600; fill: ${theme.cell.key}; }\n    .colon-text { fill: ${theme.cell.colon}; }\n    .value-text { fill: ${theme.cell.value}; }\n`;
    svg += `    .group-rect { filter: url(#${shadowId}); }\n    .arrow-line { fill: none; stroke: ${theme.arrow}; stroke-width: 1.5; marker-end: url(#${markerId}); }\n  </style>\n`;
    svg += `  <rect width="100%" height="100%" fill="${theme.background}" />\n`;

    groups.forEach(g => {
        const x = getX(g.col), y = getY(g.rowStart), w = colWidths[g.col] + colWidths[g.col+1] + colWidths[g.col+2];
        let h = 0; for (let i = g.rowStart; i <= g.rowEnd; i++) h += rowHeights[i];
        svg += `  <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="6" ry="6" fill="${theme.achromatic.fill}" stroke="${theme.achromatic.stroke}" stroke-width="1.5" class="group-rect" />\n`;
    });

    groups.forEach(g => {
        if (g.parent) {
            const pX = getX(g.parent.col) + colWidths[g.parent.col] + colWidths[g.parent.col+1] + colWidths[g.parent.col+2] - 10;
            const y1 = getY(g.parent.row) + rowHeights[g.parent.row] / 2;
            const x2 = getX(g.col) + 2, y2 = getY(g.rowStart) + rowHeights[g.rowStart] / 2;
            const midX = pX + ((x2 - pX) * (g.laneIndex + 1) / (g.totalLanes + 1));
            svg += `  <path d="M ${pX} ${y1} H ${midX} V ${y2} H ${x2}" class="arrow-line" />\n`;
        }
    });

    for (let i = 0; i < numRows; i++) {
        if (grid[i]) {
            for (let j = 0; j < numCols; j++) {
                const content = grid[i][j];
                if (content) {
                    const x = getX(j) + 10, baseY = getY(i) + 20;
                    let colType = j % 4, className = 'cell-text', fill = null;
                    if (colType === 0) { className += ' key-text'; fill = theme.cell.key; }
                    else if (colType === 1) { className += ' colon-text'; fill = theme.cell.colon; }
                    else if (colType === 2) {
                        className += ' value-text';
                        const type = getValueType(String(content));
                        fill = (type && theme.cell.types[type]) ? theme.cell.types[type] : theme.cell.value;
                    }
                    const styleAttr = fill ? ` style="fill: ${fill}"` : '';
                    String(content).split('\n').forEach((line, lineIdx) => {
                        const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                        svg += `  <text x="${x}" y="${baseY + lineIdx * CONFIG.LINE_HEIGHT}" class="${className}"${styleAttr}>${esc}</text>\n`;
                    });
                }
            }
        }
    }
    return svg + `</svg>`;
}

function activate(context) {
    return {
        extendMarkdownIt(md) {
            const defaultRender = md.renderer.rules.fence || function(tokens, idx, options, env, self) {
                return self.renderToken(tokens, idx, options);
            };

            md.renderer.rules.fence = function(tokens, idx, options, env, self) {
                const token = tokens[idx];
                const lang = (token.info || "").trim().split(/\s+/)[0].toLowerCase();
                
                if (lang === 'json' || lang === 'jsonc') {
                    const json = token.content.trim();
                    try {
                        const uid = `viz_${vizCounter++}`;
                        const lightSvg = jsonToSvg(json, 'light', `${uid}_l`);
                        const darkSvg = jsonToSvg(json, 'dark', `${uid}_d`);
                        return `<div class="json-viz-container"><div class="json-viz-light">${lightSvg}</div><div class="json-viz-dark">${darkSvg}</div></div>`;
                    } catch (e) {
                        return `<div style="border:1px solid red;padding:10px;">Viz Error: ${e.message}</div>` + defaultRender(tokens, idx, options, env, self);
                    }
                }
                return defaultRender(tokens, idx, options, env, self);
            };
            return md;
        }
    };
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};
