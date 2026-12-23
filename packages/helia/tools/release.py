"""Create the standalone, offline Helia player from an explicit file list."""
from pathlib import Path
import hashlib
import json
import os
import zipfile

ROOT = Path(__file__).resolve().parents[3]
APP = ROOT / 'apps' / 'helia'
VERSION = json.loads((ROOT / 'package.json').read_text('utf-8'))['version']
DEST = ROOT / 'apps' / f'Helia-v{VERSION}-Play.zip'
FILES = {
    '澄屿.html': APP / '澄屿.html',
    '澄屿-独显漫游.cmd': APP / '澄屿-独显漫游.cmd',
    '参观指南.md': APP / '参观指南.md',
    '导视图册.html': APP / '导视图册.html',
    'THREE-LICENSE.txt': APP / 'THREE-LICENSE.txt',
    'LICENSE': ROOT / 'LICENSE',
    'NOTICE.md': ROOT / 'NOTICE.md',
    '开始游玩.txt': APP / '开始游玩.txt',
}


def build():
    tmp = DEST.with_suffix('.zip.partial')
    expected = {}
    with zipfile.ZipFile(tmp, 'w') as bundle:
        for name, path in FILES.items():
            if not path.is_file() or not path.resolve().is_relative_to(ROOT) or not path.stat().st_size:
                raise ValueError(f'Invalid player file: {name}')
            key = 'Helia/' + name
            content = path.read_bytes()
            expected[key] = hashlib.sha256(content).digest()
            item = zipfile.ZipInfo(key, (2026, 1, 1, 0, 0, 0))
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            bundle.writestr(item, content, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
    with zipfile.ZipFile(tmp) as bundle:
        if bundle.namelist() != list(expected):
            raise ValueError('Unexpected payload')
        for key, digest in expected.items():
            if hashlib.sha256(bundle.read(key)).digest() != digest:
                raise ValueError(f'Checksum mismatch: {key}')
    os.replace(tmp, DEST)
    print(DEST.name, DEST.stat().st_size, hashlib.sha256(DEST.read_bytes()).hexdigest())


if __name__ == '__main__':
    build()
