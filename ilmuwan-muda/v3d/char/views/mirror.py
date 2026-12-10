import re
def mirror(d, W=600):
    """Mirror an absolute-coordinate SVG path (M/L/C/Q/Z, x y pairs) horizontally."""
    out = []; toks = re.findall(r'[MLCQZ]|-?\d+(?:\.\d+)?', d); i = 0; cmd = None; xy = 0
    for t in toks:
        if t in 'MLCQZ': out.append(t); xy = 0; continue
        v = float(t)
        if xy % 2 == 0: v = W - v
        out.append(('%g' % v)); xy += 1
    s = ' '.join(out)
    return re.sub(r'([MLCQZ]) ', r'\1', s)
