const M3_SPECS = {
  compact:  { width: 360, height: 800, columns: 4, margin: 16, gutter: 16, name: 'M3 Compact' },
  medium:   { width: 600, height: 960, columns: 8, margin: 24, gutter: 16, name: 'M3 Medium' },
  expanded: { width: 840, height: 1200, columns: 12, margin: 24, gutter: 24, name: 'M3 Expanded' },
  large:    { width: 1280, height: 900, columns: 12, margin: 24, gutter: 24, name: 'M3 Large' },
  xlarge:   { width: 1600, height: 1000, columns: 12, margin: 24, gutter: 24, name: 'M3 Extra Large' },
};

const IOS_SPECS = {
  'iphone-se':       { width: 375, height: 667, columns: 4, margin: 16, gutter: 16, name: 'iPhone SE' },
  'iphone-13mini':   { width: 375, height: 812, columns: 4, margin: 16, gutter: 16, name: 'iPhone 13 mini' },
  'iphone-15':       { width: 393, height: 852, columns: 4, margin: 16, gutter: 16, name: 'iPhone 15' },
  'iphone-15pro':    { width: 393, height: 852, columns: 4, margin: 16, gutter: 16, name: 'iPhone 15 Pro' },
  'iphone-15promax': { width: 430, height: 932, columns: 4, margin: 16, gutter: 16, name: 'iPhone 15 Pro Max' },
  'iphone-16':       { width: 393, height: 852, columns: 4, margin: 16, gutter: 16, name: 'iPhone 16' },
  'iphone-16promax': { width: 440, height: 956, columns: 4, margin: 16, gutter: 16, name: 'iPhone 16 Pro Max' },
  'ipad-mini':       { width: 744, height: 1133, columns: 6, margin: 20, gutter: 16, name: 'iPad Mini' },
  'ipad-air':        { width: 820, height: 1180, columns: 8, margin: 20, gutter: 16, name: 'iPad Air' },
  'ipad-pro':        { width: 834, height: 1194, columns: 8, margin: 20, gutter: 16, name: 'iPad Pro 11"' },
  'ipad-pro-13':     { width: 1024, height: 1366, columns: 8, margin: 20, gutter: 20, name: 'iPad Pro 13"' },
};

const ALL_PHONES = ['iphone-se','iphone-13mini','iphone-15','iphone-15pro','iphone-15promax','iphone-16','iphone-16promax'];
const ALL_IPADS = ['ipad-mini','ipad-air','ipad-pro','ipad-pro-13'];

function makeColumnGrid(columns, margin, gutter) {
  return {
    pattern: 'COLUMNS',
    visible: true,
    color: { r: 0.35, g: 0.55, b: 1, a: 0.25 },
    alignment: 'STRETCH',
    count: columns,
    gutterSize: gutter,
    offset: margin,
  };
}

function makeRowGrid(gutter, sectionSize) {
  return {
    pattern: 'ROWS',
    visible: true,
    color: { r: 0.35, g: 0.55, b: 1, a: 0.15 },
    alignment: 'MIN',
    count: Infinity,
    gutterSize: gutter,
    sectionSize: sectionSize || 8,
    offset: 0,
  };
}

function makeSquareGrid(size) {
  return {
    pattern: 'GRID',
    visible: true,
    color: { r: 0.2, g: 0.4, b: 1, a: 0.1 },
    sectionSize: size,
  };
}

function createFrame(spec) {
  const frame = figma.createFrame();
  frame.name = spec.name;
  frame.resize(spec.width, spec.height);
  frame.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  return frame;
}

function pickM3SpecForWidth(width) {
  if (width >= 1600) return M3_SPECS.xlarge;
  if (width >= 1200) return M3_SPECS.large;
  if (width >= 840) return M3_SPECS.expanded;
  if (width >= 600) return M3_SPECS.medium;
  return M3_SPECS.compact;
}

function pickIosSpecForWidth(width) {
  if (width >= 744) {
    return IOS_SPECS['ipad-pro-13'];
  }
  return IOS_SPECS['iphone-16'];
}

function handleM3(msg) {
  const { breakpoint, layoutType, createFrame: shouldCreateFrame } = msg;
  let specs = [];

  if (breakpoint === 'all') {
    specs = Object.values(M3_SPECS);
  } else {
    specs = [M3_SPECS[breakpoint]];
  }

  const created = [];

  for (const spec of specs) {
    let target;

    if (shouldCreateFrame) {
      target = createFrame(spec);
      figma.currentPage.appendChild(target);
    } else {
      const selection = figma.currentPage.selection[0];
      if (selection && selection.type === 'FRAME') {
        target = selection;
        const detected = pickM3SpecForWidth(target.width);
        spec.columns = detected.columns;
        spec.margin = detected.margin;
        spec.gutter = detected.gutter;
        spec.name = `${target.name} (M3 ${detected.name.replace('M3 ', '')})`;
      } else {
        figma.notify('Select a frame first, or enable "Create frame"');
        return;
      }
    }

    const grids = [];

    if (layoutType === 'column' || layoutType === 'both') {
      grids.push(makeColumnGrid(spec.columns, spec.margin, spec.gutter));
      grids.push(makeRowGrid(spec.gutter, 8));
    }
    if (layoutType === 'square' || layoutType === 'both') {
      grids.push(makeSquareGrid(8));
    }

    target.layoutGrids = grids;
    created.push(spec.name);
  }

  figma.notify(`Created ${created.length} M3 grid${created.length > 1 ? 's' : ''}: ${created.join(', ')}`);
  figma.closePlugin();
}

function handleIOS(msg) {
  const { breakpoint, layoutType, createFrame: shouldCreateFrame } = msg;

  let keys = [];
  if (breakpoint === 'all-phones') keys = ALL_PHONES;
  else if (breakpoint === 'all-ipads') keys = ALL_IPADS;
  else if (breakpoint === 'all') keys = Object.keys(IOS_SPECS);
  else keys = [breakpoint];

  const created = [];

  for (const key of keys) {
    const spec = IOS_SPECS[key];
    let target;

    if (shouldCreateFrame) {
      target = createFrame(spec);
      figma.currentPage.appendChild(target);
    } else {
      const selection = figma.currentPage.selection[0];
      if (selection && selection.type === 'FRAME') {
        target = selection;
        const w = target.width;
        if (w >= 744) {
          spec.columns = 8;
          spec.margin = 20;
          spec.gutter = 20;
        } else {
          spec.columns = 4;
          spec.margin = 16;
          spec.gutter = 16;
        }
        spec.name = `${target.name} (iOS)`;
      } else {
        figma.notify('Select a frame first, or enable "Create frame"');
        return;
      }
    }

    const grids = [];

    if (layoutType === 'column' || layoutType === 'both') {
      grids.push(makeColumnGrid(spec.columns, spec.margin, spec.gutter));
    }
    if (layoutType === 'square' || layoutType === 'both') {
      grids.push(makeSquareGrid(8));
    }

    target.layoutGrids = grids;
    created.push(spec.name);
  }

  figma.notify(`Created ${created.length} iOS grid${created.length > 1 ? 's' : ''}: ${created.join(', ')}`);
  figma.closePlugin();
}

figma.showUI(__html__, { width: 320, height: 520 });

figma.ui.onmessage = (msg) => {
  if (msg.type === 'create-m3') {
    handleM3(msg);
  } else if (msg.type === 'create-ios') {
    handleIOS(msg);
  }
};
